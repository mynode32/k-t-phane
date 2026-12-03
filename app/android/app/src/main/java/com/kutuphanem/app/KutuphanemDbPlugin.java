package com.kutuphanem.app;

import android.app.Activity;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.database.Cursor;
import android.database.sqlite.SQLiteDatabase;
import android.net.Uri;
import android.provider.OpenableColumns;

import androidx.activity.result.ActivityResult;

import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.ActivityCallback;
import com.getcapacitor.annotation.CapacitorPlugin;

import org.json.JSONObject;

import java.io.BufferedInputStream;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.util.HashMap;
import java.util.Map;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.zip.ZipEntry;
import java.util.zip.ZipInputStream;

@CapacitorPlugin(name = "KutuphanemDb")
public class KutuphanemDbPlugin extends Plugin {
    private static final String[] DB_NAMES = {
        "catalog", "quran", "tefsir", "hadis", "lugat", "zikir", "kitaplar"
    };

    private final Map<String, SQLiteDatabase> openDbs = new HashMap<>();
    private final Map<String, Object> copyLocks = new HashMap<>();
    private final ExecutorService executor = Executors.newFixedThreadPool(3);
    private volatile boolean backgroundPreloadStarted = false;

    private File getLibraryDir() {
        File dir = new File(getContext().getFilesDir(), "library");
        if (!dir.exists()) {
            dir.mkdirs();
        }
        return dir;
    }

    private Object getLockForDb(String dbName) {
        synchronized (copyLocks) {
            Object lock = copyLocks.get(dbName);
            if (lock == null) {
                lock = new Object();
                copyLocks.put(dbName, lock);
            }
            return lock;
        }
    }

    private void ensureSingleDbCopied(String dbName) {
        synchronized (getLockForDb(dbName)) {
            File libDir = getLibraryDir();
            String fileName = dbName + ".db";
            File dest = new File(libDir, fileName);
            if (dest.exists() && dest.length() > 4096) return;
            File tmp = new File(libDir, fileName + ".tmp");
            try (InputStream in = getContext().getAssets().open("library/" + fileName);
                 OutputStream out = new FileOutputStream(tmp)) {
                byte[] buffer = new byte[1024 * 256];
                int read;
                while ((read = in.read(buffer)) != -1) {
                    out.write(buffer, 0, read);
                }
                out.flush();
                if (dest.exists()) dest.delete();
                tmp.renameTo(dest);
            } catch (Exception ignored) {
                if (tmp.exists()) tmp.delete();
            }
        }
    }

    private void startBackgroundPreloadIfNeeded() {
        if (backgroundPreloadStarted) return;
        backgroundPreloadStarted = true;
        executor.execute(() -> {
            for (String name : DB_NAMES) {
                ensureSingleDbCopied(name);
            }
        });
    }

    private SQLiteDatabase getDatabase(String dbName) {
        ensureSingleDbCopied(dbName);
        if ("tefsir".equals(dbName) || "kitaplar".equals(dbName)) {
            ensureSingleDbCopied("catalog");
        }
        startBackgroundPreloadIfNeeded();

        synchronized (this) {
            SQLiteDatabase existing = openDbs.get(dbName);
            if (existing != null && existing.isOpen()) {
                return existing;
            }
            File dbFile = new File(getLibraryDir(), dbName + ".db");
            if (!dbFile.exists() || dbFile.length() == 0) {
                return null;
            }
            SQLiteDatabase db = SQLiteDatabase.openDatabase(
                dbFile.getAbsolutePath(),
                null,
                SQLiteDatabase.OPEN_READONLY | SQLiteDatabase.NO_LOCALIZED_COLLATORS
            );
            if ("tefsir".equals(dbName) || "kitaplar".equals(dbName)) {
                File catalogFile = new File(getLibraryDir(), "catalog.db");
                if (catalogFile.exists()) {
                    try {
                        db.execSQL("ATTACH DATABASE ? AS catalog", new Object[]{catalogFile.getAbsolutePath()});
                    } catch (Exception ignored) {
                        // Already attached or unavailable
                    }
                }
            }
            openDbs.put(dbName, db);
            return db;
        }
    }

    @PluginMethod
    public void query(PluginCall call) {
        final String dbName = call.getString("db");
        final String sql = call.getString("sql");
        final JSArray paramsArr = call.getArray("params");

        if (dbName == null || sql == null) {
            call.reject("Missing db or sql parameter");
            return;
        }

        executor.execute(() -> {
            try {
                SQLiteDatabase db = getDatabase(dbName);
                if (db == null) {
                    JSObject res = new JSObject();
                    res.put("rows", new JSArray());
                    res.put("missingDb", true);
                    call.resolve(res);
                    return;
                }

                String[] selectionArgs = null;
                if (paramsArr != null && paramsArr.length() > 0) {
                    selectionArgs = new String[paramsArr.length()];
                    for (int i = 0; i < paramsArr.length(); i++) {
                        Object val = paramsArr.opt(i);
                        selectionArgs[i] = val == null || val == JSONObject.NULL ? "" : String.valueOf(val);
                    }
                }

                JSArray rows = new JSArray();
                try (Cursor cursor = db.rawQuery(sql, selectionArgs)) {
                    String[] cols = cursor.getColumnNames();
                    while (cursor.moveToNext()) {
                        JSObject row = new JSObject();
                        for (int i = 0; i < cols.length; i++) {
                            int type = cursor.getType(i);
                            switch (type) {
                                case Cursor.FIELD_TYPE_NULL:
                                    row.put(cols[i], JSONObject.NULL);
                                    break;
                                case Cursor.FIELD_TYPE_INTEGER:
                                    row.put(cols[i], cursor.getLong(i));
                                    break;
                                case Cursor.FIELD_TYPE_FLOAT:
                                    row.put(cols[i], cursor.getDouble(i));
                                    break;
                                case Cursor.FIELD_TYPE_STRING:
                                    row.put(cols[i], cursor.getString(i));
                                    break;
                                case Cursor.FIELD_TYPE_BLOB:
                                    row.put(cols[i], "");
                                    break;
                            }
                        }
                        rows.put(row);
                    }
                }

                JSObject res = new JSObject();
                res.put("rows", rows);
                call.resolve(res);
            } catch (Exception e) {
                call.reject("SQLite query failed (" + dbName + "): " + e.getMessage(), e);
            }
        });
    }

    @PluginMethod
    public void getLibraryStatus(PluginCall call) {
        executor.execute(() -> {
            startBackgroundPreloadIfNeeded();
            File libDir = getLibraryDir();
            JSObject filesObj = new JSObject();
            for (String name : DB_NAMES) {
                File f = new File(libDir, name + ".db");
                JSObject info = new JSObject();
                boolean exists = f.exists() && f.length() > 0;
                info.put("exists", exists);
                info.put("sizeMb", exists ? Math.round((f.length() / (1024.0 * 1024.0)) * 100.0) / 100.0 : 0);
                filesObj.put(name, info);
            }
            JSObject result = new JSObject();
            result.put("libraryDir", libDir.getAbsolutePath());
            result.put("files", filesObj);
            call.resolve(result);
        });
    }

    @PluginMethod
    public void importDatabaseFile(PluginCall call) {
        Intent intent = new Intent(Intent.ACTION_OPEN_DOCUMENT);
        intent.addCategory(Intent.CATEGORY_OPENABLE);
        intent.setType("*/*");
        intent.putExtra(Intent.EXTRA_ALLOW_MULTIPLE, true);
        startActivityForResult(call, intent, "handleImportResult");
    }

    @ActivityCallback
    private void handleImportResult(PluginCall call, ActivityResult result) {
        if (call == null) return;
        if (result.getResultCode() != Activity.RESULT_OK || result.getData() == null) {
            JSObject res = new JSObject();
            res.put("imported", new JSArray());
            call.resolve(res);
            return;
        }

        Intent data = result.getData();
        executor.execute(() -> {
            JSArray imported = new JSArray();
            try {
                if (data.getClipData() != null) {
                    int count = data.getClipData().getItemCount();
                    for (int i = 0; i < count; i++) {
                        Uri uri = data.getClipData().getItemAt(i).getUri();
                        String name = copyUriToLibrary(uri);
                        if (name != null) imported.put(name);
                    }
                } else if (data.getData() != null) {
                    String name = copyUriToLibrary(data.getData());
                    if (name != null) imported.put(name);
                }
                JSObject res = new JSObject();
                res.put("imported", imported);
                call.resolve(res);
            } catch (Exception e) {
                call.reject("Import failed: " + e.getMessage(), e);
            }
        });
    }

    private String copyUriToLibrary(Uri uri) throws Exception {
        String fileName = null;
        try (Cursor c = getContext().getContentResolver().query(uri, null, null, null, null)) {
            if (c != null && c.moveToFirst()) {
                int idx = c.getColumnIndex(OpenableColumns.DISPLAY_NAME);
                if (idx >= 0) fileName = c.getString(idx);
            }
        }
        if (fileName == null || !fileName.endsWith(".db")) return null;
        String baseName = fileName.substring(0, fileName.length() - 3);
        boolean allowed = false;
        for (String n : DB_NAMES) {
            if (n.equals(baseName)) {
                allowed = true;
                break;
            }
        }
        if (!allowed) return null;

        synchronized (this) {
            SQLiteDatabase old = openDbs.remove(baseName);
            if (old != null && old.isOpen()) {
                old.close();
            }
        }

        File dest = new File(getLibraryDir(), fileName);
        File tmp = new File(getLibraryDir(), fileName + ".tmp");
        byte[] buf = new byte[1024 * 1024]; // 1 MB stream buffer (safe for 3.19 GB tefsir.db)
        try (InputStream in = getContext().getContentResolver().openInputStream(uri);
             OutputStream out = new FileOutputStream(tmp)) {
            if (in == null) return null;
            int n;
            while ((n = in.read(buf)) != -1) {
                out.write(buf, 0, n);
            }
        }
        if (dest.exists()) dest.delete();
        tmp.renameTo(dest);
        return fileName;
    }

    @PluginMethod
    public void downloadLibraryDb(PluginCall call) {
        final String rawBaseUrl = call.getString("baseUrl");
        final String dbName = call.getString("dbName", "tefsir");
        if (rawBaseUrl == null || rawBaseUrl.trim().isEmpty()) {
            call.reject("Sunucu adresi boş.");
            return;
        }
        boolean allowed = false;
        for (String n : DB_NAMES) {
            if (n.equals(dbName)) { allowed = true; break; }
        }
        if (!allowed) {
            call.reject("Geçersiz veritabanı adı: " + dbName);
            return;
        }
        final String urlStr = rawBaseUrl.trim().replaceAll("/+$", "") + "/" + dbName + ".db?t=" + System.currentTimeMillis();
        executor.execute(() -> {
            File tmp = new File(getLibraryDir(), dbName + ".db.tmp");
            File dest = new File(getLibraryDir(), dbName + ".db");
            HttpURLConnection conn = null;
            try {
                conn = (HttpURLConnection) new URL(urlStr).openConnection();
                conn.setUseCaches(false);
                conn.setConnectTimeout(12000);
                conn.setReadTimeout(60000);
                conn.setRequestMethod("GET");
                int code = conn.getResponseCode();
                if (code < 200 || code >= 300) {
                    call.reject("HTTP " + code + " (" + dbName + ".db sunucuda bulunamadı)");
                    return;
                }
                long totalBytes = conn.getContentLengthLong();
                long received = 0;
                long lastEmit = 0;
                byte[] buf = new byte[256 * 1024];
                try (InputStream in = new BufferedInputStream(conn.getInputStream());
                     OutputStream out = new FileOutputStream(tmp)) {
                    int n;
                    while ((n = in.read(buf)) != -1) {
                        out.write(buf, 0, n);
                        received += n;
                        if (received - lastEmit >= 2 * 1024 * 1024 || (totalBytes > 0 && received == totalBytes)) {
                            lastEmit = received;
                            JSObject ev = new JSObject();
                            ev.put("dbName", dbName);
                            ev.put("receivedMb", Math.round((received / (1024.0 * 1024.0)) * 10.0) / 10.0);
                            ev.put("totalMb", totalBytes > 0 ? Math.round((totalBytes / (1024.0 * 1024.0)) * 10.0) / 10.0 : 0);
                            ev.put("percent", totalBytes > 0 ? (int) Math.min(100, (received * 100L) / totalBytes) : 0);
                            notifyListeners("dbDownloadProgress", ev);
                        }
                    }
                    out.flush();
                }

                synchronized (this) {
                    SQLiteDatabase old = openDbs.remove(dbName);
                    if (old != null && old.isOpen()) old.close();
                }
                if (dest.exists()) dest.delete();
                if (!tmp.renameTo(dest)) {
                    call.reject("İndirilen dosya taşınamadı.");
                    return;
                }

                JSObject res = new JSObject();
                res.put("downloaded", true);
                res.put("dbName", dbName);
                res.put("sizeMb", Math.round((dest.length() / (1024.0 * 1024.0)) * 10.0) / 10.0);
                call.resolve(res);
            } catch (Exception e) {
                if (tmp.exists()) tmp.delete();
                call.reject("Wi-Fi indirme hatası: " + e.getMessage(), e);
            } finally {
                if (conn != null) conn.disconnect();
            }
        });
    }

    private static final String CAP_WEBVIEW_PREFS = "CapWebViewSettings";
    private static final String CAP_SERVER_PATH_KEY = "serverBasePath";
    private static final String OTA_META_PREFS = "kutuphanem_ota";
    private final Object otaLock = new Object();

    @PluginMethod
    public void getOtaStatus(PluginCall call) {
        SharedPreferences capPrefs = getContext().getSharedPreferences(CAP_WEBVIEW_PREFS, Context.MODE_PRIVATE);
        SharedPreferences otaPrefs = getContext().getSharedPreferences(OTA_META_PREFS, Context.MODE_PRIVATE);
        String activePath = capPrefs.getString(CAP_SERVER_PATH_KEY, "");
        boolean isCustom = activePath != null && !activePath.isEmpty() && new File(activePath, "index.html").exists();
        String activeBuildId = isCustom ? otaPrefs.getString("activeBuildId", "") : "";
        JSObject res = new JSObject();
        res.put("activeBuildId", activeBuildId);
        res.put("activeBundlePath", isCustom ? activePath : "");
        res.put("isCustomBundle", isCustom);
        call.resolve(res);
    }

    @PluginMethod
    public void checkAndApplyOtaUpdate(PluginCall call) {
        final String rawBaseUrl = call.getString("baseUrl");
        final String builtinBuildId = call.getString("currentBuildId", "");
        final boolean force = Boolean.TRUE.equals(call.getBoolean("force", false));
        final boolean autoReload = Boolean.TRUE.equals(call.getBoolean("autoReload", true));
        if (rawBaseUrl == null || rawBaseUrl.trim().isEmpty()) {
            call.reject("Güncelleme adresi boş.");
            return;
        }
        final String baseUrl = rawBaseUrl.trim().replaceAll("/+$", "");

        executor.execute(() -> {
            synchronized (otaLock) {
                File stageDir = null;
                File zipFile = null;
                try {
                    long stamp = System.currentTimeMillis();
                    // 1. Fetch version.json with cache-busting query param
                    String versionJsonStr = httpGetString(baseUrl + "/version.json?t=" + stamp);
                    JSONObject meta = new JSONObject(versionJsonStr);
                    String remoteBuildId = meta.optString("buildId", "");
                    String remoteVersion = meta.optString("version", "0.1.13");
                    String bundleRel = meta.optString("bundleUrl", "/ota-bundle.zip");

                    if (remoteBuildId.isEmpty()) {
                        call.reject("Geçersiz version.json (buildId eksik).");
                        return;
                    }

                    SharedPreferences capPrefs = getContext().getSharedPreferences(CAP_WEBVIEW_PREFS, Context.MODE_PRIVATE);
                    SharedPreferences otaPrefs = getContext().getSharedPreferences(OTA_META_PREFS, Context.MODE_PRIVATE);
                    String activePath = capPrefs.getString(CAP_SERVER_PATH_KEY, "");
                    boolean hasValidCustom = activePath != null && !activePath.isEmpty() && new File(activePath, "index.html").exists();
                    String previousCanonical = hasValidCustom ? new File(activePath).getCanonicalPath() : "";
                    String savedBuildId = hasValidCustom ? otaPrefs.getString("activeBuildId", "") : "";
                    String effectiveBuildId = (savedBuildId != null && !savedBuildId.isEmpty()) ? savedBuildId : builtinBuildId;

                    if (!force && remoteBuildId.equals(effectiveBuildId)) {
                        JSObject res = new JSObject();
                        res.put("updated", false);
                        res.put("alreadyLatest", true);
                        res.put("buildId", remoteBuildId);
                        res.put("version", remoteVersion);
                        call.resolve(res);
                        return;
                    }

                    // 2. Download ota-bundle.zip into an isolated temp file & extract into staging dir
                    String rawZipUrl = bundleRel.startsWith("http")
                        ? bundleRel
                        : (baseUrl + (bundleRel.startsWith("/") ? bundleRel : "/" + bundleRel));
                    String zipUrl = rawZipUrl + (rawZipUrl.contains("?") ? "&t=" : "?t=") + stamp;

                    File otaRoot = new File(getContext().getFilesDir(), "ota_bundles");
                    if (!otaRoot.exists()) otaRoot.mkdirs();

                    zipFile = new File(otaRoot, ".download_" + stamp + ".zip");
                    stageDir = new File(otaRoot, ".stage_" + stamp);
                    deleteRecursive(stageDir);
                    stageDir.mkdirs();

                    httpDownloadFile(zipUrl, zipFile);

                    // 3. Unzip safely (Zip-Slip protected) and copy Capacitor runtime shims if present in APK assets
                    unzipSafe(zipFile, stageDir);
                    zipFile.delete();
                    zipFile = null;
                    copyCapacitorShimsIfPresent(stageDir);

                    File stageIndex = new File(stageDir, "index.html");
                    File stageAssets = new File(stageDir, "assets");
                    boolean hasJs = false;
                    if (stageAssets.exists() && stageAssets.isDirectory()) {
                        File[] assetFiles = stageAssets.listFiles();
                        if (assetFiles != null) {
                            for (File af : assetFiles) {
                                if (af.getName().endsWith(".js") && af.length() > 1000) {
                                    hasJs = true;
                                    break;
                                }
                            }
                        }
                    }
                    if (!stageIndex.exists() || !hasJs) {
                        deleteRecursive(stageDir);
                        call.reject("İndirilen OTA paketi eksik (index.html veya JS bulunamadı).");
                        return;
                    }

                    // 4. Move staged directory into final folder without ever deleting the live active folder
                    String safeFolder = remoteBuildId.replaceAll("[^a-zA-Z0-9._-]", "_");
                    File targetDir = new File(otaRoot, safeFolder);
                    if (!previousCanonical.isEmpty() && targetDir.getCanonicalPath().equals(previousCanonical)) {
                        targetDir = new File(otaRoot, safeFolder + "_" + stamp);
                    } else if (targetDir.exists()) {
                        deleteRecursive(targetDir);
                    }
                    if (!stageDir.renameTo(targetDir)) {
                        call.reject("OTA klasörü taşınamadı.");
                        deleteRecursive(stageDir);
                        return;
                    }
                    stageDir = null;

                    // 5. Persist into Capacitor's official CapWebViewSettings (loaded natively before first URL load!)
                    String canonicalTarget = targetDir.getCanonicalPath();
                    capPrefs.edit().putString(CAP_SERVER_PATH_KEY, canonicalTarget).commit();
                    otaPrefs.edit().putString("activeBuildId", remoteBuildId).commit();

                    // Keep both new target and currently running previous bundle so background downloads never break active assets
                    File[] siblings = otaRoot.listFiles();
                    if (siblings != null) {
                        for (File f : siblings) {
                            String fp = f.getCanonicalPath();
                            if (!fp.equals(canonicalTarget) && !fp.equals(previousCanonical)) {
                                deleteRecursive(f);
                            }
                        }
                    }

                    // 6. Switch live Bridge only when requested
                    if (autoReload && getActivity() != null) {
                        final String finalPath = canonicalTarget;
                        getActivity().runOnUiThread(() -> {
                            if (getBridge() != null) {
                                if (getBridge().getWebView() != null) {
                                    getBridge().getWebView().clearCache(true);
                                }
                                getBridge().setServerBasePath(finalPath);
                            }
                        });
                    }

                    JSObject res = new JSObject();
                    res.put("updated", true);
                    res.put("alreadyLatest", false);
                    res.put("buildId", remoteBuildId);
                    res.put("version", remoteVersion);
                    call.resolve(res);
                } catch (Exception e) {
                    if (zipFile != null && zipFile.exists()) zipFile.delete();
                    if (stageDir != null && stageDir.exists()) deleteRecursive(stageDir);
                    call.reject("OTA güncelleme hatası: " + e.getMessage(), e);
                }
            }
        });
    }

    private void copyCapacitorShimsIfPresent(File targetDir) {
        String[] shims = {"cordova.js", "cordova_plugins.js"};
        byte[] buf = new byte[16384];
        for (String shim : shims) {
            File out = new File(targetDir, shim);
            if (out.exists()) continue;
            try (InputStream in = getContext().getAssets().open("public/" + shim);
                 FileOutputStream fos = new FileOutputStream(out)) {
                int n;
                while ((n = in.read(buf)) != -1) fos.write(buf, 0, n);
            } catch (Exception ignored) {
                // optional shim
            }
        }
    }

    @PluginMethod
    public void applyPendingOtaReload(PluginCall call) {
        SharedPreferences capPrefs = getContext().getSharedPreferences(CAP_WEBVIEW_PREFS, Context.MODE_PRIVATE);
        String activePath = capPrefs.getString(CAP_SERVER_PATH_KEY, "");
        if (activePath == null || activePath.isEmpty() || !new File(activePath, "index.html").exists()) {
            call.reject("Uygulanacak OTA paketi bulunamadı.");
            return;
        }
        final String finalPath = activePath;
        getActivity().runOnUiThread(() -> {
            if (getBridge() != null) {
                if (getBridge().getWebView() != null) {
                    getBridge().getWebView().clearCache(true);
                }
                getBridge().setServerBasePath(finalPath);
            }
        });
        JSObject res = new JSObject();
        res.put("applied", true);
        call.resolve(res);
    }

    @PluginMethod
    public void resetOtaUpdate(PluginCall call) {
        getContext().getSharedPreferences(CAP_WEBVIEW_PREFS, Context.MODE_PRIVATE)
            .edit().remove(CAP_SERVER_PATH_KEY).commit();
        getContext().getSharedPreferences(OTA_META_PREFS, Context.MODE_PRIVATE)
            .edit().remove("activeBuildId").commit();
        getActivity().runOnUiThread(() -> {
            if (getBridge() != null) {
                if (getBridge().getWebView() != null) {
                    getBridge().getWebView().clearCache(true);
                }
                getBridge().setServerAssetPath("public");
            }
        });
        JSObject res = new JSObject();
        res.put("reset", true);
        call.resolve(res);
    }

    private HttpURLConnection openFollowingRedirects(String urlStr, int connectMs, int readMs) throws Exception {
        String current = urlStr;
        for (int hops = 0; hops < 6; hops++) {
            HttpURLConnection conn = (HttpURLConnection) new URL(current).openConnection();
            conn.setInstanceFollowRedirects(true);
            conn.setUseCaches(false);
            conn.setRequestProperty("Cache-Control", "no-cache");
            conn.setRequestProperty("User-Agent", "Kutuphanem-Android-OTA/1.0");
            conn.setConnectTimeout(connectMs);
            conn.setReadTimeout(readMs);
            conn.setRequestMethod("GET");
            int code = conn.getResponseCode();
            if (code == 301 || code == 302 || code == 303 || code == 307 || code == 308) {
                String loc = conn.getHeaderField("Location");
                conn.disconnect();
                if (loc == null || loc.isEmpty()) throw new Exception("HTTP " + code + " (boş yönlendirme)");
                current = new URL(new URL(current), loc).toString();
                continue;
            }
            if (code < 200 || code >= 300) {
                conn.disconnect();
                throw new Exception("HTTP " + code);
            }
            return conn;
        }
        throw new Exception("Çok fazla yönlendirme");
    }

    private String httpGetString(String urlStr) throws Exception {
        HttpURLConnection conn = openFollowingRedirects(urlStr, 12000, 20000);
        try (InputStream in = conn.getInputStream();
             ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            byte[] buf = new byte[8192];
            int n;
            while ((n = in.read(buf)) != -1) out.write(buf, 0, n);
            return out.toString(StandardCharsets.UTF_8.name());
        } finally {
            conn.disconnect();
        }
    }

    private void httpDownloadFile(String urlStr, File dest) throws Exception {
        HttpURLConnection conn = openFollowingRedirects(urlStr, 15000, 60000);
        try (InputStream in = new BufferedInputStream(conn.getInputStream());
             OutputStream out = new FileOutputStream(dest)) {
            byte[] buf = new byte[65536];
            int n;
            while ((n = in.read(buf)) != -1) out.write(buf, 0, n);
        } finally {
            conn.disconnect();
        }
    }

    private void unzipSafe(File zipFile, File targetDir) throws Exception {
        String canonicalDest = targetDir.getCanonicalPath() + File.separator;
        byte[] buf = new byte[32768];
        try (ZipInputStream zis = new ZipInputStream(new BufferedInputStream(new FileInputStream(zipFile)))) {
            ZipEntry entry;
            while ((entry = zis.getNextEntry()) != null) {
                String cleanName = entry.getName().replace('\\', '/');
                File outFile = new File(targetDir, cleanName);
                String canonicalOut = outFile.getCanonicalPath();
                if (!canonicalOut.startsWith(canonicalDest)) {
                    throw new SecurityException("Zip-Slip engellendi: " + cleanName);
                }
                if (entry.isDirectory()) {
                    outFile.mkdirs();
                } else {
                    File parent = outFile.getParentFile();
                    if (parent != null && !parent.exists()) parent.mkdirs();
                    try (FileOutputStream fos = new FileOutputStream(outFile)) {
                        int n;
                        while ((n = zis.read(buf)) != -1) fos.write(buf, 0, n);
                    }
                }
                zis.closeEntry();
            }
        }
    }

    private void deleteRecursive(File f) {
        if (f == null || !f.exists()) return;
        if (f.isDirectory()) {
            File[] children = f.listFiles();
            if (children != null) {
                for (File c : children) deleteRecursive(c);
            }
        }
        f.delete();
    }

    @Override
    protected void handleOnDestroy() {
        synchronized (this) {
            for (SQLiteDatabase db : openDbs.values()) {
                if (db != null && db.isOpen()) db.close();
            }
            openDbs.clear();
        }
        executor.shutdownNow();
        super.handleOnDestroy();
    }
}
