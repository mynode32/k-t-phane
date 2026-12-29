package com.kutuphanem.app;

import android.Manifest;
import android.app.Activity;
import android.app.AlarmManager;
import android.app.PendingIntent;
import android.content.ContentResolver;
import android.content.ContentValues;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageInfo;
import android.content.pm.PackageManager;
import android.database.Cursor;
import android.database.sqlite.SQLiteDatabase;
import android.media.MediaScannerConnection;
import android.net.Uri;
import android.os.Build;
import android.os.Environment;
import android.provider.MediaStore;
import android.provider.OpenableColumns;
import android.provider.Settings;
import android.util.Base64;

import androidx.activity.result.ActivityResult;
import androidx.core.app.ActivityCompat;
import androidx.core.content.ContextCompat;
import androidx.core.content.FileProvider;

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
import java.util.Locale;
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
    private static final byte[] SQLITE_MAGIC = "SQLite format 3\0".getBytes(StandardCharsets.US_ASCII);
    private static final long MIN_FREE_BUFFER_BYTES = 50L * 1024 * 1024; // 50 MB emniyet payı

    private static boolean hasSqliteHeader(byte[] buf, int len) {
        if (len < SQLITE_MAGIC.length) return false;
        for (int i = 0; i < SQLITE_MAGIC.length; i++) {
            if (buf[i] != SQLITE_MAGIC[i]) return false;
        }
        return true;
    }

    private static String formatSize(long bytes) {
        double mb = bytes / (1024.0 * 1024.0);
        if (mb >= 1024.0) {
            return String.format(Locale.US, "%.2f GB", mb / 1024.0);
        }
        return String.format(Locale.US, "%.1f MB", mb);
    }

    private static boolean isOutOfSpaceError(Throwable t) {
        while (t != null) {
            String msg = t.getMessage();
            if (msg != null) {
                String low = msg.toLowerCase(Locale.ROOT);
                if (low.contains("enospc") || low.contains("no space left") || low.contains("disk full")) {
                    return true;
                }
            }
            t = t.getCause();
        }
        return false;
    }

    private static String resolveAllowedDbName(String rawFileName) throws Exception {
        if (rawFileName == null || rawFileName.trim().isEmpty()) {
            throw new Exception("Dosya adı okunamadı.");
        }
        String trimmed = rawFileName.trim();
        String lower = trimmed.toLowerCase(Locale.ROOT);
        if (lower.endsWith(".zip") || lower.endsWith(".rar") || lower.endsWith(".7z")) {
            throw new Exception("Seçilen dosya sıkıştırılmış arşiv (" + trimmed + "). Önce arşivden çıkarıp içindeki tefsir.db dosyasını seçin.");
        }
        String base;
        if (lower.endsWith(".db")) {
            base = lower.substring(0, lower.length() - 3);
        } else if (lower.endsWith(".sqlite")) {
            base = lower.substring(0, lower.length() - 7);
        } else {
            throw new Exception("Desteklenmeyen dosya türü: " + trimmed + " (beklenen: tefsir.db gibi .db dosyası).");
        }
        // Android'in yinelenen indirmelerde eklediği " (1)", "-1", "_tam", "_full", "_mobile" soneklerini temizle
        String normalized = base.replaceFirst("(?:\\s*\\(\\d+\\)|[-_](?:\\d+|full|tam|lite|mobile))+$", "").trim();
        for (String n : DB_NAMES) {
            if (n.equals(normalized)) {
                return n;
            }
        }
        throw new Exception("Tanınmayan veritabanı adı: " + trimmed + " (beklenen: tefsir.db, hadis.db, quran.db, kitaplar.db, lugat.db, zikir.db veya catalog.db).");
    }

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

    private static final int ASSET_QURAN_REV = 20261212;
    private static final int ASSET_LUGAT_REV = 20261221;

    private void ensureSingleDbCopied(String dbName) {
        synchronized (getLockForDb(dbName)) {
            File libDir = getLibraryDir();
            String fileName = dbName + ".db";
            File dest = new File(libDir, fileName);
            boolean forceAssetRefresh = false;
            if ("quran".equals(dbName)) {
                SharedPreferences prefs = getContext().getSharedPreferences("kutuphanem_db_meta", Context.MODE_PRIVATE);
                forceAssetRefresh = prefs.getInt("asset_quran_rev", 0) < ASSET_QURAN_REV;
            } else if ("lugat".equals(dbName)) {
                SharedPreferences prefs = getContext().getSharedPreferences("kutuphanem_db_meta", Context.MODE_PRIVATE);
                forceAssetRefresh = prefs.getInt("asset_lugat_rev", 0) < ASSET_LUGAT_REV;
            }
            if (!forceAssetRefresh && dest.exists() && dest.length() > 4096) return;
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
                if ("quran".equals(dbName)) {
                    getContext()
                        .getSharedPreferences("kutuphanem_db_meta", Context.MODE_PRIVATE)
                        .edit()
                        .putInt("asset_quran_rev", ASSET_QURAN_REV)
                        .apply();
                } else if ("lugat".equals(dbName)) {
                    getContext()
                        .getSharedPreferences("kutuphanem_db_meta", Context.MODE_PRIVATE)
                        .edit()
                        .putInt("asset_lugat_rev", ASSET_LUGAT_REV)
                        .apply();
                }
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
            result.put("freeSpaceMb", Math.round((libDir.getUsableSpace() / (1024.0 * 1024.0)) * 10.0) / 10.0);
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
                call.reject(e.getMessage() != null ? e.getMessage() : "Dosya içe aktarılamadı.", e);
            }
        });
    }

    private String copyUriToLibrary(Uri uri) throws Exception {
        String fileName = null;
        long fileSize = -1;
        try (Cursor c = getContext().getContentResolver().query(uri, null, null, null, null)) {
            if (c != null && c.moveToFirst()) {
                int nameIdx = c.getColumnIndex(OpenableColumns.DISPLAY_NAME);
                if (nameIdx >= 0) fileName = c.getString(nameIdx);
                int sizeIdx = c.getColumnIndex(OpenableColumns.SIZE);
                if (sizeIdx >= 0 && !c.isNull(sizeIdx)) fileSize = c.getLong(sizeIdx);
            }
        }
        String baseName = resolveAllowedDbName(fileName);
        String canonicalName = baseName + ".db";

        synchronized (getLockForDb(baseName)) {
            File libDir = getLibraryDir();
            File dest = new File(libDir, canonicalName);
            File tmp = new File(libDir, canonicalName + ".tmp");

            // Önceki yarım kalmış geçici dosyayı temizle ki boş alan hesabı doğru olsun
            if (tmp.exists()) {
                tmp.delete();
            }

            long freeBytes = libDir.getUsableSpace();
            if (fileSize > 0 && freeBytes < fileSize + MIN_FREE_BUFFER_BYTES) {
                throw new Exception(
                    "Yetersiz depolama alanı! " + canonicalName + " (" + formatSize(fileSize) + ") için telefonda en az "
                        + formatSize(fileSize + MIN_FREE_BUFFER_BYTES) + " boş yer gerekli, şu an " + formatSize(freeBytes) + " boş alan var."
                );
            }

            byte[] buf = new byte[1024 * 1024]; // 1 MB stream buffer (3.19 GB tefsir.db için güvenli)
            byte[] header = new byte[SQLITE_MAGIC.length];
            int headerLen = 0;
            boolean headerChecked = false;
            long totalRead = 0;

            try (InputStream in = getContext().getContentResolver().openInputStream(uri);
                 OutputStream out = new FileOutputStream(tmp)) {
                if (in == null) {
                    throw new Exception("Seçilen dosya okunamadı: " + fileName);
                }
                int n;
                while ((n = in.read(buf)) != -1) {
                    if (!headerChecked) {
                        int copyLen = Math.min(n, SQLITE_MAGIC.length - headerLen);
                        System.arraycopy(buf, 0, header, headerLen, copyLen);
                        headerLen += copyLen;
                        if (headerLen == SQLITE_MAGIC.length) {
                            headerChecked = true;
                            if (!hasSqliteHeader(header, headerLen)) {
                                throw new Exception("Geçersiz SQLite veritabanı dosyası: " + fileName + " (dosya bozuk veya .zip/.html olabilir).");
                            }
                        }
                    }
                    out.write(buf, 0, n);
                    totalRead += n;
                }
                out.flush();
                if (!headerChecked || totalRead < 4096) {
                    throw new Exception("Seçilen dosya eksik veya geçersiz SQLite veritabanı: " + fileName);
                }
            } catch (Exception e) {
                if (tmp.exists()) tmp.delete();
                if (isOutOfSpaceError(e)) {
                    throw new Exception("Depolama alanı doldu! Yarım kalan geçici dosya temizlendi. Telefonda ekstra boş yer açıp tekrar deneyin.", e);
                }
                throw e;
            }

            synchronized (this) {
                SQLiteDatabase old = openDbs.remove(baseName);
                if (old != null && old.isOpen()) {
                    old.close();
                }
            }

            if (dest.exists() && !dest.delete()) {
                if (tmp.exists()) tmp.delete();
                throw new Exception("Eski " + canonicalName + " dosyası değiştirilemedi.");
            }
            if (!tmp.renameTo(dest)) {
                if (tmp.exists()) tmp.delete();
                throw new Exception("Kopyalanan " + canonicalName + " dosyası yerine taşınamadı.");
            }
            return canonicalName;
        }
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
            synchronized (getLockForDb(dbName)) {
                File libDir = getLibraryDir();
                File tmp = new File(libDir, dbName + ".db.tmp");
                File dest = new File(libDir, dbName + ".db");
                if (tmp.exists()) tmp.delete();
                HttpURLConnection conn = null;
                try {
                    conn = (HttpURLConnection) new URL(urlStr).openConnection();
                    conn.setUseCaches(false);
                    conn.setConnectTimeout(12000);
                    conn.setReadTimeout(60000);
                    conn.setRequestMethod("GET");
                    int code = conn.getResponseCode();
                    if (code < 200 || code >= 300) {
                        call.reject("HTTP " + code + " (" + dbName + ".db sunucuda bulunamadı — yerel PC Wi-Fi adresini kontrol edin)");
                        return;
                    }
                    long totalBytes = conn.getContentLengthLong();
                    long freeBytes = libDir.getUsableSpace();
                    if (totalBytes > 0 && freeBytes < totalBytes + MIN_FREE_BUFFER_BYTES) {
                        call.reject(
                            "Yetersiz depolama alanı! " + dbName + ".db (" + formatSize(totalBytes) + ") için en az "
                                + formatSize(totalBytes + MIN_FREE_BUFFER_BYTES) + " boş yer gerekli, telefonda " + formatSize(freeBytes) + " boş alan var."
                        );
                        return;
                    }

                    long received = 0;
                    long lastEmit = 0;
                    byte[] buf = new byte[256 * 1024];
                    byte[] header = new byte[SQLITE_MAGIC.length];
                    int headerLen = 0;
                    boolean headerChecked = false;

                    try (InputStream in = new BufferedInputStream(conn.getInputStream());
                         OutputStream out = new FileOutputStream(tmp)) {
                        int n;
                        while ((n = in.read(buf)) != -1) {
                            if (!headerChecked) {
                                int copyLen = Math.min(n, SQLITE_MAGIC.length - headerLen);
                                System.arraycopy(buf, 0, header, headerLen, copyLen);
                                headerLen += copyLen;
                                if (headerLen == SQLITE_MAGIC.length) {
                                    headerChecked = true;
                                    if (!hasSqliteHeader(header, headerLen)) {
                                        throw new Exception("Sunucudan geçerli bir SQLite dosyası dönmedi (" + dbName + ".db).");
                                    }
                                }
                            }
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
                        if (!headerChecked || received < 4096) {
                            throw new Exception("İndirilen " + dbName + ".db eksik veya geçersiz.");
                        }
                    }

                    synchronized (this) {
                        SQLiteDatabase old = openDbs.remove(dbName);
                        if (old != null && old.isOpen()) old.close();
                    }
                    if (dest.exists()) dest.delete();
                    if (!tmp.renameTo(dest)) {
                        if (tmp.exists()) tmp.delete();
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
                    if (isOutOfSpaceError(e)) {
                        call.reject("Depolama alanı doldu! İndirme iptal edildi ve yarım kalan dosya temizlendi.", e);
                    } else {
                        call.reject("Wi-Fi indirme hatası: " + e.getMessage(), e);
                    }
                } finally {
                    if (conn != null) conn.disconnect();
                }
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

    @PluginMethod
    public void saveImageToGallery(PluginCall call) {
        final String filenameRaw = call.getString("filename", "kutuphanem-kart.png");
        final String base64Input = call.getString("base64Data", "");
        if (base64Input == null || base64Input.trim().isEmpty()) {
            call.reject("Görsel verisi boş.");
            return;
        }
        final String safeName = (filenameRaw == null || filenameRaw.trim().isEmpty() ? "kutuphanem-kart.png" : filenameRaw.trim())
            .replaceAll("[^a-zA-Z0-9._-]", "_");

        executor.execute(() -> {
            try {
                String cleanB64 = base64Input.trim();
                int commaIdx = cleanB64.indexOf(',');
                if (commaIdx >= 0) {
                    cleanB64 = cleanB64.substring(commaIdx + 1);
                }
                byte[] bytes = Base64.decode(cleanB64, Base64.DEFAULT);
                if (bytes == null || bytes.length == 0) {
                    call.reject("PNG verisi çözümlenemedi.");
                    return;
                }

                String savedLabel;
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                    ContentResolver resolver = getContext().getContentResolver();
                    ContentValues values = new ContentValues();
                    values.put(MediaStore.Images.Media.DISPLAY_NAME, safeName);
                    values.put(MediaStore.Images.Media.MIME_TYPE, "image/png");
                    values.put(MediaStore.Images.Media.RELATIVE_PATH, Environment.DIRECTORY_PICTURES + "/Kutuphanem");
                    values.put(MediaStore.Images.Media.IS_PENDING, 1);

                    Uri uri = resolver.insert(MediaStore.Images.Media.EXTERNAL_CONTENT_URI, values);
                    if (uri == null) {
                        call.reject("Galeri kaydı oluşturulamadı.");
                        return;
                    }
                    try (OutputStream out = resolver.openOutputStream(uri)) {
                        if (out == null) {
                            call.reject("Galeri dosyası açılamadı.");
                            return;
                        }
                        out.write(bytes);
                        out.flush();
                    }
                    values.clear();
                    values.put(MediaStore.Images.Media.IS_PENDING, 0);
                    resolver.update(uri, values, null, null);
                    savedLabel = "Pictures/Kutuphanem/" + safeName;
                } else {
                    File dir = new File(getContext().getExternalFilesDir(Environment.DIRECTORY_PICTURES), "Kutuphanem");
                    if (!dir.exists()) dir.mkdirs();
                    File dest = new File(dir, safeName);
                    try (FileOutputStream fos = new FileOutputStream(dest)) {
                        fos.write(bytes);
                        fos.flush();
                    }
                    MediaScannerConnection.scanFile(getContext(), new String[]{dest.getAbsolutePath()}, new String[]{"image/png"}, null);
                    savedLabel = dest.getAbsolutePath();
                }

                JSObject res = new JSObject();
                res.put("saved", true);
                res.put("path", savedLabel);
                call.resolve(res);
            } catch (Exception e) {
                call.reject("Görsel kaydedilemedi: " + e.getMessage(), e);
            }
        });
    }

    @PluginMethod
    public void getNativeAppInfo(PluginCall call) {
        try {
            PackageInfo info = getContext().getPackageManager().getPackageInfo(getContext().getPackageName(), 0);
            long versionCode = Build.VERSION.SDK_INT >= Build.VERSION_CODES.P
                ? info.getLongVersionCode()
                : info.versionCode;
            JSObject res = new JSObject();
            res.put("versionCode", versionCode);
            res.put("versionName", info.versionName != null ? info.versionName : "0.0.0");
            call.resolve(res);
        } catch (Exception e) {
            call.reject("Uygulama sürümü okunamadı: " + e.getMessage(), e);
        }
    }

    @PluginMethod
    public void downloadAndInstallApk(PluginCall call) {
        final String apkUrl = call.getString("apkUrl", "").trim();
        if (apkUrl.isEmpty() || (!apkUrl.startsWith("https://") && !apkUrl.startsWith("http://"))) {
            call.reject("Geçersiz APK adresi.");
            return;
        }

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O
                && !getContext().getPackageManager().canRequestPackageInstalls()) {
            try {
                Intent permIntent = new Intent(
                    Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES,
                    Uri.parse("package:" + getContext().getPackageName())
                );
                permIntent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                getContext().startActivity(permIntent);
            } catch (Exception ignored) {
                // fallback handled by message
            }
            JSObject res = new JSObject();
            res.put("needsPermission", true);
            res.put("launched", false);
            res.put("message", "Lütfen açılan ekrandan 'Bu kaynaktan izin ver' seçeneğini açıp geri dönerek tekrar 'Güncelle'ye basın.");
            call.resolve(res);
            return;
        }

        executor.execute(() -> {
            File updatesDir = new File(getContext().getCacheDir(), "updates");
            if (!updatesDir.exists()) updatesDir.mkdirs();
            File tmpFile = new File(updatesDir, "kutuphanem-update.apk.tmp");
            File apkFile = new File(updatesDir, "kutuphanem-update.apk");

            HttpURLConnection conn = null;
            try {
                String currentUrl = apkUrl;
                for (int hop = 0; hop < 6; hop++) {
                    URL url = new URL(currentUrl);
                    conn = (HttpURLConnection) url.openConnection();
                    conn.setInstanceFollowRedirects(false);
                    conn.setConnectTimeout(20000);
                    conn.setReadTimeout(60000);
                    conn.setRequestProperty("User-Agent", "Kutuphanem-Android-Updater");
                    int code = conn.getResponseCode();
                    if (code == HttpURLConnection.HTTP_MOVED_PERM
                            || code == HttpURLConnection.HTTP_MOVED_TEMP
                            || code == HttpURLConnection.HTTP_SEE_OTHER
                            || code == 307 || code == 308) {
                        String loc = conn.getHeaderField("Location");
                        conn.disconnect();
                        if (loc == null || loc.trim().isEmpty()) {
                            throw new Exception("Yönlendirme adresi boş döndü.");
                        }
                        currentUrl = loc.trim();
                        continue;
                    }
                    if (code < 200 || code >= 300) {
                        throw new Exception("APK indirilemedi (HTTP " + code + ").");
                    }
                    break;
                }

                if (conn == null) {
                    throw new Exception("Bağlantı kurulamadı.");
                }

                long totalBytes = conn.getContentLengthLong();
                long received = 0L;
                int lastPercent = -1;
                byte[] headerCheck = new byte[4];
                int headerLen = 0;

                try (InputStream in = new BufferedInputStream(conn.getInputStream());
                     FileOutputStream out = new FileOutputStream(tmpFile)) {
                    byte[] buf = new byte[64 * 1024];
                    int read;
                    while ((read = in.read(buf)) != -1) {
                        if (headerLen < 4) {
                            int take = Math.min(4 - headerLen, read);
                            System.arraycopy(buf, 0, headerCheck, headerLen, take);
                            headerLen += take;
                        }
                        out.write(buf, 0, read);
                        received += read;

                        int percent = totalBytes > 0 ? (int) Math.min(100L, (received * 100L) / totalBytes) : -1;
                        if (percent != lastPercent || (totalBytes <= 0 && received % (2 * 1024 * 1024) < 64 * 1024)) {
                            lastPercent = percent;
                            JSObject prog = new JSObject();
                            prog.put("percent", percent);
                            prog.put("receivedMb", Math.round((received / (1024.0 * 1024.0)) * 10.0) / 10.0);
                            prog.put("totalMb", totalBytes > 0 ? Math.round((totalBytes / (1024.0 * 1024.0)) * 10.0) / 10.0 : 0.0);
                            notifyListeners("apkDownloadProgress", prog);
                        }
                    }
                    out.flush();
                }

                // Verify APK magic header (PK\x03\x04) and minimum size
                if (received < 1024 * 1024 || headerLen < 2 || headerCheck[0] != 'P' || headerCheck[1] != 'K') {
                    if (tmpFile.exists()) tmpFile.delete();
                    throw new Exception("İndirilen dosya geçerli bir APK paketi değil.");
                }

                if (apkFile.exists()) apkFile.delete();
                if (!tmpFile.renameTo(apkFile)) {
                    throw new Exception("APK kurulum dosyası hazırlanamadı.");
                }

                Uri apkUri = FileProvider.getUriForFile(
                    getContext(),
                    getContext().getPackageName() + ".fileprovider",
                    apkFile
                );
                Intent installIntent = new Intent(Intent.ACTION_VIEW);
                installIntent.setDataAndType(apkUri, "application/vnd.android.package-archive");
                installIntent.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_ACTIVITY_NEW_TASK);
                getContext().startActivity(installIntent);

                JSObject res = new JSObject();
                res.put("launched", true);
                res.put("needsPermission", false);
                call.resolve(res);
            } catch (Exception e) {
                if (tmpFile.exists()) tmpFile.delete();
                call.reject("APK güncellemesi başarısız: " + e.getMessage(), e);
            } finally {
                if (conn != null) conn.disconnect();
            }
        });
    }

    @PluginMethod
    public void scheduleSunnetReminders(PluginCall call) {
        try {
            Context ctx = getContext();
            if (Build.VERSION.SDK_INT >= 33 &&
                ContextCompat.checkSelfPermission(ctx, Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED) {
                Activity act = getActivity();
                if (act != null) {
                    ActivityCompat.requestPermissions(act, new String[]{Manifest.permission.POST_NOTIFICATIONS}, 4401);
                }
            }
            SunnetZikirReceiver.ensureChannel(ctx);
            AlarmManager am = (AlarmManager) ctx.getSystemService(Context.ALARM_SERVICE);
            if (am == null) {
                call.reject("AlarmManager kullanılamıyor.");
                return;
            }
            // Cancel previously scheduled slot IDs (101..103, 200..215)
            int[] knownIds = {101, 102, 103, 200, 201, 202, 203, 204, 205, 206, 207, 208, 209, 210, 211, 212, 213, 214, 215};
            for (int rid : knownIds) {
                Intent cancelIntent = new Intent(ctx, SunnetZikirReceiver.class);
                PendingIntent cancelPi = PendingIntent.getBroadcast(
                    ctx,
                    rid,
                    cancelIntent,
                    PendingIntent.FLAG_NO_CREATE | PendingIntent.FLAG_IMMUTABLE
                );
                if (cancelPi != null) {
                    am.cancel(cancelPi);
                    cancelPi.cancel();
                }
            }

            JSArray items = call.getArray("reminders");
            int scheduled = 0;
            if (items != null) {
                for (int i = 0; i < items.length(); i++) {
                    JSONObject obj = items.optJSONObject(i);
                    if (obj == null) continue;
                    int id = obj.optInt("id", 200 + i);
                    int hour = obj.optInt("hour", 8);
                    int minute = obj.optInt("minute", 0);
                    String title = obj.optString("title", "Sünnet & Zikir");
                    String body = obj.optString("body", "Günlük zikir vakti.");

                    java.util.Calendar cal = java.util.Calendar.getInstance();
                    cal.set(java.util.Calendar.HOUR_OF_DAY, hour);
                    cal.set(java.util.Calendar.MINUTE, minute);
                    cal.set(java.util.Calendar.SECOND, 0);
                    if (cal.getTimeInMillis() <= System.currentTimeMillis()) {
                        cal.add(java.util.Calendar.DAY_OF_YEAR, 1);
                    }

                    Intent alarmIntent = new Intent(ctx, SunnetZikirReceiver.class);
                    alarmIntent.putExtra(SunnetZikirReceiver.EXTRA_ID, id);
                    alarmIntent.putExtra(SunnetZikirReceiver.EXTRA_TITLE, title);
                    alarmIntent.putExtra(SunnetZikirReceiver.EXTRA_BODY, body);
                    PendingIntent pi = PendingIntent.getBroadcast(
                        ctx,
                        id,
                        alarmIntent,
                        PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
                    );
                    am.setInexactRepeating(
                        AlarmManager.RTC_WAKEUP,
                        cal.getTimeInMillis(),
                        AlarmManager.INTERVAL_DAY,
                        pi
                    );
                    scheduled++;
                }
            }
            JSObject res = new JSObject();
            res.put("scheduled", scheduled);
            call.resolve(res);
        } catch (Exception e) {
            call.reject("Hatırlatıcı zamanlama hatası: " + e.getMessage(), e);
        }
    }

    @PluginMethod
    public void sendTestSunnetReminder(PluginCall call) {
        try {
            Context ctx = getContext();
            if (Build.VERSION.SDK_INT >= 33 &&
                ContextCompat.checkSelfPermission(ctx, Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED) {
                Activity act = getActivity();
                if (act != null) {
                    ActivityCompat.requestPermissions(act, new String[]{Manifest.permission.POST_NOTIFICATIONS}, 4401);
                }
            }
            String title = call.getString("title", "🌿 Sünnet & Zikir");
            String body = call.getString("body", "Sübhânallâhi ve bi-hamdihî — Hatırlatıcı bildiriminiz hazır!");
            SunnetZikirReceiver.showNotification(ctx, 999, title, body);
            JSObject res = new JSObject();
            res.put("sent", true);
            call.resolve(res);
        } catch (Exception e) {
            call.reject("Test bildirimi gönderilemedi: " + e.getMessage(), e);
        }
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
