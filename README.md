<p align="center"><img src="public/logo.svg" alt="Moonpage logo" width="460"></p>

# Moonpage

**Gentle stories for sleepy heads.**

![Visits](https://abacus.jasoncameron.dev/get/lance6x5.github.io/bedtime-story-studio/shield)

A **Silverlight DevTech** project · © 2026 Silverlight DevTech. Source-available under the [PolyForm Noncommercial License 1.0.0](LICENSE.md).

More apps: https://lance6x5.github.io/

Moonpage (repo: `bedtime-story-studio`) is a bedtime story studio for kids and grown-ups. A child taps a hero, a place, a gentle lesson, a mood and a length; a grown-up approves the request; and an AI model (using the family's **own API key**) writes a short story that Moonpage illustrates with original SVG pictures and reads aloud with word-by-word highlighting. Four ready-made stories are included, so the app works without any key. It runs entirely in the browser (React + Vite) on GitHub Pages: no backend, no account.

**Live app:** https://lance6x5.github.io/bedtime-story-studio/

## Features

- **A picture book at bedtime:** a deep night-blue sky with watercolour washes and a few hand-drawn gold stars (or, by day, warm cream paper under a pale sky), cream story pages with a deckled edge, Young Serif for the story and Quicksand for the interface (both bundled, no font CDN).
- **Story builder (mostly taps):** hero (brave bunny, curious robot, little dragon, space explorer, or make your own), setting (forest, ocean, space station, castle, backyard), lesson (sharing, being brave, kindness, trying new things, patience), mood (cozy, funny, adventurous) and length (3, 5 or 8 minutes, shown as a crescent, half and full moon). A live picture-book cover with a one-line summary previews the choices, and **Surprise me** picks a hero, place, lesson and mood in one tap. On phones the Make my story button stays at the bottom of the screen.
- **Age range** (3–5, 6–8, 9–11) in the Grown-ups area adjusts vocabulary, sentence length and word count.
- **The child's first name** can appear as the hero's friend. It is stored only in this browser and, by default, **never sent**: the request uses the placeholder `[FRIEND]`, and the name is swapped back in on the device (see [Child's name](#childs-name)).
- **Illustrations without image generation:** a library of original SVG backgrounds (one per setting), heroes, friends and animals, props, time of day (day, sunset, night) and weather (clouds, rain, snow, rainbow, stars, fireflies), composed per page from the story's scene tags, with a soft watercolour finish. Stars and lanterns glow once when a page opens (no twinkling loops); trees sway and clouds drift slowly. All motion switches off with `prefers-reduced-motion`.
- **The reader opens like a book:** picture on the left page, words on the right (stacked on phones), with a gentle page-turn motion and a moon that waxes from a crescent on page one to full at The End. Four story text sizes.
- **Read-aloud** with the browser's `speechSynthesis`: voice picker, speed control and word-by-word highlighting. Page turns by swipe, tap (left/right of the picture), buttons or arrow keys.
- **Pick up where you left off:** the last page read in each story is remembered in this browser; the library offers "Continue reading" and the reader reopens on that page.
- **Sleepy mode:** dimmer, warmer colours, slower voice and animations, and automatic page turns.
- **Library:** a shelf of picture-book covers. AI stories are saved in IndexedDB; mark favourites, re-read without using the API again, delete. Four bundled original stories.
- **Writing a new story:** the moon fills up as the words arrive, with a Stop button.
- **Print-friendly booklet:** cover, one page per sheet with its picture, and The End.
- **Grown-ups area** behind a parent gate (a maths question by default, or a 4–6 digit PIN stored only as a salted SHA-256 hash): story settings, AI provider and keys, the exact request preview, safety notes, parent lock, backup/import/reset, and links to the Family Arcade and other apps.
- **Your data:** JSON backup export / import (merge or replace) and "Reset all data" with a typed confirmation.
- **Install app** button (when the browser supports installing), offline-capable PWA, light and dark mode, mobile-first layout that works at 375px, labelled and keyboard-navigable controls with visible focus.

## AI safety

Moonpage is for children, so new stories pass several layers:

1. **Locked system prompt** (`src/lib/prompt.js`): a constant that is always sent as the system message and cannot be edited in the app (grown-ups can read it). Stories must be gentle and age-appropriate with no violence, scary content, romance or real people; any problem is small and kindly solved; the ending is calm and positive; existing copyrighted or trademarked characters are never used (a request for one becomes an original character). Kids' taps only fill a fixed template.
2. **Trademark substitution before sending:** a custom hero that names a well-known character (e.g. "Peppa Pig") is replaced on the device with an original stand-in ("a playful piglet") and the child sees the new hero. Unsafe custom heroes are refused without any request.
3. **Structured JSON + validation:** the model must return `{ title, pages: [{ text, scene: [tags] }], moral }`. Moonpage extracts and validates it (lengths, page count, tags from a fixed vocabulary).
4. **On-device content check:** every title, page and moral is scanned for scary, violent, romantic, grown-up or unkind words and for trademarked character names (`src/lib/safety.js`).
5. **Retry once:** if the JSON is invalid or the check fails, Moonpage sends the same request once more with a short correction note, then gives up with a friendly message for the child and a technical note for the grown-up.
6. **A grown-up approves every request** after seeing exactly what will be sent.

No filter is perfect. Please read new stories yourself the first few times, and report anything that slips through via the Feedback menu.

## Bring your own key (BYOK)

New stories are written by an AI model called directly from your browser with **your own API key**. The provider code is reused from [Promptvault](https://lance6x5.github.io/prompt-library/):

| Provider | Requests go to | Default model |
| --- | --- | --- |
| Anthropic (Claude) | `api.anthropic.com` | `claude-sonnet-5-5` |
| OpenAI (GPT) | `api.openai.com` | `gpt-6.2-sol` |
| Google Gemini | `generativelanguage.googleapis.com` | `gemini-3.8-flash` |
| OpenRouter (Llama, Mistral, DeepSeek, Qwen…) | `openrouter.ai` | `openrouter/auto` |
| Ollama (local, no key) | `localhost:11434` | `llama3.2` |

- Use **Refresh models** to load the live model list for your key, or type a custom model id. Max tokens is adjustable (default 4096).
- **Before every request** a grown-up passes the parent gate and sees exactly what will be sent: destination host, model, masked key, the locked instructions (system message), the story choices (user message), the retry note, and the raw request body. Nothing is sent until **Send** is pressed. The Grown-ups area shows the same preview for the current choices.
- While a story is being written there is a **Stop** button.
- Errors are explained clearly: invalid key, rate limit, quota exceeded, model not found, provider overloaded, network failure.
- Moonpage does not download or run any AI model in the browser; no model weights are involved.

### Child's name

- Stored only in this browser (localStorage). Leave it empty for stories without a friend.
- **Default (recommended):** the request contains only the placeholder `[FRIEND]`. Stories are saved with the placeholder, and the real name is put back in on the device whenever a story is shown, read aloud or printed. Change the name later and old stories follow.
- **Opt-in:** "Send the name to the AI provider" includes the real first name in the request. The name is then allowed through the trademark check (so a child called Elsa is fine).
- Backups include the name only if you tick "Include the child's first name".

## Security

- **Keys are yours and stay in your browser.** By default a key is kept in memory only and cleared when the tab closes. "Remember on this device" is opt-in per provider and stores the key in `localStorage`, with a warning that anyone with access to the browser (including extensions) could read it. **Forget key** and **Forget all keys** remove them. Keys are shown masked (last 4 characters only).
- **Each key is only ever sent to its own provider's API host.** A unit test checks that every provider only contacts its documented host and never carries another provider's key.
- The Anthropic call uses the `anthropic-dangerous-direct-browser-access: true` header, which Anthropic requires for browser (CORS) requests. The risk is that a key used in browser code is visible to that browser; that is acceptable here only because the key is the user's own and is never shipped in the app.
- **Create a dedicated API key with a low spending limit** for Moonpage.
- Settings and keys sit behind the parent gate. The gate is a light family lock, not real security: anyone with access to the device could clear the site's data.
- **Never commit keys or secrets.** There are none in this repo (tests use obviously fake strings like `test-anthropic-not-real-aaaa`). `.gitignore` covers `.env` and `.env.*`.
- The production **Content Security Policy** limits network connections (`connect-src`) to exactly: the site itself, the four provider API hosts, a local Ollama server (`http://localhost:11434`, `http://127.0.0.1:11434`) and the anonymous visit counter (`https://abacus.jasoncameron.dev`). No wildcards. Scripts load only from the site itself.
- Backups never contain API keys, AI settings or the PIN hash.

## Privacy & analytics

Stories, favourites, settings and the child's name are stored only in your browser (IndexedDB and localStorage). A story request leaves your device **only after a grown-up approves it**, and only to the AI provider you chose, exactly as shown in the preview. Ready-made stories, pictures, read-aloud and printing all run on your device.

The only other outside request is an anonymous visit counter, shown in the app footer:

- One anonymous page-load count per browser session, via the open-source [Abacus](https://github.com/JasonLovesDoggo/abacus) counter. Later loads in the same session only read the total.
- The request is always the same fixed URL (`/hit/lance6x5.github.io/bedtime-story-studio`). It **never** includes the child's name, stories or settings. It is sent without cookies or credentials and with `referrerPolicy: no-referrer`.
- No cookies and no personal data are stored. [Do Not Track](https://developer.mozilla.org/docs/Web/HTTP/Headers/DNT) and [Global Privacy Control](https://globalprivacycontrol.org/) are respected (nothing is counted), and local development is never counted.
- Like any web request, the call reveals your IP address to the counter service.
- The count is approximate (it includes bots and is not unique visitors) and public (see the badge above).

## Feedback & issues

Found a bug or have an idea? Use the **Feedback** menu in the app footer, or go to the [Issues page](https://github.com/lance6x5/bedtime-story-studio/issues):

- [Report a bug](https://github.com/lance6x5/bedtime-story-studio/issues/new?template=bug_report.yml)
- [Request a feature](https://github.com/lance6x5/bedtime-story-studio/issues/new?template=feature_request.yml)

The in-app links open a pre-filled GitHub issue form. They include only the app version and your browser, never names, stories or keys. A free GitHub account is required. See [CONTRIBUTING.md](CONTRIBUTING.md) for how issues are triaged.

## Versioning

Moonpage follows [Semantic Versioning](https://semver.org/):

- **MAJOR**: a breaking data or schema change (e.g. saved stories or backups need migration).
- **MINOR**: new features.
- **PATCH**: bug fixes.

The current version is shown in the app footer. All changes are listed in [CHANGELOG.md](CHANGELOG.md).

## Local development

```bash
npm install
npm run dev      # start the dev server at http://localhost:5173/bedtime-story-studio/
npm test         # run the Vitest unit tests once
npm run build    # production build into dist/
npm run preview  # serve the production build locally
```

## Deployment (GitHub Pages)

`.github/workflows/deploy.yml` runs on every push to `main`, and you can also start it by hand (workflow_dispatch). It installs dependencies with `npm ci`, runs the tests, builds the app and deploys it using `actions/configure-pages`, `actions/upload-pages-artifact` and `actions/deploy-pages`.

**One-time setup:** Repo Settings → Pages → Source: **"GitHub Actions"**.

If you fork the repo under a different name, change `base` in `vite.config.js` (and `start_url`/`scope` in the PWA manifest) to `/<your-repo-name>/`.

## Project structure

```
src/
  lib/          pure logic: options (builder choices, age targets), prompt (locked system prompt +
                user message), story (JSON extraction + validation), safety (blocklist, trademark
                check + substitution), generate (request, retry once), name (placeholder swap),
                scenes (tag vocabulary + scene planning), speech (word/sentence offsets, rates),
                gate + pin (parent lock), library, backup, samples, db (IndexedDB/localStorage),
                preview (what will be sent), settings, keyStore, csp, providers/ (Anthropic,
                OpenAI, Gemini, OpenRouter, Ollama), feedback, visits, bookmarks (continue
                reading), moon (progress moon phases)
  components/   React views: BuilderPage, LibraryPage, ReaderPage, PrintPage, ParentPage,
                ParentGate, ApproveDialog, SendPreview, AiSettings, ModelFields, Header, Footer,
                FeedbackMenu, VisitCounter, StudioCredit, Moon (progress moon + gold stars);
                art/ (Scene, characters, props)
  fonts/        Young Serif and Quicksand (WOFF2, see THIRD-PARTY-NOTICES.md)
  install.js    "Install app" button
  App.jsx       state + hash routing (#/, #/library, #/read/<id>, #/print/<id>, #/parent)
tests/          Vitest unit tests (story validator, safety filter, trademark substitution,
                prompt + retry logic, name placeholder, scenes, samples, parent gate + PIN,
                read-aloud helpers, backups, settings, providers + key isolation, feedback
                URLs, visit counter, bookmarks, Surprise me, text size, moon phases)
```

## License

Moonpage is **source-available**, not open source in the OSI sense. It is licensed under the [PolyForm Noncommercial License 1.0.0](LICENSE.md) (SPDX: `PolyForm-Noncommercial-1.0.0`).

- **Free for noncommercial use:** personal, educational, research, nonprofit and other noncommercial use is allowed under the license terms.
- **Commercial use needs a separate license:** this includes selling it, hosting it as a paid service, or using it inside a business product. Commercial licenses are available from Silverlight DevTech; to ask, open a [GitHub issue on this repo](https://github.com/lance6x5/bedtime-story-studio/issues).
- **Redistribution:** anyone who shares a copy must keep [LICENSE.md](LICENSE.md) and its `Required Notice:` line.

Third-party dependencies keep their own licenses (see [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md)).

## Trademarks

Moonpage and its logo are trademarks of Silverlight DevTech. The license covers the code only, not the names or logos, so forks must use a different name and logo.
