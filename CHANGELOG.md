# Changelog

All notable changes to Moonpage (repo: `bedtime-story-studio`) are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [1.1.0] - 2026-12-11

### Changed
- A new look: Moonpage is now an illustrated picture book read at bedtime. At night it sits on a deep night-blue sky with soft watercolour washes and a few hand-drawn gold stars; by day it is a picture book on warm cream paper under a pale blue sky. Story pages are cream paper with a torn, deckled edge.
- New type: Young Serif for headings and the story itself, and Quicksand for buttons and labels. Both fonts are bundled with the app, so nothing is downloaded from the internet.
- The reader opens like a book: the picture on the left page and the words on the right (picture above words on phones), and pages turn with a gentle page-turn motion. Story text is larger and easier to read aloud.
- A moon shows how far you are: it grows from a thin crescent on the first page to a full moon at The End.
- While a new story is being written, the moon fills up as the words arrive, so you can see it is working.
- The story builder shows a live picture-book cover with a one-line summary of your story ("A cozy story about a brave little bunny in the quiet forest…"). On phones, the Make my story button stays at the bottom of the screen, so you never have to scroll back up for it.
- Story lengths are shown as moons: a crescent for a quick story, a full moon for a long one.
- The library is a shelf of picture-book covers, with friendlier empty shelves that tell you what to do next, and a calm placeholder while stories load.
- Illustrations have a soft watercolour finish. Stars and lanterns glow once when a page opens instead of twinkling over and over; trees sway and clouds drift more slowly. With reduced motion turned on, everything stays still.
- Icons are redrawn with one soft, rounded line. Colours meet WCAG AA contrast in day, night and Sleepy mode.

### Added
- **Surprise me:** one tap picks a hero, a place, a lesson and a mood for you (the story length stays as you set it).
- **Pick up where you left off:** Moonpage remembers the page you were on in each story. The library shows a "Continue reading" card, and the reader opens on your page with a "Start from the beginning" link. Finished stories drop their bookmark. Bookmarks stay in this browser and are cleared by "Reset all data".
- **Text size:** make the story text smaller or bigger in the reader (four sizes); your choice is remembered.

## [1.0.1] - 2026-12-02

### Security
- Fixed GHSA-g3hv-75wg-m249 (minimatch, build tooling only): the precache glob used by vite-plugin-pwa / workbox-build now resolves to glob 14.0.7 with minimatch 11.0.10 via npm `overrides` (glob 11 does not work with minimatch 11, so glob itself is lifted).
- The glob upgrade also clears GHSA-3g3m-2fjr-6pw4 (glob) and GHSA-ghv9-86vm-4v8m (cross-spawn, no longer installed); `npm audit` reports 0 vulnerabilities.
- Build tooling floors raised to vite ^7.3.8 and vite-plugin-pwa ^1.3.0. No runtime dependency changes; nothing in the shipped app changes apart from the version number.

## [1.0.0] - 2026-11-27

### Added
- Bedtime story builder for kids (mostly taps): hero (brave bunny, curious robot, little dragon, space explorer or a custom hero), setting, lesson, mood and length (3, 5 or 8 minutes), with a live picture preview.
- Age range setting (3–5, 6–8, 9–11) that adjusts vocabulary and length, and an optional child's first name as the hero's friend, stored only on this device and replaced by a `[FRIEND]` placeholder in requests unless a grown-up opts in.
- AI safety: a locked system prompt (gentle, age-appropriate, no violence, scary content, romance or real people, calm positive ending, original characters only), trademark substitution for custom heroes before sending, strict story JSON validation, an on-device check for scary, violent, romantic, grown-up or unkind words and trademarked character names, and a single retry with a correction note.
- Original SVG illustration library (backgrounds for every setting, heroes, the child friend, animals, props, time of day and weather) composed per page from the story's scene tags, with gentle animations that respect `prefers-reduced-motion`.
- Read-aloud with the browser's speech synthesis: voice picker, speed control, word-by-word highlighting, and page turns by swipe, tap, buttons or arrow keys.
- Sleepy mode: dimmer colours, slower voice and animations, and automatic page turns.
- Story library in IndexedDB with favourites, re-reading without the API, deletion, and four bundled original sample stories so the app works without a key.
- Print-friendly booklet layout.
- Grown-ups area behind a parent gate (maths question, or a PIN stored only as a salted SHA-256 hash): story settings, AI settings, the exact request preview, safety notes, parent lock, data tools and links to the Family Arcade and other apps.
- Bring-your-own-key AI calls (Anthropic, OpenAI, Gemini, OpenRouter, local Ollama), reusing Promptvault's provider code: memory-only keys by default, opt-in remember per provider, Forget key / Forget all, masked keys, per-provider key isolation, Refresh models and custom model ids. A grown-up approves every request after seeing exactly what will be sent, with a Stop button while writing.
- JSON backup export/import (merge or replace) and "Reset all data" with confirmation.
- Branding: Moonpage logo (a crescent moon over an open storybook), favicon, PWA icons (192, 512, maskable, Apple touch) and a night-sky indigo, moon gold and cream palette for light and dark mode.
- Installable, offline-capable PWA with an "Install app" button in the header (shown only when the browser can install it; iPhone and iPad get Add to Home Screen steps).
- Strict production Content Security Policy: connect-src allows only the site, the four provider APIs, a local Ollama server and the visit counter.
- In-app Feedback menu that opens pre-filled GitHub issue forms (bug report and feature request), plus CONTRIBUTING.md with the triage flow.
- Anonymous visit counter in the footer via [Abacus](https://github.com/JasonLovesDoggo/abacus): one hit per session, never sends the child's name, stories or settings. Skipped on localhost and when Do Not Track or Global Privacy Control is on.
- Studio credit in the footer (Silverlight DevTech mark, copyright, license link, "More apps" link to https://lance6x5.github.io/), `LICENSE.md` (PolyForm Noncommercial 1.0.0), and README License and Trademarks sections.
- Unit tests for the story validator, safety filter, trademark substitution, prompt assembly and retry logic, the name placeholder, scene tags, sample stories, the parent gate and PIN, read-aloud helpers, backups, settings, providers and key isolation, feedback URLs and the visit counter.

[Unreleased]: https://github.com/lance6x5/bedtime-story-studio/compare/v1.1.0...HEAD
[1.1.0]: https://github.com/lance6x5/bedtime-story-studio/compare/v1.0.1...v1.1.0
[1.0.1]: https://github.com/lance6x5/bedtime-story-studio/compare/v1.0.0...v1.0.1
[1.0.0]: https://github.com/lance6x5/bedtime-story-studio/releases/tag/v1.0.0
