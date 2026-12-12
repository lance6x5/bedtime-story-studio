# Third-party notices

Moonpage's own code, logo, icons, illustrations, sample stories and prompts are original works of Silverlight DevTech (see [LICENSE.md](LICENSE.md)).
The bring-your-own-key provider code (`src/lib/providers/`, `src/lib/keyStore.js`, `src/lib/settings.js`, `src/lib/preview.js` and the AI settings / model-picker components) is reused from [Promptvault](https://github.com/lance6x5/prompt-library), and the parent PIN helper (`src/lib/pin.js`) from [Chore Champs](https://github.com/lance6x5/chore-board), both also by Silverlight DevTech under the same license.

## Runtime dependencies (bundled into the built app)

| Package | License |
| --- | --- |
| [react](https://github.com/facebook/react) | MIT |
| [react-dom](https://github.com/facebook/react) | MIT |
| [workbox](https://github.com/GoogleChrome/workbox) (service worker, via vite-plugin-pwa) | MIT |

## Build-time tools (not shipped)

vite (MIT), @vitejs/plugin-react (MIT), vite-plugin-pwa (MIT), vitest (MIT).

## Fonts and voices

Two font families are bundled with the app in `src/fonts/` (WOFF2, Latin subset, from the [Fontsource](https://fontsource.org/) packages, version 5.3.1). They are served from the app itself; no font CDN is used at runtime.

| File | Family, weight | License | SHA-256 |
| --- | --- | --- | --- |
| `young-serif-latin-400-normal.woff2` | [Young Serif](https://github.com/noirblancrouge/YoungSerif) 400 | SIL Open Font License 1.1 | `6ba68b9927ad2a640d32cbea050ffc2b5d0ae6cbaa785afe470da9d6bf0ef39f` |
| `quicksand-latin-500-normal.woff2` | [Quicksand](https://github.com/andrew-paglinawan/QuicksandFamily) 500 | SIL Open Font License 1.1 | `eb8add2effc4883b14a0470be949cab435ca77b72c762d24a7b12472d34a8aa4` |
| `quicksand-latin-600-normal.woff2` | Quicksand 600 | SIL Open Font License 1.1 | `d7b2a752a20177cbd2a98775062aca67795b79bda8a98dfe863cd4d7b3e701a2` |
| `quicksand-latin-700-normal.woff2` | Quicksand 700 | SIL Open Font License 1.1 | `00bfba44dde0dd81d9296cacc53f0ffa3ceff85997e69abd2891cbb9518ff40e` |

Young Serif: Copyright 2023 The Young Serif Project Authors. Quicksand: Copyright 2019 The Quicksand Project Authors, with Reserved Font Name "Quicksand". The SIL Open Font License 1.1 is at https://openfontlicense.org/. The fonts may be used, bundled and redistributed with the app; they may not be sold on their own.

Read-aloud uses the voices built into your device and browser.

## AI models

Moonpage does not bundle, download or run any AI model. When a grown-up approves a request, it goes to the AI provider they picked (Anthropic, OpenAI, Google Gemini, OpenRouter, or a local Ollama server) using their own API key, under that provider's terms.

## Services

- [Abacus](https://github.com/JasonLovesDoggo/abacus) (open source) hosts the anonymous visit counter. See "Privacy & analytics" in the README.
