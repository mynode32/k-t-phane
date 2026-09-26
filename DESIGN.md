# Design

<!-- impeccable:design-schema 1 -->

## World

**Hâşiyeli nüsha** (marginalia manuscript): the classical Ottoman/Arabic scholarly tradition of arranging several commentaries' text around a central source text on one page — literally the physical precedent for "compare several tefsirs for one ayah at once," which is this product's whole reason to exist. Rejected on purpose: green/gold or dome/crescent "Islamic app" iconography, and the cream-paper-plus-serif "warm bookish AI default" — this world is closer to a modern critical edition (tahkik) than a decorative one.

## Palette

Restrained strategy: warm neutral ground (Tailwind's `stone` scale — genuinely warm-gray, not cream) plus one committed accent, **rubric** (`--color-rubric-*` in `app/src/renderer/src/styles.css`), a deep brick/oxblood red standing in for the red ink (rubrication) classical manuscripts used for headers and emphasis. Used only for: source/author attribution labels, the active sidebar item, selected-ayah background, ayah-number ornaments, and the empty-library notice. Never washed across a whole surface.

## Typography

- **Arabic (Qur'an + tefsir text):** Amiri (bundled locally, OFL-licensed, `app/src/renderer/src/assets/fonts/`) — a real Naskh face, not a system-font fallback. `--font-arabic` in `styles.css`.
- **UI chrome (Turkish labels, nav, buttons):** system sans stack — Operate-mode surfaces are served by workhorse faces, not a display serif competing with the Arabic voice.
- Reading measure capped at `max-w-prose` (65ch) for tefsir text. User-controllable size via the header's zoom control (`useArabicZoom.ts`, persisted to localStorage, default 120%) — added directly in response to "the Arabic text isn't comfortable to read, there should be zoom."

## Composition

- Each reading pane (Qur'an, tefsir comparison) opens with a small "folio header": a tracked-uppercase eyebrow-style label, then the content's own title (surah name in Amiri, or the selected ayah reference) — a considered title block, not a bare heading.
- Tefsir entries render as single-column flowing blocks (not a card grid): a hairline top rule, the source name in tracked rubric-colored small caps (the "rubricated header" of a manuscript margin note), then the Arabic text at full pane width. Deliberately not `lg:grid-cols-2` — that breakpoint reacts to viewport width, not this pane's own (half-window) width, and would cram two illegibly narrow columns into it.
- No card chrome anywhere (no shadows, no rounded boxes): flat ink-on-paper, hairline `border-t`/`border-b` rules only. No colored left/right borders (an explicit anti-pattern for this pass).
- Surah/section navigation is text-only, tracked-uppercase, no button chrome — reads as "turn the page," not a generic app button.

## States

- Selected ayah: soft rubric-tinted background, scrolled into view on restore.
- Empty tafsir / empty library / loading: plain sentence in stone-500, no icons standing in for content.
- Global `::selection`, `:focus-visible`, and scrollbar are themed from the same palette (not left as browser defaults).

## Known gaps (see ROADMAP.md)

- Sidebar sections are still hardcoded in `App.tsx` rather than read from `sections.yaml` (pre-existing Faz 1 decision, not part of this pass).
- No dark/sepia theme yet (spec's "tema" item is Faz 9 scope).
- The word-click Arabic→Turkish meaning lookup the user asked about needs real lexicon/morphology data (Faz 4) before any UI can be built for it; not attempted here.
