<div align="center">

# Kütüphanem

**Offline-first, cross-platform Islamic digital library & side-by-side scholarly comparison workspace.**

[![CI](https://github.com/mynode32/k-t-phane/actions/workflows/ci.yml/badge.svg)](https://github.com/mynode32/k-t-phane/actions/workflows/ci.yml)
[![Release](https://img.shields.io/github/v/release/mynode32/k-t-phane?color=1b4332&label=release)](https://github.com/mynode32/k-t-phane/releases/latest)
[![License: MIT](https://img.shields.io/badge/License-MIT-2d6a4f.svg)](LICENSE)
[![Platforms](https://img.shields.io/badge/Platforms-Windows%20%7C%20Android%20%7C%20Web%20PWA-1b4332)](#downloads)
[![Stack](https://img.shields.io/badge/Stack-Electron%20%E2%80%A2%20React%2019%20%E2%80%A2%20TypeScript%20%E2%80%A2%20SQLite%20FTS5-40916c)](#architecture)

*Desktop (Electron) · Mobile (Capacitor Android) · Web (PWA) · 100% Offline SQLite Reading*

[Downloads](#downloads) · [Features](#key-features) · [Architecture](#architecture) · [Quick Start](#local-development) · [Data & Licensing](#data-provenance--licensing) · [Contributing](CONTRIBUTING.md)

</div>

---

<p align="center">
  <img src="docs/premium-home-preview.png" alt="Kütüphanem Home Screen Preview" width="900" />
</p>

> **Türkçe Özet:** **Kütüphanem**, Kur'an-ı Kerim, çoklu tefsir karşılaştırması, hadis külliyatları, Hanefî fıkhı, Mecelle, Arapça-Türkçe lügat/morfoloji ve zikir kaynaklarını tek bir **çevrimdışı (offline-first)** uygulamada buluşturan açık kaynaklı bir dijital ilim kütüphanesidir. Windows masaüstü (Electron), Android (Capacitor) ve Web (PWA) platformlarında çalışır.

---

## Why Kütüphanem?

Studying a single Qur'anic ayah, hadith, or classical fiqh topic normally requires juggling 4–6 separate books, PDFs, or websites. **Kütüphanem** is built around one core principle: **side-by-side comparison over an instant, offline SQLite library**.

- **Comparison-first workflow:** Pick any ayah or topic and inspect all selected tafsirs, translations, and scholarly sources side by side with synchronized navigation.
- **Faithful original text:** Displayed Arabic Qur'an, tafsir, and hadith texts are never altered or auto-reformatted; diacritic-insensitive normalization runs strictly on separate search indexes.
- **Zero-latency offline reading:** All daily reading, full-text search (SQLite FTS5), bookmarks, highlights, and notes work completely offline without ads or mandatory cloud accounts.
- **Single codebase, three targets:** Built with Electron (Windows), Capacitor (Android with fast OTA updates), and Vite Web/PWA sharing the same React 19 + TypeScript UI layer.

---

## Key Features

### Qur'an & Tafsir Comparison
- **Complete Qur'an:** 114 surahs / 6,236 ayahs (Tanzil Uthmani & simple script), Juz / Page / Hizb-quarter navigation, Hatim progress tracker, Asbab al-Nuzul cards, audio recitation bar, and persistent reading position.
- **38 Classical & Turkish Tafsirs:** Compare multiple Arabic and Turkish tafsirs side by side or stacked, with source provenance metadata, edition-marker toggle, paginated long-entry reader, and multi-translation (meâl) drawer.
- **Word-by-Word Morphology:** Click any Qur'anic word to inspect its root, morphological breakdown (130,030 segments from the Quranic Arabic Corpus), and Turkish meaning.

### Hadith & Classical Sciences
- **8 Major Hadith Collections:** Kutub al-Sitta, Muwatta Malik, and Musnad Ahmad (62,900+ hadiths) with Arabic & Turkish full-text search, HadeethEnc & Arabic sharh integration, narrator navigation, Nawawi's 40 Hadith, and Riyad al-Salihin.
- **Fiqh, Mecelle & Classical Books:** Structured reader for Hanafi fiqh references, the 100 Maxims of Mecelle, Siyer & Şemâil, and classical ethical/theological texts with table of contents, pagination, and cross-references.
- **Sunnet & Zikir:** Daily wird collections (Delâilü'l-Hayrât, Hısnü'l-Müslim), persistent daily counters, monthly calendar tracking, and distraction-free focus mode.

### Lexicon, Global Search & Local-First AI
- **Arabic–Turkish Lexicon & Root Search:** Combines Quranic Arabic Corpus morphology, Raghib al-Isfahani's *al-Mufradat*, Tevakku dictionary (173K+ entries), and Turkish Wiktionary seed with an on-screen Arabic keyboard.
- **Unified Global Search:** Instant debounced FTS5 search across Qur'an, tafsir, hadith, books, and dictionary entries with Arabic diacritic-folding and Turkish character normalization.
- **Optional AI Study Assistant:** Local **Ollama** by default (or optional user-configured OpenAI-compatible endpoint) with streaming responses grounded in your currently selected tafsir/library context.
- **Reading Comfort & Study Desk:** 5 calibrated themes (*Light, Dark, Sepia, Parchment, Sage*), unified Arabic/Turkish typography zoom, distraction-free reading mode, personal notes, highlights, bookmarks, and Markdown export.

---

## Architecture

```mermaid
flowchart TB
    UI["React 19 + TypeScript + Tailwind CSS 4 UI\n(app/src/renderer)"]

    UI --> Bridge{"Platform Storage Bridge"}
    Bridge -->|Windows Desktop| IPC["Electron Main + Preload IPC\n(better-sqlite3)"]
    Bridge -->|Android Mobile| Cap["Capacitor SQLite Bridge\n+ In-App OTA Updater"]
    Bridge -->|Web / PWA| Web["HTTP API Server\n(app/src/server)"]

    IPC --> DB[("Offline SQLite FTS5 Databases\ncatalog / quran / tefsir / hadis / lugat / user.db")]
    Cap --> DB
    Web --> DB

    Importers["Python Data Importers & Audits\n(importers/*.py + catalog.yaml)"] --> DB
    UI -. Optional .-> AI["Local Ollama / OpenAI-Compatible LLM"]
```

### Repository Structure

```text
.
├── app/                    # Cross-platform application (Electron + React 19 + Capacitor + Server)
│   ├── src/main/           # Electron main process, SQLite queries, migrations, data-pack downloader
│   ├── src/preload/        # Context-isolated IPC bridge
│   ├── src/renderer/       # React UI screens, components, hooks, platform bridges
│   ├── src/server/         # Standalone Node HTTP server for Web/PWA deployments
│   ├── migrations/         # Versioned SQLite schema migrations
│   └── tests/              # 40+ Vitest unit, DB query, and React component test suites
├── importers/              # Python ETL scripts for classical texts, FTS5 indexing & integrity audits
├── scripts/                # Web/OTA builders, GitHub Release publishers, local sync helpers
├── docs/                   # Inventory reports, performance benchmarks, visual previews
├── catalog.yaml            # Declarative catalog of library works & provenance metadata
├── sections.yaml           # Declarative sidebar & navigation schema
├── CHANGELOG.md            # Detailed version history
└── ROADMAP.md              # Long-term engineering & scholarly roadmap
```

---

## Downloads

Pre-built installers and packages are published automatically on [**GitHub Releases**](https://github.com/mynode32/k-t-phane/releases/latest):

| Platform | Artifact | Notes |
| --- | --- | --- |
| **Windows (x64)** | `kutuphanem-setup-<version>.exe` | One-click NSIS installer with automatic `electron-updater` updates |
| **Android** | `Kutuphanem-Android.apk` | Offline Capacitor build with fast in-app OTA web bundle updates |
| **Data Packs** | Resumable SHA-256 verified downloads | Built-in downloader with HTTP Range resume & integrity checks |

---

## Local Development

### Prerequisites
- **Node.js** 20+ (22+ recommended) and **npm**
- **Python** 3.10+ (optional, for running dataset scripts in `importers/`)

### Setup & Run

```bash
git clone https://github.com/mynode32/k-t-phane.git
cd k-t-phane/app
npm install
npm run dev
```

### Verification & Builds

```bash
cd app

# TypeScript typechecking (Node + Web)
npm run typecheck

# Run full Vitest suite (queries, migrations, bridges, React components)
npm test

# Production Electron build
npm run build

# Run typecheck + test + build together
npm run verify

# Build Web / PWA bundle
npm run build:web

# Build Windows NSIS installer
npm run build:win
```

---

## Data Provenance & Licensing

- **Source Code:** Licensed under the **[MIT License](LICENSE)**.
- **Third-Party Scholarly Datasets:** Kütüphanem ships **code and schema** in this repository. External open datasets imported via `importers/` retain their original upstream licenses and attributions, including:
  - **Tanzil Project** (Qur'an Uthmani text & metadata) — `CC BY 3.0`
  - **Quranic Arabic Corpus** (morphological segmentation & lemmas) — open academic license
  - **OpenITI** (classical Arabic texts & tafsirs) — upstream OpenITI licensing
  - **fawazahmed0/hadith-api** & **HadeethEnc** (hadith collections & concise commentaries)
  - **Turkish Wiktionary (via kaikki.org)** — `CC BY-SA 4.0`
  - **Açık Kuran** (word-by-word Turkish meanings) — `CC BY-NC-SA 4.0`

Where a third-party translation or commentary carries separate redistribution terms, it is tracked explicitly in `catalog.yaml` and surfaced in the in-app source provenance panel.

---

## Contributing, Security & Community

Contributions of all kinds — bug fixes, tests, UI/RTL improvements, internationalization (i18n), and open-licensed data importers — are welcome!

- Read [**CONTRIBUTING.md**](CONTRIBUTING.md) for development guidelines and core invariants.
- Review [**ROADMAP.md**](ROADMAP.md) and open [**Issues**](https://github.com/mynode32/k-t-phane/issues) for good places to start.
- Report security issues privately via [**SECURITY.md**](SECURITY.md).
- Join feature discussions in [**GitHub Discussions**](https://github.com/mynode32/k-t-phane/discussions).
