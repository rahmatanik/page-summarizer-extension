# Page Summarizer — Chrome extension (bring your own key)

[![CI](https://github.com/rahmatanik/page-summarizer-extension/actions/workflows/ci.yml/badge.svg)](https://github.com/rahmatanik/page-summarizer-extension/actions/workflows/ci.yml) ![Chrome](https://img.shields.io/badge/Chrome-Manifest%20V3-4285F4?logo=googlechrome&logoColor=white) ![No build step](https://img.shields.io/badge/build-none-brightgreen) ![License](https://img.shields.io/badge/license-MIT-blue)

Summarize any article, documentation page or long email thread from the toolbar — using **your own**
OpenAI-compatible API key. No backend, no account, no tracking.

## Features

- 4 styles: **bullets**, **TL;DR**, **key takeaways**, **explain simply**; any output language
- Smart extraction: `<article>`/`<main>` or the densest text block; nav, footers, forms and scripts removed
- **Summarize a selection** — highlight text first to summarize just that part
- Long pages trimmed head-and-tail to fit your token budget
- Works with OpenAI, OpenRouter, Groq, Together and **local models** (Ollama, LM Studio)
- Least-privilege: `activeTab` + `scripting`; host permission requested **only for your API host**
- Model output rendered through an escaping Markdown renderer (no `innerHTML` injection from pages or models)

## Install (developer mode)

1. Clone this repo → `chrome://extensions` → enable **Developer mode** → **Load unpacked**
2. Open the extension's **Settings**, enter API base URL, key and model (e.g. `gpt-4o-mini`)
3. Click the toolbar icon on any page → **Summarize**

## Structure

```
manifest.json      MV3, minimal permissions
lib/core.js        pure logic: cleaning, truncation, prompts, parsing, safe Markdown (unit-tested)
lib/extract.js     injected function that extracts readable text
popup.*            UI
options.*          settings + runtime host permission request
```

```bash
npm test
npm run zip
```

## Privacy

Page text is sent only to the API endpoint you configure. Your key never leaves `chrome.storage.local`.

## License

MIT © Rahmat Ullah
