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

No font files are bundled and no font CDN is used: the UI uses system font stacks. Read-aloud uses the voices built into your device and browser.

## AI models

Moonpage does not bundle, download or run any AI model. When a grown-up approves a request, it goes to the AI provider they picked (Anthropic, OpenAI, Google Gemini, OpenRouter, or a local Ollama server) using their own API key, under that provider's terms.

## Services

- [Abacus](https://github.com/JasonLovesDoggo/abacus) (open source) hosts the anonymous visit counter. See "Privacy & analytics" in the README.
