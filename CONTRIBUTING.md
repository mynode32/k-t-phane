# Contributing to Kütüphanem

Thank you for your interest in contributing to **Kütüphanem** — an open-source, offline-first Islamic digital library and scholarly comparison workspace for Windows (Electron), Android (Capacitor), and Web (PWA).

> **Türkçe özet:** Kütüphanem'e kod, test, veri aktarıcı (importer), arayüz veya dokümantasyon katkısında bulunabilirsiniz. Tüm PR'ların `cd app && npm run verify` (`typecheck`, `test`, `build`) kontrollerinden geçmesi ve orijinal Arapça metinleri görüntüde değiştirmemesi gerekir.

---

## Core Engineering Principles

Before submitting a pull request, please keep these project invariants in mind:

1. **Never alter original Arabic display text.** Displayed Qur'an, tafsir, and hadith texts must remain faithful to their source databases. Normalization (diacritics stripping, letter folding) is permitted **only** on hidden search indexes and query matching.
2. **Offline-first by default.** Reading, browsing, full-text search, and study tools must work instantaneously against local SQLite files with zero network dependency.
3. **Cross-platform parity.** Data-layer changes should keep Electron IPC (`app/src/main`), Android Capacitor SQLite (`app/src/renderer/src/platform/capacitorSqliteBridge.ts`), and Web API (`app/src/renderer/src/platform/webApiBridge.ts`) aligned.
4. **Source provenance & honesty.** Never fabricate hadith grades, scholarly attributions, or edition metadata. When a dataset lacks a field, represent that honestly in the UI.
5. **Verify before opening a PR.** All TypeScript checks, unit/component tests, and production builds must pass.

---

## Local Development Setup

### Prerequisites
- **Node.js** 20+ (22+ recommended) and **npm**
- **Python** 3.10+ (only needed if working on `importers/`)

### Run the App Locally

```bash
git clone https://github.com/mynode32/k-t-phane.git
cd k-t-phane/app
npm install
npm run dev
```

### Verification Commands

Run the full verification suite before pushing:

```bash
cd app
npm run typecheck   # Node + Web TypeScript checks
npm test            # Vitest unit & React component test suite
npm run build       # Electron Vite production build
```

Or run all three together:

```bash
cd app && npm run verify
```

To build the Web/PWA bundle:

```bash
cd app && npm run build:web
```

---

## Ways to Contribute

- **Bug Fixes:** Reproduce the issue, add a regression test in `app/tests/`, and fix the root cause.
- **Data Importers (`importers/`):** Improve source parsing, add open-licensed classical texts, or enhance FTS5 indexing integrity.
- **UI & Accessibility:** Refine Arabic/Turkish typography, RTL layout edge cases, keyboard navigation, and mobile responsiveness.
- **Internationalization (i18n):** Help decouple UI copy so Kütüphanem can support English, Arabic, and additional languages alongside Turkish.
- **Documentation:** Clarify setup steps, architecture diagrams, or data provenance notes.

---

## Pull Request Process

1. Fork the repository and create a descriptive branch (`feat/...`, `fix/...`, `docs/...`, `refactor/...`).
2. Keep pull requests focused on a single concern.
3. Add or update tests under `app/tests/` for any behavioral change.
4. Ensure `cd app && npm run verify` passes with zero errors.
5. Fill out the pull request template with context, verification results, and screenshots for UI changes.

---

## Code of Conduct

All contributors and maintainers are expected to follow our [Code of Conduct](CODE_OF_CONDUCT.md).
