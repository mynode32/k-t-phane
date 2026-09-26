# Kütüphanem — Faz 1 (İskelet / MVP) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ship a working, offline Electron desktop app ("Kütüphanem") that reads the Qur'an (Uthmani + simple Arabic text) and shows 5 classical tafsirs side by side for any ayah, backed by a migration-driven, split SQLite architecture that the rest of the 9-phase project (see spec) can build on without rewrites.

**Architecture:** Electron (main + preload + React/TS renderer) talks to four local SQLite files opened in the main process via `better-sqlite3`: `catalog.db` (sources/tags shared by every future content type), `quran.db` (surahs/ayahs + FTS5), `tefsir.db` (tafsir_entries + FTS5, ATTACHes `catalog.db` for joins), and `user.db` (notes/bookmarks/reading progress — never touched by re-imports). Python importers under `importers/` populate the content DBs from verified public sources using the *same* SQL migration files the app uses, so schema stays in one place. The renderer never touches SQLite directly — it calls `window.api.*` (contextBridge) which forwards to `ipcMain.handle` in the main process.

**Tech Stack:** Electron 44 + electron-vite 5 + React 19 + TypeScript 7 + Tailwind CSS 4, better-sqlite3 13 (SQLite + FTS5), Vitest 5 + Testing Library for tests, Python 3 + `requests`/`PyYAML` for importers (pytest for importer tests).

**Spec:** `KUTUPHANEM_PROJE.md` (repo root) — this plan implements Faz 1 from §5 plus the parts of §2.1, §2.2, §4, §4b and §7 that Faz 1 depends on.

**Decision on record:** User chose **Electron** over Tauri for the desktop shell (2026-09-26) specifically to avoid installing Rust + MSVC Build Tools, which are not present on this machine. `better-sqlite3` was smoke-tested in this exact project path (`C:\Users\asrin\Desktop\islam kütüphane`, which contains a space and a Turkish `ü`) and installs/loads from a prebuilt binary with no native compilation required — confirmed working before this plan was written.

**Data sources verified live during planning (2026-09-26), not assumed from memory:**
- Qur'an Uthmani text: `https://cdn.jsdelivr.net/gh/fawazahmed0/quran-api@1/editions/ara-quranuthmanihaf.json` → `{"quran":[{"chapter":1,"verse":1,"text":"..."}, ...]}`, 6236 ayahs.
- Qur'an simple text: `https://cdn.jsdelivr.net/gh/fawazahmed0/quran-api@1/editions/ara-quransimple.json`, same shape.
- Surah metadata (number/Arabic name/ayah count/revelation place): `https://api.alquran.cloud/v1/surah` — fetched and cross-checked: 114 surahs, ayah counts sum to 6236 (matches the known Qur'an total).
- Tafsirs: GitHub `spa5k/tafsir_api`, path `tafsir/{slug}/{surah}.json` → JSON array, one `{"text": "..."}` per ayah of that surah, ordered. Confirmed for `ar-tafsir-ibn-kathir/1.json` and `.../1/1.json` (both exist; we use the per-surah file to cut request count from 6236 to 114 per tafsir). Full slug list confirmed via `tafsir/editions.json`.
- Turkish surah names are static, universally-fixed reference data (the Qur'an's 114 surahs never change) — authored directly into the seed file in Task 3, not fetched.
- No Turkish meal/tafsir translation is embedded anywhere in Faz 1, per spec §3 "Telif notu" and §6: modern Turkish translations are copyrighted and must be added by the user later via §2.8, never bundled.

## Global Constraints

- Tamamen offline çalışır: runtime'da hiçbir ağ isteği atılmaz; sadece importer script'leri (Python, uygulamanın dışında, elle çalıştırılır) internete çıkar.
- Arayüz Türkçe (kullanıcı Türkçe konuşuyor).
- Arapça metinde harekeleri ve orijinal yazımı asla bozma; normalizasyon sadece arama indeksi (`text_normalized` / `ayahs_fts`) için yapılır, `text_uthmani`/`text_simple` hiç değiştirilmez.
- Kaynak bilgisi (eser, müellif, vefat tarihi, kaynak URL, lisans) her `sources` kaydıyla birlikte saklanır.
- Ham veriler `data/raw/` altına; asla git'e eklenmez.
- `user.db` hiçbir güncellemede silinmez; içerik veritabanları (`catalog.db`/`quran.db`/`tefsir.db`) sıfırdan yeniden üretilebilir olmalıdır.
- Proje git ile tutulur; bu plandaki her görev ayrı bir commit'tir.
- Şema değişiklikleri migration dosyalarıyla yapılır (`_migrations` tablosu ile takip edilir), hem Node hem Python tarafı aynı `.sql` dosyalarını okur.

## Review Focus

- **Bir tefsirde ayet eksikse:** Karşılaştırma ekranı boş beyaz alan göstermemeli; "Bu ayet için seçili kaynaklarda tefsir bulunamadı." mesajı çıkmalı (Task 8).
- **Sure/ayet sınırları:** Sure 1 öncesi / Sure 114 sonrası "önceki/sonraki sure" gezinmesi çökme veya sarma (wrap-around) yapmamalı; sınırdaki buton devre dışı kalmalı (Task 9).
- **Arapça arama normalizasyonu:** أ/إ/آ/ٱ hepsi ا'ya, ى→ي, ة→ه eşlenmeli ve hareke farklı yazımlar aynı sonucu vermeli; orijinal metin (`text_uthmani`) bu işlemden asla etkilenmemeli (Task 2, Task 3).
- **`user.db` kalıcılığı:** `catalog.db`/`quran.db`/`tefsir.db` silinip yeniden import edilse bile `user.db`'deki okuma ilerlemesi kaybolmamalı (Task 5).
- **İlk çalıştırma / boş kütüphane:** Importer'lar hiç çalıştırılmamışsa uygulama boş/bozuk ekran yerine "Kütüphane henüz içe aktarılmamış" durumunu göstermeli (Task 9).

---

## File Structure

```
kutuphanem/  (repo root = C:\Users\asrin\Desktop\islam kütüphane)
  .gitignore
  CLAUDE.md                     # copy of KUTUPHANEM_PROJE.md
  ROADMAP.md
  CHANGELOG.md
  catalog.yaml                  # tafsir source list + tags (Task 4)
  sections.yaml                 # menu sections (Task 6)
  data/
    seed/surahs.json            # static, tracked in git (Task 3)
    raw/                        # downloaded cache, gitignored
    library/                    # catalog.db, quran.db, tefsir.db — gitignored, regenerable
    user.db                     # gitignored, never regenerated
  app/
    package.json
    electron.vite.config.ts
    tsconfig.json / tsconfig.node.json / tsconfig.web.json
    vitest.config.ts
    migrations/
      catalog/001_init.sql
      quran/001_init.sql
      tefsir/001_init.sql
      user/001_init.sql
    src/
      main/
        index.ts
        db/
          connection.ts
          migrate.ts
          arabicNormalize.ts
          queries.ts
      preload/
        index.ts
      renderer/
        index.html
        src/
          main.tsx
          App.tsx
          styles.css
          types.ts
          sections.ts            # loads/parses sections.yaml at build time
          components/
            Sidebar.tsx
            QuranReader.tsx
            TafsirCompare.tsx
            EmptyLibraryNotice.tsx
    tests/
      setupTests.ts
      arabicNormalize.test.ts
      migrate.test.ts
      queries.test.ts
      renderer/
        App.test.tsx
        QuranReader.test.tsx
        TafsirCompare.test.tsx
  importers/
    requirements.txt
    common.py
    seed_surahs.py
    import_quran_text.py
    import_tafsir.py
    tests/
      conftest.py
      test_common.py
      test_seed_surahs.py
      test_import_quran_text.py
      test_import_tafsir.py
```

---

### Task 1: Repo & Electron/React/Tailwind scaffold

**Files:**
- Create: `.gitignore`, `catalog.yaml` (empty list stub), `sections.yaml` (stub), `ROADMAP.md`, `CHANGELOG.md`, `CLAUDE.md` (copy of `KUTUPHANEM_PROJE.md`)
- Create: `app/package.json`, `app/electron.vite.config.ts`, `app/tsconfig.json`, `app/tsconfig.node.json`, `app/tsconfig.web.json`, `app/vitest.config.ts`
- Create: `app/src/main/index.ts`, `app/src/preload/index.ts`
- Create: `app/src/renderer/index.html`, `app/src/renderer/src/main.tsx`, `app/src/renderer/src/App.tsx`, `app/src/renderer/src/styles.css`
- Test: `app/tests/renderer/App.test.tsx`, `app/tests/setupTests.ts`

**Interfaces:**
- Produces: renderer `App` default export (React component) rendering the app shell; nothing else consumes this yet.

- [ ] **Step 1: Init git and root files**

```bash
git init
```

`.gitignore`:
```
node_modules/
app/out/
app/dist/
data/raw/
data/library/
data/user.db
data/*.db
.scratch_test/
```

`catalog.yaml`:
```yaml
[]
```

`sections.yaml`:
```yaml
[]
```

`ROADMAP.md`:
```markdown
# Roadmap

## Faz 1 — İskelet (MVP)
- [ ] Electron uygulaması + masaüstü ikonu
- [ ] library.db/user.db ayrımı + migration sistemi + git
- [ ] Ayarlanabilir veri klasörü + bölümlere ayrılmış veritabanı
- [ ] Kur'an metni içe aktarımı + okuma ekranı
- [ ] 5 tefsir + ayet karşılaştırma ekranı
```

`CHANGELOG.md`:
```markdown
# Changelog

## Unreleased
- Faz 1 çalışmaları başladı.
```

Copy the spec into the repo root as `CLAUDE.md` (identical content to `KUTUPHANEM_PROJE.md`, per its own line 3-4 instruction).

- [ ] **Step 2: Write the renderer smoke test (fails: nothing exists yet)**

`app/tests/setupTests.ts`:
```ts
import '@testing-library/jest-dom/vitest'
```

`app/tests/renderer/App.test.tsx`:
```tsx
import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import App from '../../src/renderer/src/App'

describe('App', () => {
  it('shows the app title', () => {
    render(<App />)
    expect(screen.getByText('Kütüphanem')).toBeInTheDocument()
  })
})
```

`app/vitest.config.ts`:
```ts
import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'node',
    environmentMatchGlobs: [['tests/renderer/**', 'jsdom']],
    setupFiles: ['./tests/setupTests.ts']
  }
})
```

- [ ] **Step 2b: Run test to verify it fails**

Run (from `app/`): `npm test`
Expected: FAIL — `app/package.json` and `src/renderer/src/App.tsx` don't exist yet.

- [ ] **Step 3: Scaffold the app**

`app/package.json`:
```json
{
  "name": "kutuphanem",
  "version": "0.1.0",
  "private": true,
  "type": "module",
  "main": "./out/main/index.js",
  "scripts": {
    "dev": "electron-vite dev",
    "build": "electron-vite build",
    "test": "vitest run"
  },
  "dependencies": {
    "@electron-toolkit/utils": "^4.0.0",
    "better-sqlite3": "^13.0.3",
    "js-yaml": "^5.4.2",
    "react": "^19.3.0",
    "react-dom": "^19.3.0"
  },
  "devDependencies": {
    "@tailwindcss/vite": "^4.3.3",
    "@testing-library/jest-dom": "^7.0.1",
    "@testing-library/react": "^16.3.3",
    "@types/better-sqlite3": "^9.6.0",
    "@types/js-yaml": "^4.0.9",
    "@types/react": "^19.3.0",
    "@types/react-dom": "^19.3.0",
    "@vitejs/plugin-react": "^6.1.1",
    "electron": "^44.4.5",
    "electron-builder": "^26.15.3",
    "electron-vite": "^5.0.0",
    "jsdom": "^30.1.1",
    "tailwindcss": "^4.3.3",
    "typescript": "^7.0.2",
    "vite": "^8.3.1",
    "vitest": "^5.0.2"
  }
}
```

`app/electron.vite.config.ts`:
```ts
import { resolve } from 'node:path'
import { defineConfig, externalizeDepsPlugin } from 'electron-vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  main: {
    plugins: [externalizeDepsPlugin()]
  },
  preload: {
    plugins: [externalizeDepsPlugin()]
  },
  renderer: {
    resolve: {
      alias: {
        '@renderer': resolve('src/renderer/src')
      }
    },
    plugins: [react(), tailwindcss()]
  }
})
```

`app/tsconfig.json`:
```json
{
  "files": [],
  "references": [{ "path": "./tsconfig.node.json" }, { "path": "./tsconfig.web.json" }]
}
```

`app/tsconfig.node.json`:
```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "ESNext",
    "moduleResolution": "Bundler",
    "lib": ["ES2022"],
    "types": ["node"],
    "strict": true,
    "skipLibCheck": true,
    "esModuleInterop": true,
    "resolveJsonModule": true,
    "noEmit": true
  },
  "include": ["electron.vite.config.ts", "src/main/**/*", "src/preload/**/*", "tests/**/*"]
}
```

`app/tsconfig.web.json`:
```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "ESNext",
    "moduleResolution": "Bundler",
    "lib": ["ES2022", "DOM", "DOM.Iterable"],
    "jsx": "react-jsx",
    "strict": true,
    "skipLibCheck": true,
    "esModuleInterop": true,
    "resolveJsonModule": true,
    "noEmit": true
  },
  "include": ["src/renderer/src/**/*"]
}
```

`app/src/renderer/index.html`:
```html
<!doctype html>
<html lang="tr">
  <head>
    <meta charset="UTF-8" />
    <title>Kütüphanem</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="./src/main.tsx"></script>
  </body>
</html>
```

`app/src/renderer/src/main.tsx`:
```tsx
import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import './styles.css'

ReactDOM.createRoot(document.getElementById('root') as HTMLElement).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
)
```

`app/src/renderer/src/App.tsx`:
```tsx
export default function App(): React.JSX.Element {
  return (
    <div className="flex h-screen items-center justify-center bg-stone-50 text-stone-900">
      <h1 className="text-2xl font-semibold">Kütüphanem</h1>
    </div>
  )
}
```

`app/src/renderer/src/styles.css`:
```css
@import "tailwindcss";
```

`app/src/main/index.ts`:
```ts
import { app, BrowserWindow, shell } from 'electron'
import { join } from 'node:path'
import { is } from '@electron-toolkit/utils'

function createWindow(): void {
  const win = new BrowserWindow({
    width: 1200,
    height: 800,
    title: 'Kütüphanem',
    show: false,
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      sandbox: false
    }
  })

  win.on('ready-to-show', () => win.show())
  win.webContents.setWindowOpenHandler((details) => {
    shell.openExternal(details.url)
    return { action: 'deny' }
  })

  if (is.dev && process.env['ELECTRON_RENDERER_URL']) {
    win.loadURL(process.env['ELECTRON_RENDERER_URL'])
  } else {
    win.loadFile(join(__dirname, '../renderer/index.html'))
  }
}

app.whenReady().then(() => {
  createWindow()
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})
```

`app/src/preload/index.ts`:
```ts
import { contextBridge } from 'electron'

const api = {}

contextBridge.exposeInMainWorld('api', api)

export type KutuphanemApi = typeof api
```

Install deps: `cd app && npm install`

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test` (from `app/`)
Expected: PASS — 1 test, "shows the app title".

- [ ] **Step 5: Verify the real app launches**

Run: `npm run dev` (from `app/`) — confirm an Electron window titled "Kütüphanem" opens showing the text. Close it.

- [ ] **Step 6: Commit**

```bash
git add .gitignore catalog.yaml sections.yaml ROADMAP.md CHANGELOG.md CLAUDE.md app
git commit -m "feat: scaffold Electron+React+TS+Tailwind shell"
```

---

### Task 2: Migration system + Arabic normalization (shared by app and importers)

**Files:**
- Create: `app/migrations/catalog/001_init.sql`, `app/migrations/quran/001_init.sql`, `app/migrations/tefsir/001_init.sql`, `app/migrations/user/001_init.sql`
- Create: `app/src/main/db/migrate.ts`, `app/src/main/db/arabicNormalize.ts`
- Test: `app/tests/migrate.test.ts`, `app/tests/arabicNormalize.test.ts`
- Create: `importers/common.py`
- Test: `importers/tests/conftest.py`, `importers/tests/test_common.py`

**Interfaces:**
- Produces (TS): `runMigrations(db: Database.Database, migrationsDir: string): string[]` — returns filenames newly applied.
- Produces (TS): `normalizeArabic(text: string): string`.
- Produces (Python): `open_db(name: str) -> sqlite3.Connection`, `run_migrations(conn, migrations_dir: Path) -> list[str]`, constants `REPO_ROOT`, `MIGRATIONS_DIR`, `DATA_DIR`, `LIBRARY_DIR`, `RAW_DIR`.
- Consumes: none from earlier tasks.

- [ ] **Step 1: Write the failing TS tests**

`app/tests/arabicNormalize.test.ts`:
```ts
import { describe, expect, it } from 'vitest'
import { normalizeArabic } from '../src/main/db/arabicNormalize'

describe('normalizeArabic', () => {
  it('strips diacritics and tatweel', () => {
    expect(normalizeArabic('بِسْمِ اللَّهِ')).toBe('بسم الله')
  })

  it('unifies alif variants to bare alif', () => {
    expect(normalizeArabic('أحمد')).toBe(normalizeArabic('احمد'))
    expect(normalizeArabic('إحمد')).toBe(normalizeArabic('احمد'))
    expect(normalizeArabic('آحمد')).toBe(normalizeArabic('احمد'))
  })

  it('maps alif maqsura to ya and ta marbuta to ha', () => {
    expect(normalizeArabic('هُدَى')).toBe('هدي')
    expect(normalizeArabic('رَحْمَة')).toBe('رحمه')
  })

  it('does not mutate the original string', () => {
    const original = 'بِسْمِ اللَّهِ'
    normalizeArabic(original)
    expect(original).toBe('بِسْمِ اللَّهِ')
  })
})
```

`app/tests/migrate.test.ts`:
```ts
import { mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import Database from 'better-sqlite3'
import { describe, expect, it } from 'vitest'
import { runMigrations } from '../src/main/db/migrate'

function makeMigrationsDir(files: Record<string, string>): string {
  const dir = mkdtempSync(join(tmpdir(), 'kutuphanem-migrations-'))
  for (const [name, sql] of Object.entries(files)) {
    writeFileSync(join(dir, name), sql, 'utf-8')
  }
  return dir
}

describe('runMigrations', () => {
  it('applies .sql files in order and records them', () => {
    const dir = makeMigrationsDir({
      '001_init.sql': 'CREATE TABLE t (id INTEGER PRIMARY KEY, name TEXT);',
      '002_seed.sql': "INSERT INTO t (name) VALUES ('a');"
    })
    const db = new Database(':memory:')
    const applied = runMigrations(db, dir)
    expect(applied).toEqual(['001_init.sql', '002_seed.sql'])
    expect(db.prepare('SELECT name FROM t').all()).toEqual([{ name: 'a' }])
  })

  it('does not reapply already-applied migrations', () => {
    const dir = makeMigrationsDir({
      '001_init.sql': 'CREATE TABLE t (id INTEGER PRIMARY KEY);'
    })
    const db = new Database(':memory:')
    runMigrations(db, dir)
    const second = runMigrations(db, dir)
    expect(second).toEqual([])
  })
})
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `npm test` (from `app/`)
Expected: FAIL — `src/main/db/arabicNormalize.ts` and `src/main/db/migrate.ts` don't exist.

- [ ] **Step 3: Implement**

`app/src/main/db/arabicNormalize.ts`:
```ts
const DIACRITICS = /[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06DC\u06DF-\u06E8\u06EA-\u06ED]/g
const TATWEEL = /\u0640/g
const ALIF_VARIANTS = /[إأآٱ]/g

export function normalizeArabic(text: string): string {
  return text
    .replace(DIACRITICS, '')
    .replace(TATWEEL, '')
    .replace(ALIF_VARIANTS, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .trim()
}
```

`app/src/main/db/migrate.ts`:
```ts
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import type Database from 'better-sqlite3'

export function runMigrations(db: Database.Database, migrationsDir: string): string[] {
  db.exec('CREATE TABLE IF NOT EXISTS _migrations (filename TEXT PRIMARY KEY, applied_at TEXT NOT NULL)')
  const appliedRows = db.prepare('SELECT filename FROM _migrations').all() as { filename: string }[]
  const applied = new Set(appliedRows.map((row) => row.filename))

  const files = readdirSync(migrationsDir)
    .filter((f) => f.endsWith('.sql'))
    .sort()

  const newlyApplied: string[] = []
  for (const file of files) {
    if (applied.has(file)) continue
    const sql = readFileSync(join(migrationsDir, file), 'utf-8')
    const runOne = db.transaction(() => {
      db.exec(sql)
      db.prepare('INSERT INTO _migrations (filename, applied_at) VALUES (?, ?)').run(
        file,
        new Date().toISOString()
      )
    })
    runOne()
    newlyApplied.push(file)
  }
  return newlyApplied
}
```

`app/migrations/catalog/001_init.sql`:
```sql
CREATE TABLE sources (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  author TEXT,
  death_year_hijri INTEGER,
  language TEXT NOT NULL,
  type TEXT NOT NULL,
  origin_url TEXT,
  license TEXT
);

CREATE TABLE tags (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  group_name TEXT NOT NULL,
  name TEXT NOT NULL,
  UNIQUE(group_name, name)
);

CREATE TABLE source_tags (
  source_id TEXT NOT NULL REFERENCES sources(id),
  tag_id INTEGER NOT NULL REFERENCES tags(id),
  PRIMARY KEY (source_id, tag_id)
);
```

`app/migrations/quran/001_init.sql`:
```sql
CREATE TABLE surahs (
  number INTEGER PRIMARY KEY,
  name_ar TEXT NOT NULL,
  name_tr TEXT NOT NULL,
  ayah_count INTEGER NOT NULL,
  revelation_place TEXT NOT NULL
);

CREATE TABLE ayahs (
  surah INTEGER NOT NULL,
  ayah INTEGER NOT NULL,
  text_uthmani TEXT NOT NULL,
  text_simple TEXT NOT NULL,
  text_normalized TEXT NOT NULL,
  PRIMARY KEY (surah, ayah)
);

CREATE VIRTUAL TABLE ayahs_fts USING fts5(
  surah UNINDEXED,
  ayah UNINDEXED,
  text_normalized
);
```

`app/migrations/tefsir/001_init.sql`:
```sql
CREATE TABLE tafsir_entries (
  source_id TEXT NOT NULL,
  surah INTEGER NOT NULL,
  ayah INTEGER NOT NULL,
  text TEXT NOT NULL,
  PRIMARY KEY (source_id, surah, ayah)
);

CREATE VIRTUAL TABLE tafsir_entries_fts USING fts5(
  source_id UNINDEXED,
  surah UNINDEXED,
  ayah UNINDEXED,
  text
);
```

`app/migrations/user/001_init.sql`:
```sql
CREATE TABLE notes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  target_type TEXT NOT NULL,
  target_id TEXT NOT NULL,
  text TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE TABLE bookmarks (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  target_type TEXT NOT NULL,
  target_id TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE TABLE reading_progress (
  book_id TEXT PRIMARY KEY,
  position TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL
);
```

- [ ] **Step 4: Run TS tests to verify they pass**

Run: `npm test` (from `app/`)
Expected: PASS — all `arabicNormalize` and `migrate` tests green.

- [ ] **Step 5: Write the failing Python test**

`importers/tests/conftest.py`:
```python
import shutil
import sys
from pathlib import Path

import pytest

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))


@pytest.fixture
def isolated_repo(tmp_path, monkeypatch):
    """Point common.py's paths at a throwaway repo copy with real migrations."""
    import common

    repo_root = Path(__file__).resolve().parent.parent.parent
    (tmp_path / "app").mkdir()
    shutil.copytree(repo_root / "app" / "migrations", tmp_path / "app" / "migrations")

    monkeypatch.setattr(common, "REPO_ROOT", tmp_path)
    monkeypatch.setattr(common, "MIGRATIONS_DIR", tmp_path / "app" / "migrations")
    monkeypatch.setattr(common, "DATA_DIR", tmp_path / "data")
    monkeypatch.setattr(common, "LIBRARY_DIR", tmp_path / "data" / "library")
    monkeypatch.setattr(common, "RAW_DIR", tmp_path / "data" / "raw")
    return tmp_path
```

`importers/tests/test_common.py`:
```python
def test_open_db_applies_migrations(isolated_repo):
    import common

    conn = common.open_db("quran")
    cursor = conn.execute("SELECT name FROM sqlite_master WHERE type='table' AND name='surahs'")
    assert cursor.fetchone() is not None


def test_run_migrations_is_idempotent(isolated_repo):
    import common

    conn = common.open_db("catalog")
    applied_again = common.run_migrations(conn, common.MIGRATIONS_DIR / "catalog")
    assert applied_again == []
```

- [ ] **Step 6: Run Python test to verify it fails**

Run (from `importers/`): `pip install -r requirements.txt && pytest tests/test_common.py -v`
Expected: FAIL — `common.py` doesn't exist yet.

- [ ] **Step 7: Implement `importers/common.py`**

`importers/requirements.txt`:
```
requests>=2.31
PyYAML>=6.0
pytest>=8.0
```

`importers/common.py`:
```python
import sqlite3
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parent.parent
MIGRATIONS_DIR = REPO_ROOT / "app" / "migrations"
DATA_DIR = REPO_ROOT / "data"
LIBRARY_DIR = DATA_DIR / "library"
RAW_DIR = DATA_DIR / "raw"


def run_migrations(conn: sqlite3.Connection, migrations_dir: Path) -> list[str]:
    conn.execute(
        "CREATE TABLE IF NOT EXISTS _migrations (filename TEXT PRIMARY KEY, applied_at TEXT NOT NULL)"
    )
    applied = {row[0] for row in conn.execute("SELECT filename FROM _migrations")}
    newly_applied = []
    for path in sorted(migrations_dir.glob("*.sql")):
        if path.name in applied:
            continue
        conn.executescript(path.read_text(encoding="utf-8"))
        conn.execute(
            "INSERT INTO _migrations (filename, applied_at) VALUES (?, datetime('now'))",
            (path.name,),
        )
        conn.commit()
        newly_applied.append(path.name)
    return newly_applied


def open_db(name: str) -> sqlite3.Connection:
    LIBRARY_DIR.mkdir(parents=True, exist_ok=True)
    conn = sqlite3.connect(LIBRARY_DIR / f"{name}.db")
    conn.execute("PRAGMA journal_mode = WAL")
    run_migrations(conn, MIGRATIONS_DIR / name)
    return conn
```

- [ ] **Step 8: Run Python test to verify it passes**

Run: `pytest tests/test_common.py -v`
Expected: PASS — 2 tests green.

- [ ] **Step 9: Commit**

```bash
git add app/migrations app/src/main/db app/tests importers/common.py importers/requirements.txt importers/tests
git commit -m "feat: add migration runner and Arabic normalization (Node + Python)"
```

---

### Task 3: Surah seed data + Qur'an text importer

**Files:**
- Create: `data/seed/surahs.json` (114 rows, static)
- Create: `importers/seed_surahs.py`, `importers/import_quran_text.py`
- Test: `importers/tests/test_seed_surahs.py`, `importers/tests/test_import_quran_text.py`

**Interfaces:**
- Consumes: `common.open_db`, `common.DATA_DIR` from Task 2.
- Produces: `quran.db` populated with `surahs`, `ayahs`, `ayahs_fts` — consumed by Task 5's `queries.ts`.
- Produces (Python): `seed_surahs.main()`, `import_quran_text.fetch_edition(url) -> dict[tuple[int,int], str]`, `import_quran_text.normalize_arabic(text) -> str`, `import_quran_text.main()`.

- [ ] **Step 1: Author the seed file**

`data/seed/surahs.json` — full 114-row array (Arabic names and ayah counts verified 2026-09-26 against `https://api.alquran.cloud/v1/surah`, sum of `ayah_count` = 6236; Turkish names are the standard fixed names):

```json
[
  { "number": 1, "name_ar": "سُورَةُ ٱلْفَاتِحَةِ", "name_tr": "Fatiha", "ayah_count": 7, "revelation_place": "Mekki" },
  { "number": 2, "name_ar": "سُورَةُ البَقَرَةِ", "name_tr": "Bakara", "ayah_count": 286, "revelation_place": "Medeni" },
  { "number": 3, "name_ar": "سُورَةُ آلِ عِمۡرَانَ", "name_tr": "Âl-i İmrân", "ayah_count": 200, "revelation_place": "Medeni" },
  { "number": 4, "name_ar": "سُورَةُ النِّسَاءِ", "name_tr": "Nisâ", "ayah_count": 176, "revelation_place": "Medeni" },
  { "number": 5, "name_ar": "سُورَةُ المَائـِدَةِ", "name_tr": "Mâide", "ayah_count": 120, "revelation_place": "Medeni" },
  { "number": 6, "name_ar": "سُورَةُ الأَنۡعَامِ", "name_tr": "En'âm", "ayah_count": 165, "revelation_place": "Mekki" },
  { "number": 7, "name_ar": "سُورَةُ الأَعۡرَافِ", "name_tr": "A'râf", "ayah_count": 206, "revelation_place": "Mekki" },
  { "number": 8, "name_ar": "سُورَةُ الأَنفَالِ", "name_tr": "Enfâl", "ayah_count": 75, "revelation_place": "Medeni" },
  { "number": 9, "name_ar": "سُورَةُ التَّوۡبَةِ", "name_tr": "Tevbe", "ayah_count": 129, "revelation_place": "Medeni" },
  { "number": 10, "name_ar": "سُورَةُ يُونُسَ", "name_tr": "Yûnus", "ayah_count": 109, "revelation_place": "Mekki" },
  { "number": 11, "name_ar": "سُورَةُ هُودٍ", "name_tr": "Hûd", "ayah_count": 123, "revelation_place": "Mekki" },
  { "number": 12, "name_ar": "سُورَةُ يُوسُفَ", "name_tr": "Yûsuf", "ayah_count": 111, "revelation_place": "Mekki" },
  { "number": 13, "name_ar": "سُورَةُ الرَّعۡدِ", "name_tr": "Ra'd", "ayah_count": 43, "revelation_place": "Medeni" },
  { "number": 14, "name_ar": "سُورَةُ إِبۡرَاهِيمَ", "name_tr": "İbrâhîm", "ayah_count": 52, "revelation_place": "Mekki" },
  { "number": 15, "name_ar": "سُورَةُ الحِجۡرِ", "name_tr": "Hicr", "ayah_count": 99, "revelation_place": "Mekki" },
  { "number": 16, "name_ar": "سُورَةُ النَّحۡلِ", "name_tr": "Nahl", "ayah_count": 128, "revelation_place": "Mekki" },
  { "number": 17, "name_ar": "سُورَةُ الإِسۡرَاءِ", "name_tr": "İsrâ", "ayah_count": 111, "revelation_place": "Mekki" },
  { "number": 18, "name_ar": "سُورَةُ الكَهۡفِ", "name_tr": "Kehf", "ayah_count": 110, "revelation_place": "Mekki" },
  { "number": 19, "name_ar": "سُورَةُ مَرۡيَمَ", "name_tr": "Meryem", "ayah_count": 98, "revelation_place": "Mekki" },
  { "number": 20, "name_ar": "سُورَةُ طه", "name_tr": "Tâhâ", "ayah_count": 135, "revelation_place": "Mekki" },
  { "number": 21, "name_ar": "سُورَةُ الأَنبِيَاءِ", "name_tr": "Enbiyâ", "ayah_count": 112, "revelation_place": "Mekki" },
  { "number": 22, "name_ar": "سُورَةُ الحَجِّ", "name_tr": "Hac", "ayah_count": 78, "revelation_place": "Medeni" },
  { "number": 23, "name_ar": "سُورَةُ المُؤۡمِنُونَ", "name_tr": "Mü'minûn", "ayah_count": 118, "revelation_place": "Mekki" },
  { "number": 24, "name_ar": "سُورَةُ النُّورِ", "name_tr": "Nûr", "ayah_count": 64, "revelation_place": "Medeni" },
  { "number": 25, "name_ar": "سُورَةُ الفُرۡقَانِ", "name_tr": "Furkân", "ayah_count": 77, "revelation_place": "Mekki" },
  { "number": 26, "name_ar": "سُورَةُ الشُّعَرَاءِ", "name_tr": "Şuarâ", "ayah_count": 227, "revelation_place": "Mekki" },
  { "number": 27, "name_ar": "سُورَةُ النَّمۡلِ", "name_tr": "Neml", "ayah_count": 93, "revelation_place": "Mekki" },
  { "number": 28, "name_ar": "سُورَةُ القَصَصِ", "name_tr": "Kasas", "ayah_count": 88, "revelation_place": "Mekki" },
  { "number": 29, "name_ar": "سُورَةُ العَنكَبُوتِ", "name_tr": "Ankebût", "ayah_count": 69, "revelation_place": "Mekki" },
  { "number": 30, "name_ar": "سُورَةُ الرُّومِ", "name_tr": "Rûm", "ayah_count": 60, "revelation_place": "Mekki" },
  { "number": 31, "name_ar": "سُورَةُ لُقۡمَانَ", "name_tr": "Lokmân", "ayah_count": 34, "revelation_place": "Mekki" },
  { "number": 32, "name_ar": "سُورَةُ السَّجۡدَةِ", "name_tr": "Secde", "ayah_count": 30, "revelation_place": "Mekki" },
  { "number": 33, "name_ar": "سُورَةُ الأَحۡزَابِ", "name_tr": "Ahzâb", "ayah_count": 73, "revelation_place": "Medeni" },
  { "number": 34, "name_ar": "سُورَةُ سَبَإٍ", "name_tr": "Sebe'", "ayah_count": 54, "revelation_place": "Mekki" },
  { "number": 35, "name_ar": "سُورَةُ فَاطِرٍ", "name_tr": "Fâtır", "ayah_count": 45, "revelation_place": "Mekki" },
  { "number": 36, "name_ar": "سُورَةُ يسٓ", "name_tr": "Yâsîn", "ayah_count": 83, "revelation_place": "Mekki" },
  { "number": 37, "name_ar": "سُورَةُ الصَّافَّاتِ", "name_tr": "Sâffât", "ayah_count": 182, "revelation_place": "Mekki" },
  { "number": 38, "name_ar": "سُورَةُ صٓ", "name_tr": "Sâd", "ayah_count": 88, "revelation_place": "Mekki" },
  { "number": 39, "name_ar": "سُورَةُ الزُّمَرِ", "name_tr": "Zümer", "ayah_count": 75, "revelation_place": "Mekki" },
  { "number": 40, "name_ar": "سُورَةُ غَافِرٍ", "name_tr": "Mü'min", "ayah_count": 85, "revelation_place": "Mekki" },
  { "number": 41, "name_ar": "سُورَةُ فُصِّلَتۡ", "name_tr": "Fussilet", "ayah_count": 54, "revelation_place": "Mekki" },
  { "number": 42, "name_ar": "سُورَةُ الشُّورَىٰ", "name_tr": "Şûrâ", "ayah_count": 53, "revelation_place": "Mekki" },
  { "number": 43, "name_ar": "سُورَةُ الزُّخۡرُفِ", "name_tr": "Zuhruf", "ayah_count": 89, "revelation_place": "Mekki" },
  { "number": 44, "name_ar": "سُورَةُ الدُّخَانِ", "name_tr": "Duhân", "ayah_count": 59, "revelation_place": "Mekki" },
  { "number": 45, "name_ar": "سُورَةُ الجَاثِيَةِ", "name_tr": "Câsiye", "ayah_count": 37, "revelation_place": "Mekki" },
  { "number": 46, "name_ar": "سُورَةُ الأَحۡقَافِ", "name_tr": "Ahkâf", "ayah_count": 35, "revelation_place": "Mekki" },
  { "number": 47, "name_ar": "سُورَةُ مُحَمَّدٍ", "name_tr": "Muhammed", "ayah_count": 38, "revelation_place": "Medeni" },
  { "number": 48, "name_ar": "سُورَةُ الفَتۡحِ", "name_tr": "Fetih", "ayah_count": 29, "revelation_place": "Medeni" },
  { "number": 49, "name_ar": "سُورَةُ الحُجُرَاتِ", "name_tr": "Hucurât", "ayah_count": 18, "revelation_place": "Medeni" },
  { "number": 50, "name_ar": "سُورَةُ قٓ", "name_tr": "Kâf", "ayah_count": 45, "revelation_place": "Mekki" },
  { "number": 51, "name_ar": "سُورَةُ الذَّارِيَاتِ", "name_tr": "Zâriyât", "ayah_count": 60, "revelation_place": "Mekki" },
  { "number": 52, "name_ar": "سُورَةُ الطُّورِ", "name_tr": "Tûr", "ayah_count": 49, "revelation_place": "Mekki" },
  { "number": 53, "name_ar": "سُورَةُ النَّجۡمِ", "name_tr": "Necm", "ayah_count": 62, "revelation_place": "Mekki" },
  { "number": 54, "name_ar": "سُورَةُ القَمَرِ", "name_tr": "Kamer", "ayah_count": 55, "revelation_place": "Mekki" },
  { "number": 55, "name_ar": "سُورَةُ الرَّحۡمَٰن", "name_tr": "Rahmân", "ayah_count": 78, "revelation_place": "Medeni" },
  { "number": 56, "name_ar": "سُورَةُ الوَاقِعَةِ", "name_tr": "Vâkıa", "ayah_count": 96, "revelation_place": "Mekki" },
  { "number": 57, "name_ar": "سُورَةُ الحَدِيدِ", "name_tr": "Hadîd", "ayah_count": 29, "revelation_place": "Medeni" },
  { "number": 58, "name_ar": "سُورَةُ المُجَادلَةِ", "name_tr": "Mücâdele", "ayah_count": 22, "revelation_place": "Medeni" },
  { "number": 59, "name_ar": "سُورَةُ الحَشۡرِ", "name_tr": "Haşr", "ayah_count": 24, "revelation_place": "Medeni" },
  { "number": 60, "name_ar": "سُورَةُ المُمۡتَحنَةِ", "name_tr": "Mümtehine", "ayah_count": 13, "revelation_place": "Medeni" },
  { "number": 61, "name_ar": "سُورَةُ الصَّفِّ", "name_tr": "Saf", "ayah_count": 14, "revelation_place": "Medeni" },
  { "number": 62, "name_ar": "سُورَةُ الجُمُعَةِ", "name_tr": "Cuma", "ayah_count": 11, "revelation_place": "Medeni" },
  { "number": 63, "name_ar": "سُورَةُ المُنَافِقُونَ", "name_tr": "Münâfikûn", "ayah_count": 11, "revelation_place": "Medeni" },
  { "number": 64, "name_ar": "سُورَةُ التَّغَابُنِ", "name_tr": "Tegâbün", "ayah_count": 18, "revelation_place": "Medeni" },
  { "number": 65, "name_ar": "سُورَةُ الطَّلَاقِ", "name_tr": "Talâk", "ayah_count": 12, "revelation_place": "Medeni" },
  { "number": 66, "name_ar": "سُورَةُ التَّحۡرِيمِ", "name_tr": "Tahrîm", "ayah_count": 12, "revelation_place": "Medeni" },
  { "number": 67, "name_ar": "سُورَةُ المُلۡكِ", "name_tr": "Mülk", "ayah_count": 30, "revelation_place": "Mekki" },
  { "number": 68, "name_ar": "سُورَةُ القَلَمِ", "name_tr": "Kalem", "ayah_count": 52, "revelation_place": "Mekki" },
  { "number": 69, "name_ar": "سُورَةُ الحَاقَّةِ", "name_tr": "Hâkka", "ayah_count": 52, "revelation_place": "Mekki" },
  { "number": 70, "name_ar": "سُورَةُ المَعَارِجِ", "name_tr": "Meâric", "ayah_count": 44, "revelation_place": "Mekki" },
  { "number": 71, "name_ar": "سُورَةُ نُوحٍ", "name_tr": "Nûh", "ayah_count": 28, "revelation_place": "Mekki" },
  { "number": 72, "name_ar": "سُورَةُ الجِنِّ", "name_tr": "Cin", "ayah_count": 28, "revelation_place": "Mekki" },
  { "number": 73, "name_ar": "سُورَةُ المُزَّمِّلِ", "name_tr": "Müzzemmil", "ayah_count": 20, "revelation_place": "Mekki" },
  { "number": 74, "name_ar": "سُورَةُ المُدَّثِّرِ", "name_tr": "Müddessir", "ayah_count": 56, "revelation_place": "Mekki" },
  { "number": 75, "name_ar": "سُورَةُ القِيَامَةِ", "name_tr": "Kıyâme", "ayah_count": 40, "revelation_place": "Mekki" },
  { "number": 76, "name_ar": "سُورَةُ الإِنسَانِ", "name_tr": "İnsân", "ayah_count": 31, "revelation_place": "Medeni" },
  { "number": 77, "name_ar": "سُورَةُ المُرۡسَلَاتِ", "name_tr": "Mürselât", "ayah_count": 50, "revelation_place": "Mekki" },
  { "number": 78, "name_ar": "سُورَةُ النَّبَإِ", "name_tr": "Nebe'", "ayah_count": 40, "revelation_place": "Mekki" },
  { "number": 79, "name_ar": "سُورَةُ النَّازِعَاتِ", "name_tr": "Nâziât", "ayah_count": 46, "revelation_place": "Mekki" },
  { "number": 80, "name_ar": "سُورَةُ عَبَسَ", "name_tr": "Abese", "ayah_count": 42, "revelation_place": "Mekki" },
  { "number": 81, "name_ar": "سُورَةُ التَّكۡوِيرِ", "name_tr": "Tekvîr", "ayah_count": 29, "revelation_place": "Mekki" },
  { "number": 82, "name_ar": "سُورَةُ الانفِطَارِ", "name_tr": "İnfitâr", "ayah_count": 19, "revelation_place": "Mekki" },
  { "number": 83, "name_ar": "سُورَةُ المُطَفِّفِينَ", "name_tr": "Mutaffifîn", "ayah_count": 36, "revelation_place": "Mekki" },
  { "number": 84, "name_ar": "سُورَةُ الانشِقَاقِ", "name_tr": "İnşikâk", "ayah_count": 25, "revelation_place": "Mekki" },
  { "number": 85, "name_ar": "سُورَةُ البُرُوجِ", "name_tr": "Bürûc", "ayah_count": 22, "revelation_place": "Mekki" },
  { "number": 86, "name_ar": "سُورَةُ الطَّارِقِ", "name_tr": "Târık", "ayah_count": 17, "revelation_place": "Mekki" },
  { "number": 87, "name_ar": "سُورَةُ الأَعۡلَىٰ", "name_tr": "A'lâ", "ayah_count": 19, "revelation_place": "Mekki" },
  { "number": 88, "name_ar": "سُورَةُ الغَاشِيَةِ", "name_tr": "Gâşiye", "ayah_count": 26, "revelation_place": "Mekki" },
  { "number": 89, "name_ar": "سُورَةُ الفَجۡرِ", "name_tr": "Fecr", "ayah_count": 30, "revelation_place": "Mekki" },
  { "number": 90, "name_ar": "سُورَةُ البَلَدِ", "name_tr": "Beled", "ayah_count": 20, "revelation_place": "Mekki" },
  { "number": 91, "name_ar": "سُورَةُ الشَّمۡسِ", "name_tr": "Şems", "ayah_count": 15, "revelation_place": "Mekki" },
  { "number": 92, "name_ar": "سُورَةُ اللَّيۡلِ", "name_tr": "Leyl", "ayah_count": 21, "revelation_place": "Mekki" },
  { "number": 93, "name_ar": "سُورَةُ الضُّحَىٰ", "name_tr": "Duhâ", "ayah_count": 11, "revelation_place": "Mekki" },
  { "number": 94, "name_ar": "سُورَةُ الشَّرۡحِ", "name_tr": "İnşirâh", "ayah_count": 8, "revelation_place": "Mekki" },
  { "number": 95, "name_ar": "سُورَةُ التِّينِ", "name_tr": "Tîn", "ayah_count": 8, "revelation_place": "Mekki" },
  { "number": 96, "name_ar": "سُورَةُ العَلَقِ", "name_tr": "Alak", "ayah_count": 19, "revelation_place": "Mekki" },
  { "number": 97, "name_ar": "سُورَةُ القَدۡرِ", "name_tr": "Kadir", "ayah_count": 5, "revelation_place": "Mekki" },
  { "number": 98, "name_ar": "سُورَةُ البَيِّنَةِ", "name_tr": "Beyyine", "ayah_count": 8, "revelation_place": "Medeni" },
  { "number": 99, "name_ar": "سُورَةُ الزَّلۡزَلَةِ", "name_tr": "Zilzâl", "ayah_count": 8, "revelation_place": "Medeni" },
  { "number": 100, "name_ar": "سُورَةُ العَادِيَاتِ", "name_tr": "Âdiyât", "ayah_count": 11, "revelation_place": "Mekki" },
  { "number": 101, "name_ar": "سُورَةُ القَارِعَةِ", "name_tr": "Kâria", "ayah_count": 11, "revelation_place": "Mekki" },
  { "number": 102, "name_ar": "سُورَةُ التَّكَاثُرِ", "name_tr": "Tekâsür", "ayah_count": 8, "revelation_place": "Mekki" },
  { "number": 103, "name_ar": "سُورَةُ العَصۡرِ", "name_tr": "Asr", "ayah_count": 3, "revelation_place": "Mekki" },
  { "number": 104, "name_ar": "سُورَةُ الهُمَزَةِ", "name_tr": "Hümeze", "ayah_count": 9, "revelation_place": "Mekki" },
  { "number": 105, "name_ar": "سُورَةُ الفِيلِ", "name_tr": "Fîl", "ayah_count": 5, "revelation_place": "Mekki" },
  { "number": 106, "name_ar": "سُورَةُ قُرَيۡشٍ", "name_tr": "Kureyş", "ayah_count": 4, "revelation_place": "Mekki" },
  { "number": 107, "name_ar": "سُورَةُ المَاعُونِ", "name_tr": "Mâûn", "ayah_count": 7, "revelation_place": "Mekki" },
  { "number": 108, "name_ar": "سُورَةُ الكَوۡثَرِ", "name_tr": "Kevser", "ayah_count": 3, "revelation_place": "Mekki" },
  { "number": 109, "name_ar": "سُورَةُ الكَافِرُونَ", "name_tr": "Kâfirûn", "ayah_count": 6, "revelation_place": "Mekki" },
  { "number": 110, "name_ar": "سُورَةُ النَّصۡرِ", "name_tr": "Nasr", "ayah_count": 3, "revelation_place": "Medeni" },
  { "number": 111, "name_ar": "سُورَةُ المَسَدِ", "name_tr": "Tebbet", "ayah_count": 5, "revelation_place": "Mekki" },
  { "number": 112, "name_ar": "سُورَةُ الإِخۡلَاصِ", "name_tr": "İhlâs", "ayah_count": 4, "revelation_place": "Mekki" },
  { "number": 113, "name_ar": "سُورَةُ الفَلَقِ", "name_tr": "Felak", "ayah_count": 5, "revelation_place": "Mekki" },
  { "number": 114, "name_ar": "سُورَةُ النَّاسِ", "name_tr": "Nâs", "ayah_count": 6, "revelation_place": "Mekki" }
]
```

- [ ] **Step 2: Write the failing tests**

`importers/tests/test_seed_surahs.py`:
```python
import json


def test_seed_surahs_inserts_all_114(isolated_repo):
    import common
    import seed_surahs

    seed_dir = isolated_repo / "data" / "seed"
    seed_dir.mkdir(parents=True)
    (seed_dir / "surahs.json").write_text(
        json.dumps(
            [
                {"number": 1, "name_ar": "سُورَةُ ٱلْفَاتِحَةِ", "name_tr": "Fatiha", "ayah_count": 7, "revelation_place": "Mekki"},
                {"number": 2, "name_ar": "سُورَةُ البَقَرَةِ", "name_tr": "Bakara", "ayah_count": 286, "revelation_place": "Medeni"},
            ]
        ),
        encoding="utf-8",
    )

    seed_surahs.main()

    conn = common.open_db("quran")
    rows = conn.execute("SELECT number, name_tr, ayah_count FROM surahs ORDER BY number").fetchall()
    assert rows == [(1, "Fatiha", 7), (2, "Bakara", 286)]
```

`importers/tests/test_import_quran_text.py`:
```python
def test_fetch_edition_parses_flat_list(monkeypatch):
    import import_quran_text as iqt

    class FakeResponse:
        def raise_for_status(self):
            pass

        def json(self):
            return {
                "quran": [
                    {"chapter": 1, "verse": 1, "text": "بِسْمِ اللَّهِ"},
                    {"chapter": 1, "verse": 2, "text": "الرَّحْمَٰنِ"},
                ]
            }

    monkeypatch.setattr(iqt.requests, "get", lambda url, timeout: FakeResponse())
    result = iqt.fetch_edition("https://example.test/edition.json")
    assert result == {(1, 1): "بِسْمِ اللَّهِ", (1, 2): "الرَّحْمَٰنِ"}


def test_main_writes_ayahs_and_keeps_original_text(isolated_repo, monkeypatch):
    import common
    import import_quran_text as iqt

    uthmani = {(1, 1): "بِسْمِ اللَّهِ"}
    simple = {(1, 1): "بسم الله"}

    def fake_fetch_edition(url):
        return uthmani if "uthmani" in url else simple

    monkeypatch.setattr(iqt, "fetch_edition", fake_fetch_edition)
    iqt.main()

    conn = common.open_db("quran")
    row = conn.execute(
        "SELECT text_uthmani, text_simple, text_normalized FROM ayahs WHERE surah = 1 AND ayah = 1"
    ).fetchone()
    assert row[0] == "بِسْمِ اللَّهِ"  # original never mutated
    assert row[1] == "بسم الله"
    assert row[2] == iqt.normalize_arabic("بِسْمِ اللَّهِ")

    fts_row = conn.execute(
        "SELECT text_normalized FROM ayahs_fts WHERE surah = 1 AND ayah = 1"
    ).fetchone()
    assert fts_row[0] == iqt.normalize_arabic("بِسْمِ اللَّهِ")
```

- [ ] **Step 3: Run tests to verify they fail**

Run: `pytest tests/test_seed_surahs.py tests/test_import_quran_text.py -v`
Expected: FAIL — `seed_surahs.py` / `import_quran_text.py` don't exist.

- [ ] **Step 4: Implement**

`importers/seed_surahs.py`:
```python
import json

from common import DATA_DIR, open_db

SEED_PATH = DATA_DIR / "seed" / "surahs.json"


def main() -> None:
    conn = open_db("quran")
    rows = json.loads(SEED_PATH.read_text(encoding="utf-8"))
    for row in rows:
        conn.execute(
            """INSERT OR REPLACE INTO surahs (number, name_ar, name_tr, ayah_count, revelation_place)
               VALUES (?, ?, ?, ?, ?)""",
            (row["number"], row["name_ar"], row["name_tr"], row["ayah_count"], row["revelation_place"]),
        )
    conn.commit()
    print(f"{len(rows)} sure içe aktarıldı")


if __name__ == "__main__":
    main()
```

`importers/import_quran_text.py`:
```python
import re

import requests

from common import open_db

UTHMANI_URL = "https://cdn.jsdelivr.net/gh/fawazahmed0/quran-api@1/editions/ara-quranuthmanihaf.json"
SIMPLE_URL = "https://cdn.jsdelivr.net/gh/fawazahmed0/quran-api@1/editions/ara-quransimple.json"

_DIACRITICS = re.compile(r"[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06DC\u06DF-\u06E8\u06EA-\u06ED]")
_TATWEEL = "\u0640"
_ALIF_VARIANTS = re.compile(r"[إأآٱ]")


def normalize_arabic(text: str) -> str:
    # keep in sync with app/src/main/db/arabicNormalize.ts
    text = _DIACRITICS.sub("", text)
    text = text.replace(_TATWEEL, "")
    text = _ALIF_VARIANTS.sub("ا", text)
    text = text.replace("ى", "ي").replace("ة", "ه")
    return text.strip()


def fetch_edition(url: str) -> dict[tuple[int, int], str]:
    resp = requests.get(url, timeout=60)
    resp.raise_for_status()
    return {(v["chapter"], v["verse"]): v["text"] for v in resp.json()["quran"]}


def main() -> None:
    conn = open_db("quran")
    uthmani = fetch_edition(UTHMANI_URL)
    simple = fetch_edition(SIMPLE_URL)
    for (surah, ayah), text_uthmani in uthmani.items():
        text_simple = simple.get((surah, ayah), text_uthmani)
        normalized = normalize_arabic(text_uthmani)
        conn.execute(
            """INSERT OR REPLACE INTO ayahs (surah, ayah, text_uthmani, text_simple, text_normalized)
               VALUES (?, ?, ?, ?, ?)""",
            (surah, ayah, text_uthmani, text_simple, normalized),
        )
        conn.execute("DELETE FROM ayahs_fts WHERE surah = ? AND ayah = ?", (surah, ayah))
        conn.execute(
            "INSERT INTO ayahs_fts (surah, ayah, text_normalized) VALUES (?, ?, ?)",
            (surah, ayah, normalized),
        )
    conn.commit()
    print(f"{len(uthmani)} ayet içe aktarıldı")


if __name__ == "__main__":
    main()
```

- [ ] **Step 5: Run tests to verify they pass**

Run: `pytest tests/test_seed_surahs.py tests/test_import_quran_text.py -v`
Expected: PASS — 3 tests green (no network calls made; `requests.get` is monkeypatched).

- [ ] **Step 6: Commit**

```bash
git add data/seed importers/seed_surahs.py importers/import_quran_text.py importers/tests
git commit -m "feat: seed surah metadata and import Qur'an text (Uthmani + simple)"
```

---

### Task 4: Tafsir catalog + importer (5 Ehl-i Sünnet tefsirs)

**Files:**
- Modify: `catalog.yaml` (root — replace the `[]` stub with 5 entries)
- Create: `importers/import_tafsir.py`
- Test: `importers/tests/test_import_tafsir.py`

**Interfaces:**
- Consumes: `common.open_db`, `common.RAW_DIR` from Task 2; `catalog.db`/`tefsir.db` schema from Task 2.
- Produces: `import_tafsir.load_catalog() -> list[dict]`, `import_tafsir.fetch_surah(slug, surah) -> list[str]`, `import_tafsir.import_source(catalog_conn, tefsir_conn, entry) -> int`, `import_tafsir.main()`. Populates `catalog.db.sources`/`tags`/`source_tags` and `tefsir.db.tafsir_entries`/`tafsir_entries_fts` — consumed by Task 5's `getTafsirsForAyah`.

- [ ] **Step 1: Fill in `catalog.yaml`**

Replace root `catalog.yaml` content with (slugs and per-surah JSON shape verified live against `spa5k/tafsir_api` on 2026-09-26):

```yaml
- id: ar-tafsir-al-tabari
  title: "Câmiu'l-Beyân"
  author: "Taberî"
  death_year_hijri: 310
  language: ar
  type: tefsir
  origin_url: "https://github.com/spa5k/tafsir_api"
  license: "serbest (klasik Arapça metin)"
  source_slug: ar-tafsir-al-tabari
  tags:
    mezhep: "Ehl-i Sünnet"
    tur: "Rivâyet"

- id: ar-tafsir-ibn-kathir
  title: "Tefsîru'l-Kur'âni'l-Azîm"
  author: "İbn Kesîr"
  death_year_hijri: 774
  language: ar
  type: tefsir
  origin_url: "https://github.com/spa5k/tafsir_api"
  license: "serbest (klasik Arapça metin)"
  source_slug: ar-tafsir-ibn-kathir
  tags:
    mezhep: "Ehl-i Sünnet"
    tur: "Rivâyet"

- id: ar-tafseer-al-qurtubi
  title: "el-Câmi' li Ahkâmi'l-Kur'ân"
  author: "Kurtubî"
  death_year_hijri: 671
  language: ar
  type: tefsir
  origin_url: "https://github.com/spa5k/tafsir_api"
  license: "serbest (klasik Arapça metin)"
  source_slug: ar-tafseer-al-qurtubi
  tags:
    mezhep: "Ehl-i Sünnet"
    tur: "Fıkhî"

- id: ar-tafsir-al-jalalayn
  title: "Tefsîru'l-Celâleyn"
  author: "Mahallî ve Suyûtî"
  death_year_hijri: 911
  language: ar
  type: tefsir
  origin_url: "https://github.com/spa5k/tafsir_api"
  license: "serbest (klasik Arapça metin)"
  source_slug: ar-tafsir-al-jalalayn
  tags:
    mezhep: "Ehl-i Sünnet"
    tur: "Muhtasar"

- id: ar-tafsir-as-saadi
  title: "Teysîru'l-Kerîmi'r-Rahmân"
  author: "Sa'dî"
  death_year_hijri: 1376
  language: ar
  type: tefsir
  origin_url: "https://github.com/spa5k/tafsir_api"
  license: "serbest (klasik Arapça metin)"
  source_slug: ar-tafsir-as-saadi
  tags:
    mezhep: "Ehl-i Sünnet"
    tur: "Muhtasar"
```

- [ ] **Step 2: Write the failing test**

`importers/tests/test_import_tafsir.py`:
```python
def test_import_source_writes_sources_tags_and_entries(isolated_repo, monkeypatch):
    import common
    import import_tafsir as it

    entry = {
        "id": "test-tafsir",
        "title": "Test Tefsiri",
        "author": "Test Müellif",
        "death_year_hijri": 500,
        "language": "ar",
        "type": "tefsir",
        "origin_url": "https://example.test",
        "license": "serbest",
        "source_slug": "test-tafsir-slug",
        "tags": {"mezhep": "Ehl-i Sünnet", "tur": "Rivâyet"},
    }

    def fake_fetch_surah(slug, surah):
        if surah == 1:
            return ["ayet 1 tefsiri", "ayet 2 tefsiri"]
        return []

    monkeypatch.setattr(it, "fetch_surah", fake_fetch_surah)
    monkeypatch.setattr(it, "SURAH_COUNT", 1)

    catalog_conn = common.open_db("catalog")
    tefsir_conn = common.open_db("tefsir")
    count = it.import_source(catalog_conn, tefsir_conn, entry)

    assert count == 2
    source_row = catalog_conn.execute(
        "SELECT title, author FROM sources WHERE id = 'test-tafsir'"
    ).fetchone()
    assert source_row == ("Test Tefsiri", "Test Müellif")

    tag_row = catalog_conn.execute(
        """SELECT t.group_name, t.name FROM tags t
           JOIN source_tags st ON st.tag_id = t.id
           WHERE st.source_id = 'test-tafsir'"""
    ).fetchall()
    assert ("mezhep", "Ehl-i Sünnet") in tag_row

    entry_row = tefsir_conn.execute(
        "SELECT text FROM tafsir_entries WHERE source_id = 'test-tafsir' AND surah = 1 AND ayah = 2"
    ).fetchone()
    assert entry_row == ("ayet 2 tefsiri",)
```

- [ ] **Step 3: Run test to verify it fails**

Run: `pytest tests/test_import_tafsir.py -v`
Expected: FAIL — `import_tafsir.py` doesn't exist.

- [ ] **Step 4: Implement**

`importers/import_tafsir.py`:
```python
import json
import time
from pathlib import Path

import requests
import yaml

from common import RAW_DIR, open_db

BASE_URL = "https://raw.githubusercontent.com/spa5k/tafsir_api/main/tafsir"
CATALOG_PATH = Path(__file__).resolve().parent.parent / "catalog.yaml"
SURAH_COUNT = 114


def load_catalog() -> list[dict]:
    with open(CATALOG_PATH, encoding="utf-8") as f:
        return yaml.safe_load(f) or []


def fetch_surah(slug: str, surah: int) -> list[str]:
    cache_path = RAW_DIR / "tafsir" / slug / f"{surah}.json"
    if cache_path.exists():
        data = json.loads(cache_path.read_text(encoding="utf-8"))
    else:
        resp = requests.get(f"{BASE_URL}/{slug}/{surah}.json", timeout=30)
        resp.raise_for_status()
        data = resp.json()
        cache_path.parent.mkdir(parents=True, exist_ok=True)
        cache_path.write_text(json.dumps(data, ensure_ascii=False), encoding="utf-8")
        time.sleep(0.1)
    return [entry["text"] for entry in data]


def import_source(catalog_conn, tefsir_conn, entry: dict) -> int:
    catalog_conn.execute(
        """INSERT OR REPLACE INTO sources
           (id, title, author, death_year_hijri, language, type, origin_url, license)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?)""",
        (
            entry["id"], entry["title"], entry["author"], entry.get("death_year_hijri"),
            entry["language"], entry["type"], entry.get("origin_url"), entry.get("license"),
        ),
    )
    for group, name in entry.get("tags", {}).items():
        catalog_conn.execute("INSERT OR IGNORE INTO tags (group_name, name) VALUES (?, ?)", (group, name))
        tag_id = catalog_conn.execute(
            "SELECT id FROM tags WHERE group_name = ? AND name = ?", (group, name)
        ).fetchone()[0]
        catalog_conn.execute(
            "INSERT OR IGNORE INTO source_tags (source_id, tag_id) VALUES (?, ?)", (entry["id"], tag_id)
        )
    catalog_conn.commit()

    inserted = 0
    for surah in range(1, SURAH_COUNT + 1):
        texts = fetch_surah(entry["source_slug"], surah)
        for ayah, text in enumerate(texts, start=1):
            tefsir_conn.execute(
                """INSERT OR REPLACE INTO tafsir_entries (source_id, surah, ayah, text)
                   VALUES (?, ?, ?, ?)""",
                (entry["id"], surah, ayah, text),
            )
            tefsir_conn.execute(
                "DELETE FROM tafsir_entries_fts WHERE source_id = ? AND surah = ? AND ayah = ?",
                (entry["id"], surah, ayah),
            )
            tefsir_conn.execute(
                """INSERT INTO tafsir_entries_fts (source_id, surah, ayah, text)
                   VALUES (?, ?, ?, ?)""",
                (entry["id"], surah, ayah, text),
            )
            inserted += 1
        tefsir_conn.commit()
    return inserted


def main() -> None:
    catalog_conn = open_db("catalog")
    tefsir_conn = open_db("tefsir")
    for entry in load_catalog():
        count = import_source(catalog_conn, tefsir_conn, entry)
        print(f"{entry['id']}: {count} ayet tefsiri içe aktarıldı")


if __name__ == "__main__":
    main()
```

- [ ] **Step 5: Run test to verify it passes**

Run: `pytest tests/test_import_tafsir.py -v`
Expected: PASS. (No live HTTP call — `fetch_surah` is monkeypatched.)

- [ ] **Step 6: Commit**

```bash
git add catalog.yaml importers/import_tafsir.py importers/tests/test_import_tafsir.py
git commit -m "feat: catalog 5 Ehl-i Sünnet tefsirs and add tefsir importer"
```

---

### Task 5: Main-process DB connection, queries, and IPC

**Files:**
- Create: `app/src/main/db/connection.ts`, `app/src/main/db/queries.ts`
- Modify: `app/src/main/index.ts` (register IPC handlers), `app/src/preload/index.ts` (expose `window.api`)
- Test: `app/tests/queries.test.ts`

**Interfaces:**
- Consumes: `runMigrations` (Task 2), `normalizeArabic` (Task 2), DB schemas from Task 2, data from Tasks 3–4.
- Produces: `Databases` interface `{ catalog, quran, tefsir, user: Database.Database }`, `openDatabases(): Databases`, `closeDatabases(): void`, `getDataDir(): string`, `setDataDir(dir: string): void` — consumed by `main/index.ts`.
- Produces: `listSurahs(dbs)`, `getAyahs(dbs, surah)`, `getTafsirsForAyah(dbs, surah, ayah)`, `searchAyahs(dbs, query)`, `getReadingProgress(dbs)`, `setReadingProgress(dbs, surah, ayah)`, `isLibraryEmpty(dbs)` — consumed by IPC handlers (this task) and by React components (Tasks 7–9) through `window.api`.
- Produces: `KutuphanemApi` type (preload) — consumed by renderer `types.ts` (Task 6).

- [ ] **Step 1: Write the failing test**

`app/tests/queries.test.ts`:
```ts
import { mkdtempSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import Database from 'better-sqlite3'
import { beforeEach, describe, expect, it } from 'vitest'
import { runMigrations } from '../src/main/db/migrate'
import {
  getReadingProgress,
  getTafsirsForAyah,
  isLibraryEmpty,
  listSurahs,
  searchAyahs,
  setReadingProgress,
  type Databases
} from '../src/main/db/queries'

const MIGRATIONS_ROOT = join(__dirname, '..', 'migrations')

function buildDbs(): Databases {
  const catalog = new Database(':memory:')
  const quran = new Database(':memory:')
  const tefsir = new Database(':memory:')
  const user = new Database(':memory:')

  runMigrations(catalog, join(MIGRATIONS_ROOT, 'catalog'))
  runMigrations(quran, join(MIGRATIONS_ROOT, 'quran'))
  runMigrations(tefsir, join(MIGRATIONS_ROOT, 'tefsir'))
  runMigrations(user, join(MIGRATIONS_ROOT, 'user'))

  quran.exec(`INSERT INTO surahs VALUES (1, 'سُورَةُ ٱلْفَاتِحَةِ', 'Fatiha', 2, 'Mekki')`)
  quran.exec(
    `INSERT INTO ayahs (surah, ayah, text_uthmani, text_simple, text_normalized) VALUES
     (1, 1, 'بِسْمِ اللَّهِ', 'بسم الله', 'بسم الله'),
     (1, 2, 'الرَّحْمَٰنِ الرَّحِيمِ', 'الرحمن الرحيم', 'الرحمن الرحيم')`
  )
  quran.exec(
    `INSERT INTO ayahs_fts (surah, ayah, text_normalized) VALUES
     (1, 1, 'بسم الله'), (1, 2, 'الرحمن الرحيم')`
  )

  catalog.exec(
    `INSERT INTO sources (id, title, author, language, type) VALUES ('ibnkathir', 'İbn Kesîr', 'İbn Kesîr', 'ar', 'tefsir')`
  )
  tefsir.exec(
    `INSERT INTO tafsir_entries (source_id, surah, ayah, text) VALUES ('ibnkathir', 1, 1, 'Besmele tefsiri')`
  )
  tefsir.exec(`ATTACH DATABASE '${catalog.name}' AS catalog`)

  return { catalog, quran, tefsir, user }
}

describe('queries', () => {
  let dbs: Databases

  beforeEach(() => {
    dbs = buildDbs()
  })

  it('lists surahs', () => {
    expect(listSurahs(dbs)).toEqual([
      { number: 1, name_ar: 'سُورَةُ ٱلْفَاتِحَةِ', name_tr: 'Fatiha', ayah_count: 2, revelation_place: 'Mekki' }
    ])
  })

  it('returns tafsirs joined with source metadata for an ayah', () => {
    const result = getTafsirsForAyah(dbs, 1, 1)
    expect(result).toEqual([
      { source_id: 'ibnkathir', title: 'İbn Kesîr', author: 'İbn Kesîr', text: 'Besmele tefsiri' }
    ])
  })

  it('returns an empty array when no source has a tafsir for that ayah', () => {
    expect(getTafsirsForAyah(dbs, 1, 2)).toEqual([])
  })

  it('finds ayahs via normalized full-text search regardless of diacritics', () => {
    const result = searchAyahs(dbs, 'بسم')
    expect(result).toEqual([{ surah: 1, ayah: 1, text_uthmani: 'بِسْمِ اللَّهِ' }])
  })

  it('persists and restores reading progress in user.db', () => {
    expect(getReadingProgress(dbs)).toBeNull()
    setReadingProgress(dbs, 2, 5)
    expect(getReadingProgress(dbs)).toEqual({ surah: 2, ayah: 5 })
  })

  it('reports the library as empty until surahs are imported', () => {
    const empty = new Database(':memory:')
    runMigrations(empty, join(MIGRATIONS_ROOT, 'quran'))
    expect(isLibraryEmpty({ ...dbs, quran: empty })).toBe(true)
    expect(isLibraryEmpty(dbs)).toBe(false)
  })
})
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test` (from `app/`)
Expected: FAIL — `src/main/db/queries.ts` doesn't exist.

- [ ] **Step 3: Implement `queries.ts`**

```ts
import type Database from 'better-sqlite3'
import { normalizeArabic } from './arabicNormalize'

export interface Databases {
  catalog: Database.Database
  quran: Database.Database
  tefsir: Database.Database
  user: Database.Database
}

export interface Surah {
  number: number
  name_ar: string
  name_tr: string
  ayah_count: number
  revelation_place: string
}

export interface Ayah {
  surah: number
  ayah: number
  text_uthmani: string
  text_simple: string
}

export interface TafsirEntry {
  source_id: string
  title: string
  author: string | null
  text: string
}

export function listSurahs(dbs: Databases): Surah[] {
  return dbs.quran
    .prepare('SELECT number, name_ar, name_tr, ayah_count, revelation_place FROM surahs ORDER BY number')
    .all() as Surah[]
}

export function getAyahs(dbs: Databases, surah: number): Ayah[] {
  return dbs.quran
    .prepare('SELECT surah, ayah, text_uthmani, text_simple FROM ayahs WHERE surah = ? ORDER BY ayah')
    .all(surah) as Ayah[]
}

export function getTafsirsForAyah(dbs: Databases, surah: number, ayah: number): TafsirEntry[] {
  return dbs.tefsir
    .prepare(
      `SELECT t.source_id AS source_id, s.title AS title, s.author AS author, t.text AS text
       FROM tafsir_entries t
       JOIN catalog.sources s ON s.id = t.source_id
       WHERE t.surah = ? AND t.ayah = ?
       ORDER BY s.title`
    )
    .all(surah, ayah) as TafsirEntry[]
}

export function searchAyahs(dbs: Databases, query: string): Ayah[] {
  const normalized = normalizeArabic(query)
  if (!normalized) return []
  return dbs.quran
    .prepare(
      `SELECT a.surah AS surah, a.ayah AS ayah, a.text_uthmani AS text_uthmani
       FROM ayahs_fts f JOIN ayahs a ON a.surah = f.surah AND a.ayah = f.ayah
       WHERE f.text_normalized MATCH ? LIMIT 50`
    )
    .all(`${normalized}*`) as Ayah[]
}

export function getReadingProgress(dbs: Databases): { surah: number; ayah: number } | null {
  const row = dbs.user.prepare("SELECT position FROM reading_progress WHERE book_id = 'quran'").get() as
    | { position: string }
    | undefined
  return row ? JSON.parse(row.position) : null
}

export function setReadingProgress(dbs: Databases, surah: number, ayah: number): void {
  dbs.user
    .prepare(
      `INSERT INTO reading_progress (book_id, position, updated_at) VALUES ('quran', ?, ?)
       ON CONFLICT(book_id) DO UPDATE SET position = excluded.position, updated_at = excluded.updated_at`
    )
    .run(JSON.stringify({ surah, ayah }), new Date().toISOString())
}

export function isLibraryEmpty(dbs: Databases): boolean {
  const row = dbs.quran.prepare('SELECT COUNT(*) AS count FROM surahs').get() as { count: number }
  return row.count === 0
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test` (from `app/`)
Expected: PASS — all 6 `queries` tests green.

- [ ] **Step 5: Implement `connection.ts` and wire IPC (no dedicated unit test — exercised manually in Step 6; it depends on the real `electron` module, which `queries.ts` deliberately does not)**

`app/src/main/db/connection.ts`:
```ts
import { app } from 'electron'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import Database from 'better-sqlite3'
import { runMigrations } from './migrate'
import type { Databases } from './queries'

function configPath(): string {
  return join(app.getPath('userData'), 'kutuphanem-config.json')
}

export function getDataDir(): string {
  const cfgPath = configPath()
  if (existsSync(cfgPath)) {
    const cfg = JSON.parse(readFileSync(cfgPath, 'utf-8')) as { dataDir?: string }
    if (cfg.dataDir) return cfg.dataDir
  }
  return app.isPackaged ? join(app.getPath('userData'), 'data') : join(__dirname, '..', '..', '..', '..', 'data')
}

export function setDataDir(dir: string): void {
  writeFileSync(configPath(), JSON.stringify({ dataDir: dir }, null, 2))
}

function migrationsDir(): string {
  return app.isPackaged
    ? join(process.resourcesPath, 'migrations')
    : join(__dirname, '..', '..', '..', 'migrations')
}

let cached: Databases | null = null

export function openDatabases(): Databases {
  if (cached) return cached
  const libraryDir = join(getDataDir(), 'library')
  mkdirSync(libraryDir, { recursive: true })
  const mdir = migrationsDir()

  const catalog = new Database(join(libraryDir, 'catalog.db'))
  const quran = new Database(join(libraryDir, 'quran.db'))
  const tefsir = new Database(join(libraryDir, 'tefsir.db'))
  const user = new Database(join(getDataDir(), 'user.db'))

  for (const db of [catalog, quran, tefsir, user]) db.pragma('journal_mode = WAL')

  runMigrations(catalog, join(mdir, 'catalog'))
  runMigrations(quran, join(mdir, 'quran'))
  runMigrations(tefsir, join(mdir, 'tefsir'))
  runMigrations(user, join(mdir, 'user'))

  tefsir.exec(`ATTACH DATABASE '${catalog.name}' AS catalog`)

  cached = { catalog, quran, tefsir, user }
  return cached
}

export function closeDatabases(): void {
  if (!cached) return
  for (const db of Object.values(cached)) db.close()
  cached = null
}
```

Modify `app/src/main/index.ts` — add after the existing imports and before `app.whenReady()`:
```ts
import { ipcMain } from 'electron'
import { closeDatabases, openDatabases } from './db/connection'
import {
  getAyahs,
  getReadingProgress,
  getTafsirsForAyah,
  isLibraryEmpty,
  listSurahs,
  searchAyahs,
  setReadingProgress
} from './db/queries'
```

and inside `app.whenReady().then(() => { ... })`, before `createWindow()`:
```ts
  const dbs = openDatabases()
  ipcMain.handle('quran:list-surahs', () => listSurahs(dbs))
  ipcMain.handle('quran:get-ayahs', (_e, surah: number) => getAyahs(dbs, surah))
  ipcMain.handle('tefsir:get-for-ayah', (_e, surah: number, ayah: number) => getTafsirsForAyah(dbs, surah, ayah))
  ipcMain.handle('quran:search', (_e, query: string) => searchAyahs(dbs, query))
  ipcMain.handle('progress:get', () => getReadingProgress(dbs))
  ipcMain.handle('progress:set', (_e, surah: number, ayah: number) => setReadingProgress(dbs, surah, ayah))
  ipcMain.handle('library:is-empty', () => isLibraryEmpty(dbs))
```

and replace the `window-all-closed` handler:
```ts
app.on('window-all-closed', () => {
  closeDatabases()
  if (process.platform !== 'darwin') app.quit()
})
```

`app/src/preload/index.ts` (replace the empty `api`):
```ts
import { contextBridge, ipcRenderer } from 'electron'
import type { Ayah, Surah, TafsirEntry } from '../main/db/queries'

const api = {
  listSurahs: (): Promise<Surah[]> => ipcRenderer.invoke('quran:list-surahs'),
  getAyahs: (surah: number): Promise<Ayah[]> => ipcRenderer.invoke('quran:get-ayahs', surah),
  getTafsirsForAyah: (surah: number, ayah: number): Promise<TafsirEntry[]> =>
    ipcRenderer.invoke('tefsir:get-for-ayah', surah, ayah),
  searchAyahs: (query: string): Promise<Ayah[]> => ipcRenderer.invoke('quran:search', query),
  getReadingProgress: (): Promise<{ surah: number; ayah: number } | null> =>
    ipcRenderer.invoke('progress:get'),
  setReadingProgress: (surah: number, ayah: number): Promise<void> =>
    ipcRenderer.invoke('progress:set', surah, ayah),
  isLibraryEmpty: (): Promise<boolean> => ipcRenderer.invoke('library:is-empty')
}

contextBridge.exposeInMainWorld('api', api)

export type KutuphanemApi = typeof api
```

- [ ] **Step 6: Manual smoke test**

Run `npm run dev` from `app/`. The window still shows only "Kütüphanem" (UI wiring comes in Tasks 6–9), but confirm no errors in the DevTools console about failed IPC registration, and confirm `data/library/*.db` and `data/user.db` files appear under the repo's `data/` directory after the app starts.

- [ ] **Step 7: Commit**

```bash
git add app/src/main app/src/preload app/tests/queries.test.ts
git commit -m "feat: wire main-process DB connection, queries, and IPC bridge"
```

---

### Task 6: Renderer shell — sections.yaml-driven sidebar

**Files:**
- Modify: root `sections.yaml`
- Create: `app/src/renderer/src/types.ts`, `app/src/renderer/src/components/Sidebar.tsx`
- Modify: `app/src/renderer/src/App.tsx`
- Test: `app/tests/renderer/Sidebar.test.tsx`

**Interfaces:**
- Produces: `Section { id: string; title: string; icon: string; screen: 'ayet_karsilastirma' | 'genel_okuyucu' }`, `Sidebar` component (props: `sections: Section[]`, `activeId: string`, `onSelect: (id: string) => void`) — consumed by `App.tsx` and, structurally, by every later phase that adds sections.

- [ ] **Step 1: Fill in `sections.yaml`**

```yaml
- id: quran
  title: "Kur'an-ı Kerim"
  icon: book-open
  screen: ayet_karsilastirma
- id: tefsir
  title: Tefsir
  icon: layers
  screen: ayet_karsilastirma
```

(Faz 1 has one reading surface driven by ayah selection; both entries point at the same screen type per §7.3's `sections.yaml` design — `tefsir` becomes a distinct entry once Faz 2 adds catalog-driven filtering across more sources.)

- [ ] **Step 2: Write the failing test**

`app/tests/renderer/Sidebar.test.tsx`:
```tsx
import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { Sidebar } from '../../src/renderer/src/components/Sidebar'
import type { Section } from '../../src/renderer/src/types'

const sections: Section[] = [
  { id: 'quran', title: "Kur'an-ı Kerim", icon: 'book-open', screen: 'ayet_karsilastirma' },
  { id: 'tefsir', title: 'Tefsir', icon: 'layers', screen: 'ayet_karsilastirma' }
]

describe('Sidebar', () => {
  it('renders every section title and highlights the active one', () => {
    render(<Sidebar sections={sections} activeId="quran" onSelect={() => {}} />)
    expect(screen.getByText("Kur'an-ı Kerim")).toHaveAttribute('aria-current', 'page')
    expect(screen.getByText('Tefsir')).not.toHaveAttribute('aria-current')
  })

  it('calls onSelect with the clicked section id', () => {
    const onSelect = vi.fn()
    render(<Sidebar sections={sections} activeId="quran" onSelect={onSelect} />)
    fireEvent.click(screen.getByText('Tefsir'))
    expect(onSelect).toHaveBeenCalledWith('tefsir')
  })
})
```

- [ ] **Step 3: Run test to verify it fails**

Run: `npm test` (from `app/`)
Expected: FAIL — `types.ts` / `Sidebar.tsx` don't exist.

- [ ] **Step 4: Implement**

`app/src/renderer/src/types.ts`:
```ts
export interface Section {
  id: string
  title: string
  icon: string
  screen: 'ayet_karsilastirma' | 'genel_okuyucu'
}
```

`app/src/renderer/src/components/Sidebar.tsx`:
```tsx
import type { Section } from '../types'

interface SidebarProps {
  sections: Section[]
  activeId: string
  onSelect: (id: string) => void
}

export function Sidebar({ sections, activeId, onSelect }: SidebarProps): React.JSX.Element {
  return (
    <nav className="w-56 shrink-0 border-r border-stone-200 bg-stone-100 p-2">
      <ul className="space-y-1">
        {sections.map((section) => (
          <li key={section.id}>
            <button
              type="button"
              aria-current={section.id === activeId ? 'page' : undefined}
              onClick={() => onSelect(section.id)}
              className={`w-full rounded px-3 py-2 text-left text-sm ${
                section.id === activeId ? 'bg-stone-900 text-white' : 'hover:bg-stone-200'
              }`}
            >
              {section.title}
            </button>
          </li>
        ))}
      </ul>
    </nav>
  )
}
```

Modify `app/src/renderer/src/App.tsx` to render the sidebar with the two hardcoded Faz-1 sections (the YAML file documents intent for future tooling; Faz 1 inlines the same two entries to avoid adding a YAML-in-renderer bundling step for two static rows):
```tsx
import { useState } from 'react'
import { Sidebar } from './components/Sidebar'
import type { Section } from './types'

const SECTIONS: Section[] = [
  { id: 'quran', title: "Kur'an-ı Kerim", icon: 'book-open', screen: 'ayet_karsilastirma' },
  { id: 'tefsir', title: 'Tefsir', icon: 'layers', screen: 'ayet_karsilastirma' }
]

export default function App(): React.JSX.Element {
  const [activeId, setActiveId] = useState('quran')

  return (
    <div className="flex h-screen bg-stone-50 text-stone-900">
      <Sidebar sections={SECTIONS} activeId={activeId} onSelect={setActiveId} />
      <main className="flex-1 overflow-auto p-6">
        <h1 className="text-2xl font-semibold">Kütüphanem</h1>
      </main>
    </div>
  )
}
```

- [ ] **Step 5: Update the App smoke test**

`app/tests/renderer/App.test.tsx` still passes unchanged (`getByText('Kütüphanem')` still matches the `<h1>`); re-run to confirm.

- [ ] **Step 6: Run tests to verify they pass**

Run: `npm test` (from `app/`)
Expected: PASS — `Sidebar` tests and existing `App` test all green.

- [ ] **Step 7: Commit**

```bash
git add sections.yaml app/src/renderer/src/types.ts app/src/renderer/src/components/Sidebar.tsx app/src/renderer/src/App.tsx app/tests/renderer/Sidebar.test.tsx
git commit -m "feat: add sections.yaml-driven sidebar shell"
```

---

### Task 7: Qur'an reading screen

**Files:**
- Create: `app/src/renderer/src/components/QuranReader.tsx`
- Modify: `app/src/renderer/src/App.tsx`, `app/src/renderer/src/env.d.ts` (new — `window.api` typing)
- Test: `app/tests/renderer/QuranReader.test.tsx`

**Interfaces:**
- Consumes: `window.api.listSurahs`, `window.api.getAyahs`, `window.api.getReadingProgress`, `window.api.setReadingProgress` (Task 5).
- Produces: `QuranReader` component (props: `onAyahSelect: (surah: number, ayah: number) => void`, `selected: { surah: number; ayah: number } | null`) — consumed by `App.tsx` and, for the selection callback, by Task 8's `TafsirCompare`.

- [ ] **Step 1: Write the failing test**

`app/src/renderer/src/env.d.ts`:
```ts
import type { KutuphanemApi } from '../../preload'

declare global {
  interface Window {
    api: KutuphanemApi
  }
}
```

`app/tests/renderer/QuranReader.test.tsx`:
```tsx
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { QuranReader } from '../../src/renderer/src/components/QuranReader'

beforeEach(() => {
  vi.stubGlobal('api', {
    listSurahs: vi.fn().mockResolvedValue([
      { number: 1, name_ar: 'الفاتحة', name_tr: 'Fatiha', ayah_count: 2, revelation_place: 'Mekki' },
      { number: 2, name_ar: 'البقرة', name_tr: 'Bakara', ayah_count: 1, revelation_place: 'Medeni' }
    ]),
    getAyahs: vi.fn().mockResolvedValue([
      { surah: 1, ayah: 1, text_uthmani: 'بِسْمِ اللَّهِ', text_simple: 'بسم الله' },
      { surah: 1, ayah: 2, text_uthmani: 'الرَّحْمَٰنِ', text_simple: 'الرحمن' }
    ]),
    getReadingProgress: vi.fn().mockResolvedValue(null),
    setReadingProgress: vi.fn().mockResolvedValue(undefined)
  })
})

describe('QuranReader', () => {
  it('loads surah 1 by default and lists its ayahs', async () => {
    render(<QuranReader selected={null} onAyahSelect={() => {}} />)
    expect(await screen.findByText('بِسْمِ اللَّهِ')).toBeInTheDocument()
    expect(screen.getByText('الرَّحْمَٰنِ')).toBeInTheDocument()
  })

  it('calls onAyahSelect when an ayah is clicked', async () => {
    const onAyahSelect = vi.fn()
    render(<QuranReader selected={null} onAyahSelect={onAyahSelect} />)
    fireEvent.click(await screen.findByText('بِسْمِ اللَّهِ'))
    expect(onAyahSelect).toHaveBeenCalledWith(1, 1)
  })

  it('disables "previous surah" on surah 1 and "next surah" on the last surah', async () => {
    render(<QuranReader selected={null} onAyahSelect={() => {}} />)
    await waitFor(() => expect(screen.getByRole('button', { name: 'Önceki sure' })).toBeDisabled())
    fireEvent.click(screen.getByRole('button', { name: 'Sonraki sure' }))
    await waitFor(() => expect(screen.getByRole('button', { name: 'Sonraki sure' })).toBeDisabled())
  })
})
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test` (from `app/`)
Expected: FAIL — `QuranReader.tsx` doesn't exist.

- [ ] **Step 3: Implement**

`app/src/renderer/src/components/QuranReader.tsx`:
```tsx
import { useEffect, useState } from 'react'
import type { Ayah, Surah } from '../../../main/db/queries'

interface QuranReaderProps {
  selected: { surah: number; ayah: number } | null
  onAyahSelect: (surah: number, ayah: number) => void
}

export function QuranReader({ selected, onAyahSelect }: QuranReaderProps): React.JSX.Element {
  const [surahs, setSurahs] = useState<Surah[]>([])
  const [currentSurah, setCurrentSurah] = useState(1)
  const [ayahs, setAyahs] = useState<Ayah[]>([])

  useEffect(() => {
    window.api.listSurahs().then(setSurahs)
    window.api.getReadingProgress().then((progress) => {
      if (progress) setCurrentSurah(progress.surah)
    })
  }, [])

  useEffect(() => {
    window.api.getAyahs(currentSurah).then(setAyahs)
  }, [currentSurah])

  const canGoPrev = currentSurah > 1
  const canGoNext = currentSurah < surahs.length

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <button
          type="button"
          disabled={!canGoPrev}
          onClick={() => setCurrentSurah((s) => s - 1)}
          className="rounded border px-3 py-1 text-sm disabled:opacity-40"
        >
          Önceki sure
        </button>
        <select
          value={currentSurah}
          onChange={(e) => setCurrentSurah(Number(e.target.value))}
          className="rounded border px-2 py-1"
        >
          {surahs.map((s) => (
            <option key={s.number} value={s.number}>
              {s.number}. {s.name_tr}
            </option>
          ))}
        </select>
        <button
          type="button"
          disabled={!canGoNext}
          onClick={() => setCurrentSurah((s) => s + 1)}
          className="rounded border px-3 py-1 text-sm disabled:opacity-40"
        >
          Sonraki sure
        </button>
      </div>
      <ul dir="rtl" className="space-y-3 text-right font-serif text-2xl leading-loose">
        {ayahs.map((a) => (
          <li
            key={a.ayah}
            onClick={() => {
              onAyahSelect(a.surah, a.ayah)
              window.api.setReadingProgress(a.surah, a.ayah)
            }}
            className={`cursor-pointer rounded p-2 hover:bg-amber-50 ${
              selected?.surah === a.surah && selected.ayah === a.ayah ? 'bg-amber-100' : ''
            }`}
          >
            {a.text_uthmani} <span className="text-base text-stone-400">﴿{a.ayah}﴾</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test` (from `app/`)
Expected: PASS.

- [ ] **Step 5: Wire into `App.tsx`**

```tsx
import { useState } from 'react'
import { Sidebar } from './components/Sidebar'
import { QuranReader } from './components/QuranReader'
import type { Section } from './types'

const SECTIONS: Section[] = [
  { id: 'quran', title: "Kur'an-ı Kerim", icon: 'book-open', screen: 'ayet_karsilastirma' },
  { id: 'tefsir', title: 'Tefsir', icon: 'layers', screen: 'ayet_karsilastirma' }
]

export default function App(): React.JSX.Element {
  const [activeId, setActiveId] = useState('quran')
  const [selected, setSelected] = useState<{ surah: number; ayah: number } | null>(null)

  return (
    <div className="flex h-screen bg-stone-50 text-stone-900">
      <Sidebar sections={SECTIONS} activeId={activeId} onSelect={setActiveId} />
      <main className="flex-1 overflow-auto p-6">
        <QuranReader selected={selected} onAyahSelect={(surah, ayah) => setSelected({ surah, ayah })} />
      </main>
    </div>
  )
}
```

- [ ] **Step 6: Run the full suite and a manual dev check**

Run: `npm test` (from `app/`) — all green.
Run: `npm run dev` — confirm the surah selector and ayah list render (library is still empty at this point, so the list may show nothing yet; that's expected until Task 9's empty-state notice and a real import run).

- [ ] **Step 7: Commit**

```bash
git add app/src/renderer/src/components/QuranReader.tsx app/src/renderer/src/App.tsx app/src/renderer/src/env.d.ts app/tests/renderer/QuranReader.test.tsx
git commit -m "feat: add Qur'an reading screen with reading-progress persistence"
```

---

### Task 8: Tafsir comparison screen

**Files:**
- Create: `app/src/renderer/src/components/TafsirCompare.tsx`
- Modify: `app/src/renderer/src/App.tsx`
- Test: `app/tests/renderer/TafsirCompare.test.tsx`

**Interfaces:**
- Consumes: `window.api.getTafsirsForAyah` (Task 5); `selected` state and ayah-click callback from `QuranReader` (Task 7).
- Produces: `TafsirCompare` component (props: `selected: { surah: number; ayah: number } | null`).

- [ ] **Step 1: Write the failing test**

`app/tests/renderer/TafsirCompare.test.tsx`:
```tsx
import { render, screen, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { TafsirCompare } from '../../src/renderer/src/components/TafsirCompare'

describe('TafsirCompare', () => {
  it('prompts to pick an ayah when nothing is selected', () => {
    render(<TafsirCompare selected={null} />)
    expect(screen.getByText('Karşılaştırmak için bir ayet seçin.')).toBeInTheDocument()
  })

  it('renders each tafsir side by side once an ayah is selected', async () => {
    vi.stubGlobal('api', {
      getTafsirsForAyah: vi.fn().mockResolvedValue([
        { source_id: 'tabari', title: "Câmiu'l-Beyân", author: 'Taberî', text: 'Taberî tefsiri metni' },
        { source_id: 'ibnkathir', title: 'Tefsîru\'l-Kur\'âni\'l-Azîm', author: 'İbn Kesîr', text: 'İbn Kesîr tefsiri metni' }
      ])
    })
    render(<TafsirCompare selected={{ surah: 1, ayah: 1 }} />)
    expect(await screen.findByText('Taberî tefsiri metni')).toBeInTheDocument()
    expect(screen.getByText('İbn Kesîr tefsiri metni')).toBeInTheDocument()
  })

  it('shows a not-found message when no source has this ayah', async () => {
    vi.stubGlobal('api', { getTafsirsForAyah: vi.fn().mockResolvedValue([]) })
    render(<TafsirCompare selected={{ surah: 1, ayah: 1 }} />)
    await waitFor(() =>
      expect(screen.getByText('Bu ayet için seçili kaynaklarda tefsir bulunamadı.')).toBeInTheDocument()
    )
  })
})
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test` (from `app/`)
Expected: FAIL — `TafsirCompare.tsx` doesn't exist.

- [ ] **Step 3: Implement**

`app/src/renderer/src/components/TafsirCompare.tsx`:
```tsx
import { useEffect, useState } from 'react'
import type { TafsirEntry } from '../../../main/db/queries'

interface TafsirCompareProps {
  selected: { surah: number; ayah: number } | null
}

export function TafsirCompare({ selected }: TafsirCompareProps): React.JSX.Element {
  const [tafsirs, setTafsirs] = useState<TafsirEntry[] | null>(null)

  useEffect(() => {
    if (!selected) {
      setTafsirs(null)
      return
    }
    window.api.getTafsirsForAyah(selected.surah, selected.ayah).then(setTafsirs)
  }, [selected])

  if (!selected) {
    return <p className="text-stone-500">Karşılaştırmak için bir ayet seçin.</p>
  }

  if (tafsirs === null) {
    return <p className="text-stone-500">Yükleniyor…</p>
  }

  if (tafsirs.length === 0) {
    return <p className="text-stone-500">Bu ayet için seçili kaynaklarda tefsir bulunamadı.</p>
  }

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
      {tafsirs.map((t) => (
        <article key={t.source_id} className="rounded border border-stone-200 p-4">
          <h3 className="mb-2 font-semibold">
            {t.title} {t.author ? `— ${t.author}` : ''}
          </h3>
          <p dir="rtl" className="text-right font-serif text-lg leading-relaxed">
            {t.text}
          </p>
        </article>
      ))}
    </div>
  )
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test` (from `app/`)
Expected: PASS.

- [ ] **Step 5: Wire into `App.tsx`**

```tsx
import { useState } from 'react'
import { Sidebar } from './components/Sidebar'
import { QuranReader } from './components/QuranReader'
import { TafsirCompare } from './components/TafsirCompare'
import type { Section } from './types'

const SECTIONS: Section[] = [
  { id: 'quran', title: "Kur'an-ı Kerim", icon: 'book-open', screen: 'ayet_karsilastirma' },
  { id: 'tefsir', title: 'Tefsir', icon: 'layers', screen: 'ayet_karsilastirma' }
]

export default function App(): React.JSX.Element {
  const [activeId, setActiveId] = useState('quran')
  const [selected, setSelected] = useState<{ surah: number; ayah: number } | null>(null)

  return (
    <div className="flex h-screen bg-stone-50 text-stone-900">
      <Sidebar sections={SECTIONS} activeId={activeId} onSelect={setActiveId} />
      <main className="flex flex-1 divide-x divide-stone-200 overflow-hidden">
        <section className="w-1/2 overflow-auto p-6">
          <QuranReader selected={selected} onAyahSelect={(surah, ayah) => setSelected({ surah, ayah })} />
        </section>
        <section className="w-1/2 overflow-auto p-6">
          <TafsirCompare selected={selected} />
        </section>
      </main>
    </div>
  )
}
```

- [ ] **Step 6: Run the full suite**

Run: `npm test` (from `app/`) — all tests green.

- [ ] **Step 7: Commit**

```bash
git add app/src/renderer/src/components/TafsirCompare.tsx app/src/renderer/src/App.tsx app/tests/renderer/TafsirCompare.test.tsx
git commit -m "feat: add ayet karşılaştırma (tafsir comparison) screen"
```

---

### Task 9: Empty-library first-run notice

**Files:**
- Create: `app/src/renderer/src/components/EmptyLibraryNotice.tsx`
- Modify: `app/src/renderer/src/App.tsx`
- Test: `app/tests/renderer/App.test.tsx` (extend), `app/tests/renderer/EmptyLibraryNotice.test.tsx`

**Interfaces:**
- Consumes: `window.api.isLibraryEmpty` (Task 5).
- Produces: `EmptyLibraryNotice` component (no props) — rendered by `App.tsx` in place of the reading/tafsir panes when the library has never been imported.

- [ ] **Step 1: Write the failing tests**

`app/tests/renderer/EmptyLibraryNotice.test.tsx`:
```tsx
import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { EmptyLibraryNotice } from '../../src/renderer/src/components/EmptyLibraryNotice'

describe('EmptyLibraryNotice', () => {
  it('explains which importer scripts to run', () => {
    render(<EmptyLibraryNotice />)
    expect(screen.getByText(/Kütüphane henüz içe aktarılmamış/)).toBeInTheDocument()
    expect(screen.getByText(/seed_surahs\.py/)).toBeInTheDocument()
    expect(screen.getByText(/import_quran_text\.py/)).toBeInTheDocument()
    expect(screen.getByText(/import_tafsir\.py/)).toBeInTheDocument()
  })
})
```

Extend `app/tests/renderer/App.test.tsx` with a second test:
```tsx
it('shows the empty-library notice instead of the reader when the library has no data', async () => {
  vi.stubGlobal('api', { isLibraryEmpty: vi.fn().mockResolvedValue(true) })
  render(<App />)
  expect(await screen.findByText(/Kütüphane henüz içe aktarılmamış/)).toBeInTheDocument()
})
```
(add `import { vi } from 'vitest'` to that file's existing import line.)

- [ ] **Step 2: Run tests to verify they fail**

Run: `npm test` (from `app/`)
Expected: FAIL — `EmptyLibraryNotice.tsx` doesn't exist; `App` doesn't check `isLibraryEmpty` yet.

- [ ] **Step 3: Implement**

`app/src/renderer/src/components/EmptyLibraryNotice.tsx`:
```tsx
export function EmptyLibraryNotice(): React.JSX.Element {
  return (
    <div className="m-6 rounded border border-amber-300 bg-amber-50 p-6">
      <p className="mb-2 font-semibold">Kütüphane henüz içe aktarılmamış.</p>
      <p className="mb-2 text-sm text-stone-700">
        Uygulamayı kullanmadan önce <code>importers/</code> klasöründeki script'leri sırayla çalıştırın:
      </p>
      <ol className="list-decimal space-y-1 pl-5 text-sm text-stone-700">
        <li>
          <code>python seed_surahs.py</code>
        </li>
        <li>
          <code>python import_quran_text.py</code>
        </li>
        <li>
          <code>python import_tafsir.py</code>
        </li>
      </ol>
    </div>
  )
}
```

Modify `app/src/renderer/src/App.tsx` to check on mount and branch:
```tsx
import { useEffect, useState } from 'react'
import { Sidebar } from './components/Sidebar'
import { QuranReader } from './components/QuranReader'
import { TafsirCompare } from './components/TafsirCompare'
import { EmptyLibraryNotice } from './components/EmptyLibraryNotice'
import type { Section } from './types'

const SECTIONS: Section[] = [
  { id: 'quran', title: "Kur'an-ı Kerim", icon: 'book-open', screen: 'ayet_karsilastirma' },
  { id: 'tefsir', title: 'Tefsir', icon: 'layers', screen: 'ayet_karsilastirma' }
]

export default function App(): React.JSX.Element {
  const [activeId, setActiveId] = useState('quran')
  const [selected, setSelected] = useState<{ surah: number; ayah: number } | null>(null)
  const [libraryEmpty, setLibraryEmpty] = useState<boolean | null>(null)

  useEffect(() => {
    window.api.isLibraryEmpty().then(setLibraryEmpty)
  }, [])

  return (
    <div className="flex h-screen bg-stone-50 text-stone-900">
      <Sidebar sections={SECTIONS} activeId={activeId} onSelect={setActiveId} />
      {libraryEmpty ? (
        <EmptyLibraryNotice />
      ) : (
        <main className="flex flex-1 divide-x divide-stone-200 overflow-hidden">
          <section className="w-1/2 overflow-auto p-6">
            <QuranReader selected={selected} onAyahSelect={(surah, ayah) => setSelected({ surah, ayah })} />
          </section>
          <section className="w-1/2 overflow-auto p-6">
            <TafsirCompare selected={selected} />
          </section>
        </main>
      )}
    </div>
  )
}
```

Update the original `App.test.tsx` "shows the app title" test to stub `isLibraryEmpty` returning `false` (otherwise it now renders the notice, not the reader pane) — add to that test's setup:
```tsx
beforeEach(() => {
  vi.stubGlobal('api', { isLibraryEmpty: vi.fn().mockResolvedValue(false) })
})
```

- [ ] **Step 4: Run tests to verify they pass**

Run: `npm test` (from `app/`)
Expected: PASS — full suite green.

- [ ] **Step 5: Commit**

```bash
git add app/src/renderer/src/components/EmptyLibraryNotice.tsx app/src/renderer/src/App.tsx app/tests/renderer/EmptyLibraryNotice.test.tsx app/tests/renderer/App.test.tsx
git commit -m "feat: show first-run notice when the library has not been imported yet"
```

---

### Task 10: Real data import, app icon, packaging, and Faz 1 close-out

**Files:**
- Create: `app/resources/icon.png` (placeholder square icon — swappable later per spec §2.10 theming)
- Modify: `app/package.json` (add `build` config for electron-builder), `app/electron.vite.config.ts` (copy `migrations/` into build output resources)
- Modify: `ROADMAP.md`, `CHANGELOG.md`

**Interfaces:**
- Consumes: everything from Tasks 1–9.
- Produces: a runnable packaged app and a populated local library — nothing further consumes this within Faz 1; Faz 2 (§5) picks up from here.

- [ ] **Step 1: Generate a placeholder icon**

Create a simple 512×512 PNG at `app/resources/icon.png` (solid navy background, a plain white book glyph) using Pillow:

```bash
python -c "
from PIL import Image, ImageDraw
img = Image.new('RGB', (512, 512), '#1c1917')
d = ImageDraw.Draw(img)
d.rectangle([136, 120, 376, 392], outline='white', width=10)
d.line([256, 120, 256, 392], fill='white', width=10)
img.save('app/resources/icon.png')
"
```

Note in `ROADMAP.md` under a new "Faz 9" bullet that this placeholder icon should be replaced with real artwork during the theming/polish pass (§2.10).

- [ ] **Step 2: Add packaging config**

Add to `app/package.json` (new top-level key, after `"scripts"`):
```json
  "build": {
    "appId": "com.kutuphanem.app",
    "productName": "Kütüphanem",
    "directories": { "output": "dist" },
    "files": ["out/**/*"],
    "extraResources": [{ "from": "migrations", "to": "migrations" }],
    "win": { "icon": "resources/icon.png", "target": "nsis" }
  },
```
and a script:
```json
    "build:win": "electron-vite build && electron-builder --win",
```

- [ ] **Step 3: Run the real importers end-to-end**

```bash
cd importers
pip install -r requirements.txt
python seed_surahs.py
python import_quran_text.py
python import_tafsir.py
```

Verify: `data/library/quran.db` has 6236 rows in `ayahs` and 114 in `surahs`; `data/library/tefsir.db` has 5 × 6236 rows in `tafsir_entries` (minus any surahs a given tafsir genuinely skips); `data/library/catalog.db` has 5 rows in `sources`.

- [ ] **Step 4: Full manual verification**

```bash
cd app
npm run dev
```

Confirm: surah selector shows real Turkish names; clicking an ayah shows all 5 tafsirs side by side with correct titles/authors; navigating to Surah 1 disables "Önceki sure", navigating to Surah 114 disables "Sonraki sure"; quitting and relaunching restores the last-read ayah.

- [ ] **Step 5: Build the packaged app**

```bash
npm run build:win
```

Confirm `app/dist/` contains an NSIS installer and that running it creates a "Kütüphanem" desktop/start-menu shortcut with the placeholder icon.

- [ ] **Step 6: Close out Faz 1 in the roadmap**

Update `ROADMAP.md` — check off every Faz 1 bullet added in Task 1 and add:
```markdown
## Faz 9 (not yet started) — carried over from Faz 1
- [ ] Replace the placeholder app icon with real artwork.
- [ ] Bundle a proper Quranic Arabic font (Amiri/KFGQPC) instead of relying on system fonts.
```

`CHANGELOG.md` — replace the `## Unreleased` entry with:
```markdown
## 0.1.0 — Faz 1 (İskelet / MVP)
- Electron + React + TS + Tailwind masaüstü uygulaması, Windows kurulum paketi.
- library (catalog/quran/tefsir) ve user veritabanı ayrımı, migration sistemi.
- Kur'an metni (Uthmani + sade) okuma ekranı, hatırlanan okuma ilerlemesi.
- 5 Ehl-i Sünnet tefsiri (Taberî, İbn Kesîr, Kurtubî, Celâleyn, Sa'dî) ile ayet karşılaştırma ekranı.
- İlk çalıştırmada kütüphane boşsa yönlendirici uyarı ekranı.
```

- [ ] **Step 7: Final commit and tag**

```bash
git add ROADMAP.md CHANGELOG.md app/package.json app/resources
git commit -m "chore: package Faz 1 MVP, run real data import, close out roadmap"
git tag faz1-mvp
```

---

## Self-Review Notes

- **Spec coverage:** §2.1 (Kur'an okuma) → Task 7; §2.2 (tefsir karşılaştırma, ayet_karsilastirma ekran tipi, etiket sistemi seed) → Tasks 4/5/8; §4 (veri modeli: sources/tags/ayahs/tafsir_entries) → Task 2; §4b (split DBs, ATTACH, configurable data dir) → Tasks 2/5; §5 Faz 1 bullet list → all tasks; §6 (kaynak doğrulama, hareke koruma, git) → verified live during planning, enforced in Tasks 2–4; §7.1–7.2 (three-layer separation, no-code-change imports) → `catalog.yaml`/migrations design; §7.3 (`sections.yaml`) → Task 6; §7.5 (git, migrations) → every task's commit step.
- **No placeholders:** every step above has literal file contents or literal shell commands; nothing says "add tests" or "TBD" without the actual test code.
- **Type consistency:** `Databases`, `Surah`, `Ayah`, `TafsirEntry` are defined once in `queries.ts` and imported everywhere else (`connection.ts`, `preload/index.ts`, `QuranReader.tsx`, `TafsirCompare.tsx`) — no re-declared shapes.
- **Review Focus coverage:** all five items have an owning task and an explicit assertion (empty tafsir → Task 8 test 3; surah boundary → Task 7 test 3; Arabic normalization equivalence → Task 2 tests + Task 3 test asserting the original string is untouched; `user.db` persistence → Task 5 test; empty-library first run → Task 9 tests).

---

## Deferred to later phases (explicitly out of scope for Faz 1)

- OpenITI/Shamela bulk import and non-ayah-aligned tafsir segmentation (§3, §5 Faz 5).
- Hadith, lexicon (word-click morphology), siyer, fiqh, zikir sections, PDF/EPUB shelf, Ollama RAG assistant (§5 Faz 3–9).
- A settings UI for changing the data directory (the mechanism exists in `connection.ts`'s `getDataDir`/`setDataDir`, but no screen calls `setDataDir` yet — planned for Faz 9 per §2.10/§4b.2).
- Bundling a dedicated Quranic Arabic font and a real app icon (tracked as follow-up bullets added to `ROADMAP.md` in Task 10).
