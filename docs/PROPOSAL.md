# Proposal: remake QR Studio as a general-purpose tool

Status: built as a stack of nine pull requests, #31 to #39 (issues #22 to
#30), one per step of "Suggested order" below, taking the suggested default for
each open decision. Deploying is still open. Written 2026-12-15.

## Goal

A QR generator anyone can open and use for any brand or none: bring your own
logo, pick colours and shapes, export in the format the job needs, one code or
a few hundred. Still a static site with no server and no accounts, so nothing a
user types or uploads leaves their browser.

## Where the app is today

| Area | Today | Gap |
|---|---|---|
| Content | A single http(s) URL. Validation is a prefix check (`https://` alone passes, `HTTPS://x.com` fails). | Other payload types; real URL parsing. |
| Logo | Two bundled sample marks or one uploaded image, held as an object URL. | Upload is hidden behind a "source" toggle; no size or padding control; lost on reload. |
| Colour | Foreground and background pickers, low-contrast warning, "match logo colour". | No gradients, no transparent background, no dot or corner styles. |
| Size | Fixed 320 x 320 with a 12 px margin in defaults; no UI for it. | The download is 320 px, too small for print. |
| Export | PNG only, named `<host>-qr.png`. | SVG, JPEG, WebP, copy to clipboard, print sizes. |
| Volume | One code at a time. | Batch from a list or CSV. |
| State | Lost on reload. | Saved presets, shareable settings. |
| Naming | "Xyian QR Studio", default URL `https://xyian.com`. | Fine as Kyle's brand, but the default content should be neutral. |

`qr-code-styling`, already a dependency, supports most of the gaps: SVG and
canvas rendering, PNG/JPEG/WebP/SVG download, raw blob output, dot and corner
styles, gradients, and logo size and margin. The remake is mostly UI, state
and export plumbing, not a new rendering engine.

## Proposed scope

### 1. Content types

A "What should it open?" selector with a small form per type, each producing
the encoded string:

- URL (default), parsed with `new URL()`; accept upper-case schemes, reject
	empty hosts.
- Plain text.
- Wi-Fi (`WIFI:T:WPA;S:...;P:...;;`) with correct escaping of `\ ; , : "`.
- Email (`mailto:`), phone (`tel:`), SMS (`sms:`).
- Contact card (vCard 3.0, a handful of fields).

Each encoder is a pure function in `src/utils/encoders/` with unit tests. A
live "characters / capacity" readout warns before the payload is too long for
the chosen error correction level.

### 2. Logo: upload any image

- Upload is the primary path: drag and drop, file picker or paste. The bundled
	sample marks become "try an example".
- Accept PNG, JPEG, WebP and SVG. Cap file size (suggest 2 MB) and downscale
	large rasters in a canvas before use.
- SVG uploads are untrusted input. Render them only through `<img>` or canvas
	(as today), never inline, so scripts inside them cannot run.
- Controls: logo size (as a fraction of the code, capped so the code still
	scans), padding, and "clear the dots behind the logo".
- Error correction stays at H whenever a logo is present.

### 3. Colours and style

- Foreground and background as today, plus a transparent background option
	(PNG, WebP and SVG only).
- Optional two-stop gradient for the dots.
- Dot style (square, rounded, dots, classy) and corner style, as offered by
	`qr-code-styling`.
- Keep "match logo colour" and the contrast warning. Extend the warning to
	gradients (check the lighter stop) and to light-on-dark codes, which many
	scanners read poorly.
- A few built-in style presets, and "reset to plain black on white".

### 4. Size and formats

- Size presets in pixels (256, 512, 1024, 2048) and a custom value; quiet-zone
	(margin) control with a warning below 4 modules. The library takes the
	margin in pixels, so the UI converts using the module size of the current
	code.
- Download as PNG, SVG, JPEG or WebP. Copy PNG to clipboard.
- Print helper: enter a physical size and DPI, get the pixel size.
- File name: editable, defaulting to today's `<host>-qr`.

The preview stays at screen size; export renders a second instance at the
chosen size so a large export does not make the preview sluggish.

### 5. Batch

- Paste a list (one value per line) or upload a CSV with `value` and optional
	`filename` columns.
- Every row uses the current style. A table shows each row with a thumbnail
	and a validation state; invalid rows are skipped and listed.
- Export as one ZIP, built in the browser. Generation runs in chunks so the
	page stays responsive; suggest a cap of 500 rows.
- New dependency: a small ZIP writer such as `fflate` (MIT, no dependencies).
	CSV parsing for two columns can be hand-written and tested rather than
	adding a library.

### 6. Saved presets and sharing

- Save named style presets to `localStorage` (colours, style, size, format).
	Uploaded logos are stored only if the user opts in, as a downscaled data
	URL, with a size cap.
- "Copy link to these settings": style settings in the URL hash. The content
	and the logo are left out by default so links do not leak what a user typed.

### 7. Naming and defaults

- Default content becomes `https://example.com`.
- Keep "Xyian QR Studio" as the product name unless Kyle wants a neutral one;
	move the name, tagline and accent colour into one `src/constants/brand.ts`
	so a fork changes them in one place.

## Architecture changes

- **State.** Replace the single flat `QRSettings` with three slices: `content`
	(type and fields), `style` (colours, shapes, logo options), `output` (size,
	format, file name). Keep the reducer; add a versioned schema so saved
	presets survive later changes.
- **Rendering.** One `renderQr(settings, size)` function wraps
	`qr-code-styling` and returns a blob. The preview hook, the single download
	and the batch export all call it. Today the hook owns both the instance and
	the download, which batch cannot reuse.
- **UI.** Tabs or an accordion for Content, Logo, Style and Export, with the
	preview pinned beside them on desktop and above them on a phone.
- **Tests.** Encoders, the settings schema and migration, CSV parsing, file
	naming and the contrast logic as unit tests. One Playwright smoke test:
	load, type a URL, upload a logo, download, and decode the downloaded PNG to
	confirm it reads back the same URL.
- **Stack.** Unchanged: Next 16 static export, PrimeReact 10 (MIT line),
	SCSS. No Tailwind is needed for this.

## Suggested order

Each step is one PR and leaves the app shippable.

1. `renderQr` extraction and the three-slice state, with no visible change.
2. Size and format export (the smallest change with the most practical value:
	today's 320 px PNG is too small to print).
3. Logo upload as the primary path, with size and padding controls.
4. Style options: dot and corner styles, gradient, transparent background.
5. Content types.
6. Batch with ZIP export.
7. Presets and share links.
8. Playwright smoke test, then deploy.

## Decisions for Kyle

| Decision | Suggested default |
|---|---|
| Product name: keep "Xyian QR Studio" or go neutral | Keep, centralised in `brand.ts` |
| Deploy target and URL (no Netlify site exists for this repo today) | Netlify, once step 2 or 3 has landed |
| Batch size cap | 500 rows |
| Persist uploaded logos in `localStorage` | Opt-in only |
| Light and dark theme, or dark only as today | Dark only for now |

## Out of scope

- Accounts, server-side storage, analytics.
- Dynamic or trackable QR codes (short links that redirect), which need a
	backend.
- Scanning or decoding QR codes, other than inside the smoke test.
