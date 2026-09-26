# Product

<!-- impeccable:product-schema 1 -->

## Platform

web
<!-- Electron desktop shell (Chromium renderer); design language is web, not a native OS toolkit. -->

## Users

Primary and only user today is the person building this software, for their own use: a Turkish-speaking Muslim reading the Qur'an and studying tefsir at their desktop computer. This is personal software (§1 of KUTUPHANEM_PROJE.md: "Kişisel İslami Dijital Kütüphane"), not a public product with a signup flow or multiple accounts.

## Product Purpose

A single offline desktop application ("Kütüphanem") that replaces having to open 4-5 physical or digital tefsir books side by side when studying an ayah. Faz 1 (shipped): read the Qur'an and see 5 classical Arabic tefsirs (Taberî, İbn Kesîr, Kurtubî, Celâleyn, Sa'dî) for any ayah at once. The full vision (KUTUPHANEM_PROJE.md, unbuilt phases) extends this same "compare sources side by side instead of one at a time" idea to hadith, fiqh across all four Sunni madhhabs, siyer (by event, not linear reading), classical lexicons, and eventually a locally-run AI assistant that answers only from the library's own sources with citations.

## Positioning

Not a Qur'an app in the app-store sense (there are many of those). The distinguishing mechanism is the comparison screen: pick an ayah, see every tefsir the library has for it side by side, with no cap on how many sources the library can hold. Nothing else in this space is built around "compare everything at once" as the primary interaction, and it stays fully offline once content is imported (no ads, no account, no cloud dependency for daily use).

## Operating Context

- Runs as an installed Windows desktop app (Kütüphanem.exe), opened like any other program, no browser tab.
- Used for personal religious study sessions: reading a surah, then branching into تfsir comparison for ayahs of interest.
- Arabic text is read right-to-left; the surrounding UI (menus, buttons, messages) is Turkish, left-to-right.
- Data lives locally on the user's disk; importer scripts (run separately, with internet) populate the library, the app itself never needs network access to read it.
- The person using it also is the one debugging/maintaining it (developer-as-user), so raw honesty in error/empty states (e.g. the current "kütüphane henüz içe aktarılmamış" screen with the exact fix command) is more valuable than a friendly-but-vague message.

## Capabilities and Constraints

**Shipped (Faz 1):**
- Qur'an reading screen: full Arabic text (Uthmani script), surah-by-surah navigation, reading position remembered across launches.
- Ayet karşılaştırma (ayah comparison): select an ayah, see all imported tefsirs for it side by side.
- Sidebar with two sections (Kur'an-ı Kerim, Tefsir) — currently both point at the same reading+comparison layout; genuinely separate section behavior is future work.
- First-run / empty-library state with the exact importer commands to run.

**Not yet built** (do not imply these exist in any redesigned UI): hadith, lexicon/word-click morphology, siyer event index, fiqh comparison across madhhabs, zikir/wird tracking, personal PDF/EPUB shelf, local AI assistant, full-text search UI (the search index exists in the database but no screen calls it yet), tag/filter UI for tefsir sources, settings screen for changing the data folder, a real app icon, a bundled Qur'anic Arabic font (currently relies on whatever Arabic-capable font Windows provides).

**Hard constraints:**
- Must work fully offline at runtime (no network calls from the running app).
- The Arabic Qur'an/tefsir text itself is never programmatically altered, reformatted, or "corrected" — display it exactly as stored. Normalization only ever touches a hidden search-index copy, never what's shown.
- No Turkish translation of the Qur'an or tefsirs is ever embedded (copyright reasons, per the user's own spec) — only classical Arabic originals ship with the app.
- Tech stack is fixed: Electron + React + TypeScript + Tailwind CSS 4 (chosen specifically to avoid installing a Rust/MSVC toolchain), better-sqlite3 for storage. A redesign works within this stack, not a framework swap.

## Brand Commitments

- App name: "Kütüphanem" ("My Library") — this is fixed, appears in the window title bar and would appear on a future real icon.
- No existing logo, color palette, or type system has been chosen yet — Faz 1 shipped with default Tailwind neutral/amber colors and system fonts purely as engineering placeholders, not a considered brand decision. Nothing here binds a redesign.

## Evidence on Hand

- Full product vision and all copy conventions: `KUTUPHANEM_PROJE.md` (repo root) — written by the user themselves, in Turkish; treat its section 1-2 language and tone as the voice reference.
- Real imported content to design against: 114 surahs / 6236 ayahs of Qur'anic Arabic (Uthmani script) and 5 full classical tefsirs, already in `data/library/*.db` — design and copy work should assume real Arabic text of very variable length (a tefsir entry can run from one sentence to 100,000+ characters) is what actually renders, not lorem ipsum.
- No customer testimonials, press, or case studies exist or should be invented — there is no customer, there is one user.

## Product Principles

1. **Comparison is the product.** Every screen that shows a source (tefsir now; hadith, fiqh madhhabs, siyer accounts later) should make "look at several side by side" as easy as "look at one."
2. **Never touch the Arabic.** Original text is sacred data, not content to be optimized, truncated, or auto-corrected for display; length and script are constraints to design for, not problems to solve.
3. **Offline-first, no performance excuses.** Every interaction must feel instant against a local SQLite file — there is no network latency to hide behind.
4. **Honesty over friendliness in system states.** Empty/error states should tell this technical, single user exactly what happened and what command fixes it, not soften it into vague reassurance.
5. **Grow without redesigning.** New content types (hadith, fiqh, siyer, zikir) will keep arriving for years; visual/component patterns established now should generalize to "a source" and "a comparison of sources," not be Qur'an/tefsir-specific one-offs.

## Accessibility & Inclusion

No accessibility standard has been formally required. The one confirmed need is legibility of Arabic script at a comfortable reading size for sustained study sessions (this is a "read for an hour" app, not a glance-and-go app).
