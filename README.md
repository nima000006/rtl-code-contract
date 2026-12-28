# RTL Code Contract

A dependency-free QA workbench for verification-code **fixtures**, particularly Persian/Arabic digits in RTL interfaces. The app is for developers comparing input contracts, not real authentication. It deliberately sends no messages and never calls a verification service.

## Demonstrated problem

- [shadcn/ui #5658](https://github.com/shadcn-ui/ui/issues/5658) reports an RTL problem with Input OTP.
- [Flutterfire #9379](https://github.com/firebase/flutterfire/issues/9379) describes the need for OTP digits to remain left-to-right inside an RTL sign-in screen; this was resolved upstream.
- [Base UI #4718](https://github.com/mui/base-ui/issues/4718) reports Persian numeral keyboard input blocked in NumberField (a related numeral-input problem, not an OTP-specific report).
- [input-otp](https://github.com/guilhermerodz/input-otp) provides a real OTP input component, including single-input handling. This project is a **separate QA harness**, not a competing production component.

These public reports support a practical test need: check canonical code strings and local-script input separately from the page direction. They do not establish demand for paid software, nor prove those issues are still outstanding.

## Run locally

Requires Node.js 24+; the app, unit tests, and build have **zero package dependencies**.

```sh
npm ci --offline
npm test
npm run build
npm run preview
```

Open http://localhost:4197, or directly open the generated `dist/index.html` in a browser with networking turned off. Production is a self-contained HTML file (inline CSS and stripped TypeScript), generated via Node's experimental built-in type stripping.

Type-checking can be run with an installed TypeScript compiler:

```sh
tsc --project tsconfig.json
```

Optional real-browser regression tests (install the Playwright version you use for testing, separately from the runtime app):

```sh
npm install --no-save --package-lock=false playwright@1.65.2
npx playwright install chromium --only-shell
npm run test:browser
```

An existing Playwright installation can also be selected with `PLAYWRIGHT_MODULE=/absolute/path/to/playwright`. Override the executable with `CHROMIUM_PATH` if needed.

## Contract

- 4, 6, or 8 digit fixtures.
- Accept ASCII (`0123`), Persian (`۰۱۲۳`), and Arabic-Indic (`٠١٢٣`) digits, including mixtures.
- ASCII spaces and ASCII hyphens are explicitly allowed separators; other spaces, punctuation, letters, bidi controls, and other numeral scripts are rejected.
- Complete codes are string values; a leading zero never disappears.
- Incomplete, overlength, or invalid drafts return a distinct status and no canonical value. No silent truncation or filtering of unknown characters.
- A single labelled, LTR text input is placed inside both Persian RTL and English LTR layouts. Accessible name and status are kept on the input; decorative slots are hidden from assistive technologies.
- Composition is not interpreted mid-composition; no verification or auto-submit.
- Side-by-side ASCII-only baseline deliberately rejects native digits rather than simulating a specific upstream library.

The test matrix contains 11 fixtures for each width (33 combinations), including exact length, native/mixed scripts, leading zeros, grouping, too short/long, letters, bidi controls, and fullwidth digits. Downloaded JSON contains bundled **synthetic fixtures only**; the current editable draft is never included. No persistent storage, analytics, external assets, or network calls.

## Scope and limitations

Only use synthetic test codes. This does not implement SMS, WebOTP, actual autofill, verification, authentication, rate limiting, or secrets handling. A real production OTP UI needs application-specific server-side verification and a threat model. Desktop browser tests cannot establish mobile OS autofill, native IME behaviour, or screen-reader compatibility. The browser test uses synthetic DOM editing and composition events. Fullwidth digits are intentionally unsupported rather than silently broadened; choose the appropriate policy for a particular application.

The matrix reports the local contract pass count, not a QA score for an external site. No testing of any referenced upstream packages is implied.

## Verification

Validated against Node.js 24.24.0, TypeScript 5.9.3, Playwright 1.65.2, and Chromium 158.0.8127.0. Results: 38/38 contract tests, 7/7 real Chromium tests, 5/5 optional DOM integration tests (JSDOM 26.1.0), strict type checking, and offline production build. Chromium tests navigate to the actual generated file with the browser context offline and check 320px, 390px, and 1440px in both directions. No HTTP(S) requests or uncaught errors were observed in those tests.

The [standalone browser demo](demo/rtl-code-contract.html) is the same verified generated HTML file; download it, then open it locally without an internet connection. No deployment is required.

The optional DOM simulation suite can be rerun with JSDOM installed (not a browser substitute):

```sh
npm install --no-save --package-lock=false jsdom@26.1.0
npm run test:dom
```

As with Playwright, you can select an existing installation with `JSDOM_MODULE=/absolute/path/to/jsdom`.
