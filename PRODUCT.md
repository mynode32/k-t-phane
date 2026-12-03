# Product

<!-- impeccable:product-schema 1 -->

## Platform

web
<!-- Electron desktop shell (Chromium renderer); design language is web, not a native OS toolkit. -->

## Users

Primary and only user today is the person building this software, for their own use: a Turkish-speaking Muslim reading the Qur'an and studying tefsir at their desktop computer. This is personal software (§1 of KUTUPHANEM_PROJE.md: "Kişisel İslami Dijital Kütüphane"), not a public product with a signup flow or multiple accounts.

## Product Purpose

A single offline desktop application ("Kütüphanem") that replaces having to open 4-5 physical or digital sources side by side when studying an ayah or a topic. It now spans the whole of "İslami ilimler" through the same idea: pick an ayah or a topic, see every imported source for it side by side, with no cap on how many sources the library can hold. The library currently carries the Qur'an (Uthmani + simple text), 4 Turkish meâls, 38 tefsirs (21 Arabic + 17 Turkish), 8 hadith collections, siyer/şemâil and fiqh/akaid/ahlâk classical texts, zikir/evrâd, and word-level morphology + lexicon — plus a locally-run AI assistant that answers from the library's own sources.

## Positioning

Not a Qur'an app in the app-store sense (there are many of those). The distinguishing mechanism is the comparison screen: pick an ayah (or a fiqh topic, or a hadith) and see every tefsir/source the library has for it side by side, with no cap on how many sources the library can hold. Nothing else in this space is built around "compare everything at once" as the primary interaction, and it stays fully offline once content is imported (no ads, no account, no cloud dependency for daily use; the AI assistant is optional and local-first).

## Operating Context

- Runs as an installed Windows desktop app (Kütüphanem.exe), opened like any other program, no browser tab.
- Used for personal religious study sessions: reading a surah or a hadith, then branching into tefsir comparison, fiqh comparison, or the AI assistant.
- Arabic text is read right-to-left; the surrounding UI (menus, buttons, messages) is Turkish, left-to-right.
- Data lives locally on the user's disk (`data/library/*.db` + `user.db`); importer scripts (run separately, with internet) populate the library, the app itself never needs network access to read it. The AI assistant talks to a local Ollama server (or an optional user-configured cloud endpoint).
- The person using this is also the one debugging/maintaining it (developer-as-user), so raw honesty in error/empty states (e.g. the "kütüphane henüz içe aktarılmamış" screen with the exact fix command) is more valuable than a friendly-but-vague message.

## Capabilities and Constraints

**Shipped (as of 0.1.12):**
- **Kur'an-ı Kerim:** 114 sûre / 6.236 âyet (Tanzil Uthmani + simple text), cüz/sayfa/hizb-quarter navigation, reading position remembered, word-click → root + morphology + Turkish meaning, kök arama, esbâb-ı nüzûl, audio recitation bar.
- **Tefsir:** 38 sources; user-selected source set (persisted), side-by-side / stacked comparison, per-source reading with in-text search and pagination, meal comparison drawer, copy citation, source provenance panes, optional AI translate/summarize.
- **Hadis:** 8 collections (Kütüb-i Sitte + Muvattâ + Müsned-i Ahmed), 62.939 hadiths, Arabic + Turkish translation (36.390 translated), Arabic tafsîl and HadeethEnc short commentary, grades when the source provides them, cross-references, memorization tracking, daily hadith, Nawawi 40, Riyâzü's-Sâlihîn, narrator index, ayah↔hadith links.
- **Siyer & Şemâil, Fıkıh Usûlü & Mecelle, Ahlâk & Klasik Eserler:** general book reader (table of contents, page-by-page reading, position memory, notes/bookmarks/highlights) over the imported Arabic and Turkish classical texts.
- **Mukayeseli Fıkıh:** topic comparison screen across the madhhab texts (currently Hanefî-focused per user request).
- **Lügat:** Qur'anic Arabic Corpus morphology (130.030 segments), Açık Kuran Turkish word meanings, Râgıb el-İsfahânî Müfredât, free dictionary search (Arabic + Turkish), Arabic on-screen keyboard, çift yönlü arama.
- **Zikir ve Evrâd:** Delâilü'l-Hayrât daily hizb + Hısnü'l-Müslim, "okudum" tracking, monthly calendar, tesbih counter.
- **Çalışma Masası & Notlar:** notes, bookmarks, highlights, hatim tracker, recently-read, Markdown export, print.
- **Genel Arama:** one box across Kur'an, tefsir, hadith and book sections, grouped by type with "Git" navigation.
- **Kişisel Kitaplık:** add/remove PDF/EPUB files with a shelf label (opened in the OS viewer).
- **Yapay Zekâ Asistanı:** local Ollama (default) or user-configured OpenAI-compatible cloud endpoint; streaming answers; source-cited answers via keyword/topic library search; persistent chat history.
- **Okuma deneyimi:** 5 themes (Açık / Koyu / Sepya / Parşömen / Adaçayı), Arabic zoom + Turkish text zoom, reading mode + distraction-free mode, bundled Amiri font.

**Known gaps (do not imply these exist):**
- No vector/embedding RAG: the AI's "search the library" is keyword/topic matching (surah name, fiqh topic), not semantic search; there is no `sqlite-vec`/bge-m3 index yet.
- No Şîa hadith (Kütüb-i Erbaa) and no İbâdiyye tefsir in the imported data.
- Classical lexicon full texts (Lisânü'l-Arab, el-Kâmûsü'l-Muhît, Tâcü'l-Arûs, es-Sıhâh, Lane) are not imported — the standalone dictionary is a limited seed, not full coverage.
- Siyer has a narrow event index (a few events) and no person index or place/map index; the imported İbn İshâk text is a partial fragment.
- Fiqh comparison covers a small topic set and is Hanefî-focused; no Turkish ilmihal is embedded.
- PDF/EPUB are not read in-app (no pdf.js/epub.js reader, no page position memory, no text extraction into global search).
- No qira'at comparison.

**Hard constraints:**
- Must work fully offline at runtime for reading (no network calls from the running app except the explicitly optional AI assistant / audio recitation URLs).
- The Arabic Qur'an/tefsir/hadith text itself is never programmatically altered, reformatted, or "corrected" — display it exactly as stored. Normalization only ever touches a hidden search-index copy, never what's shown.
- **Copyright posture changed by explicit user decision:** modern Turkish meâls and tefsir translations (Diyanet, Kur'an Yolu, Ömer Nasuhi Bilmen, tefsirkutuphanesi.net texts) are embedded **for this single user's personal use only**, contrary to the original "never embed modern translations" rule. If the app is ever distributed (see the `Arkadasima_Kur.bat` / zip scripts), this decision must be revisited and the text/translation rights re-checked.
- Tech stack is fixed: Electron + React + TypeScript + Tailwind CSS 4 (chosen specifically to avoid installing a Rust/MSVC toolchain), better-sqlite3 for storage. Changes work within this stack, not a framework swap.

## Brand Commitments

- App name: "Kütüphanem" ("My Library") — fixed, appears in the window title bar and the app icon.
- Visual language chosen: dark emerald-green surfaces with sage/gold accents and warm paper card tones ("hâşiyeli nüsha" / classical annotated-copy world) — see `DESIGN.md`. The app icon is a green-and-gold book mark matching this palette.

## Evidence on Hand

- Full product vision and all copy conventions: `KUTUPHANEM_PROJE.md` (repo root) — written by the user themselves, in Turkish; treat its section 1-2 language and tone as the voice reference.
- **Current content inventory and known limits: `docs/UYGULAMA_ENVANTERI_2026-10-03.md`** — read this, not this file, for exact per-screen behaviour and per-source coverage.
- Real imported content to design against: 114 surahs / 6236 ayahs, 38 tefsirs, 8 hadith collections, 4 meâls, and the classical text library — design and copy work should assume real Arabic text of very variable length (a tefsir entry can run from one sentence to 100,000+ characters) is what actually renders, not lorem ipsum.
- No customer testimonials, press, or case studies exist or should be invented — there is no customer, there is one user.

## Product Principles

1. **Comparison is the product.** Every screen that shows a source (tefsir, hadith, fiqh madhhabs, siyer accounts) should make "look at several side by side" as easy as "look at one."
2. **Never touch the Arabic.** Original text is sacred data, not content to be optimized, truncated, or auto-corrected for display; length and script are constraints to design for, not problems to solve.
3. **Offline-first, no performance excuses.** Every interaction must feel instant against a local SQLite file — there is no network latency to hide behind.
4. **Honesty over friendliness in system states.** Empty/error states should tell this technical, single user exactly what happened and what command fixes it, not soften it into vague reassurance.
5. **Grow without redesigning.** New content types keep arriving; the `sections.yaml`-driven menu and the generic "book reader" screen should generalize to "a source" and "a comparison of sources," not be one-offs per ilm.

## Accessibility & Inclusion

No accessibility standard has been formally required. The one confirmed need is legibility of Arabic script at a comfortable reading size for sustained study sessions (this is a "read for an hour" app, not a glance-and-go app); Arabic zoom and Turkish text zoom, plus a distraction-free reading mode, exist for this.
