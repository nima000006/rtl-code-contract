# Verification — v0.1.0

- Node 24.24.0, npm 11.21.3; `npm ci --offline --ignore-scripts --no-audit --fund=false` succeeded (no dependencies).
- `npm test`: 38 tests, 38 pass, 0 fail / skip / cancel.
- `npm run build`: success; standalone dist/index.html generation.
- TypeScript 5.9.3 `tsc --project tsconfig.json`: success; strict mode.
- JSDOM 26.1.0 `npm run test:dom`: 5/5, using the exact built HTML and its inline JavaScript; not real-browser evidence.
- Playwright 1.65.2 + Chromium 158.0.8127.0 `npm run test:browser`: 7 tests, 7 pass, 0 fail / skip / cancel. Real browser opened the built file with context offline. Tested RTL/Persian and LTR/English at 320px, 390px, 1440px; no page-level horizontal overflow, local table scroll and focusable container; code string normalization, leading zero, invalid inputs, keyboard and synthetic composition, synthetic-only JSON export. No HTTP(S) resource requests or uncaught page errors observed.
- Built HTML compared byte-for-byte against demo/rtl-code-contract.html.
- Source scan for common secret markers: no matches. Only bundled synthetic data.
- Browser tests do not establish native IME behaviour, physical mobile input/autofill, WebKit/Firefox, or screen-reader support.

## Reproduce

See README for optional tooling. Set PLAYWRIGHT_MODULE and CHROMIUM_PATH to an installed Playwright and official Chromium binary if not using default Playwright browser installation. Set JSDOM_MODULE for the optional DOM integration suite.
