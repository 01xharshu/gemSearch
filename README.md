# GemSearch

Describe a computer to explore hardware profiles, comparable builds, games and creative workloads. Search, inference and matching run in a browser worker. The app uses static files, requires no account and sends no queries to an inference API.

## Run locally

```sh
npm ci
npm run setup:model
npm run dev
```

The one-time model setup downloads the pinned 23 MB Xenova MiniLM int8 weights from Hugging Face and copies ONNX Runtime files from the installed dependency. The [requested ONNX Community export](https://huggingface.co/onnx-community/all-MiniLM-L6-v2-ONNX/tree/main/onnx) has a different set of quantizations. GemSearch uses the [Xenova int8 export](https://huggingface.co/Xenova/all-MiniLM-L6-v2/tree/main/onnx) to meet the model size target. The app serves all model assets from the same origin. You can skip model setup to use deterministic search alone.

```sh
npm run build
npm run preview
```

Serve the generated `dist/` directory over HTTPS or localhost. Use real 404 responses for missing assets. Production builds cache the app shell and fetched runtime assets with a service worker. Model files are also cached in IndexedDB where available. The initial visit needs access to the static host, and the semantic engine needs time to become active before its runtime has been cached for offline use.

## Try these searches

- `Windows 10 desktop i5-3470 4gigs DDR 3 GT710 500 GB HDD`
- `MacBook Pro M4 with 24 GB RAM and 1 TB SSD`
- `Ubuntu desktop Ryzen 5 3600 RX 580 16 GB DDR4`
- `New high-end gaming desktop with ray tracing and esports`

Use the **+** filter to supply missing specs. Filter choices update the URL so you can reopen or share the same configuration. Changing the sentence re-parses the hardware. The **Estimated profile** label identifies a profile inferred from an imprecise description.

## Catalog and matching

The catalog contains 125 entries spanning reference machines, games and creative or AI workloads. Matching uses processor and graphics tiers, memory, OS and selected exceptions for cases such as Apple Silicon, Windows ARM, storage and ray tracing. Older Intel and AMD model names may map to processor families. FPS labels are suggested targets. Individual game patches, drivers, VRAM, laptop power limits and OS versions can change what runs well.

Selected reference specifications and requirements:

- [Lenovo ThinkPad T480 platform specifications](https://psref.lenovo.com/Product/ThinkPad/ThinkPad_T480)
- [Apple M6 and M5 Ultra announcement](https://www.apple.com/newsroom/2026/08/apple-introduces-m6-and-m5-ultra-for-a-big-leap-in-performance-and-ai-compute/)
- [Apple Mac Studio technical specifications](https://support.apple.com/en-gb/128107)
- [Intel Core Ultra Series 3 announcement](https://www.intel.com/content/www/us/en/newsroom/news/artificial-intelligence/ces-2026-intel-core-ultra-series-3-debut-first-built-on-intel-18a.html)
- [Riot Games Valorant system requirements](https://support.riotgames.com/en-us/valorant/support-tools/minimum-recommended-pc-specs)
- [CD Projekt Red Cyberpunk 2077 path tracing guidance](https://support.cdprojektred.com/en/cyberpunk%20/pc/sp-technical/issue/2383/path-tracing-overdrive-mode-requirements-how-to)
- [CD Projekt Red Cyberpunk 2077 macOS requirements](https://support.cdprojektred.com/en/cyberpunk/mac/sp-technical/issue/2891/cyberpunk-2077-mac-system-requirements)
- [Adobe Premiere system requirements](https://helpx.adobe.com/sg/premiere/desktop/get-started/technical-requirements/adobe-premiere-pro-technical-requirements.html)
