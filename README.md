# Xyian QR Studio

[![CI](https://github.com/XYIAN/qr-generator/actions/workflows/ci.yml/badge.svg)](https://github.com/XYIAN/qr-generator/actions/workflows/ci.yml)

A QR code generator for anyone, for any brand or none, that runs entirely in
the browser. Choose what the code opens, drop in your own logo, style it, and
export one code or a few hundred. Nothing you type or upload leaves your
browser: the app is a static site with no server, API routes, accounts or
tracking.

![Xyian QR Studio: content, logo and style settings on the left, a live preview with a logo and gradient on the right](docs/screenshot.jpg)

## Features

**Content.** A "What should it open?" menu: a website, plain text, a Wi-Fi
network, an email, a phone call, a text message or a contact card (vCard 3.0).
Each has its own small form and its own validation. A live readout shows how
many bytes the content uses and how big the code will be, and warns before it
gets too dense or too long. Text in any script, and emoji, is encoded as UTF-8
so it scans back exactly.

**Logo.** Drag and drop, paste or pick a PNG, JPEG, WebP or SVG (up to 2 MB),
or try one of the two sample marks. Large images are scaled down first.
Uploaded SVGs are only ever drawn as images, never inlined, so scripts in them
cannot run. Set the logo's size, its padding, and whether the dots behind it
are cleared. Error correction goes up to H whenever a logo is shown.

**Style.** Dot, corner-frame and corner-centre shapes; foreground and
background colours; an optional two-stop gradient; a transparent background;
five presets and a one-click reset to plain black on white. A scan check warns
about low contrast (judging a gradient by its weakest colour), light dots on a
dark background, and transparent codes.

**Export.** 256 to 4096 px, as PNG, SVG, JPEG or WebP, with a quiet zone set
in modules (warning below the standard 4). Copy the PNG to the clipboard, work
out the pixel size for a print size and DPI, and name the file. The preview
stays at screen size; downloads are drawn separately at full size.

**Batch.** Paste a list or open a CSV (`value` and optional `filename`
columns) and download up to 500 codes as one ZIP, built in the browser, each
in the current style. Invalid rows are listed and skipped.

**Saved styles and links.** Save named presets in this browser (an uploaded
logo only if you tick the box), or copy a link that carries the style. Neither
ever stores what the code says, and links never carry an uploaded logo.

## Tech stack

- Next.js 16 (App Router, static export) and React 19
- TypeScript
- PrimeReact 10, PrimeFlex, PrimeIcons
- SCSS
- [`qr-code-styling`](https://github.com/kozakdenys/qr-code-styling) to draw
	codes, [`qrcode-generator`](https://github.com/kazuhikoarase/qrcode-generator)
	to size them, [`fflate`](https://github.com/101arrowz/fflate) for ZIPs
- Vitest for unit tests, Playwright for an end-to-end smoke test

## Requirements

Node 24 or newer. The repo pins Node 26 in `.nvmrc` (`nvm use`), and CI and
Netlify build on the same version.

## Getting started

```bash
npm install
```

```bash
npm run dev
```

Then open http://localhost:3000.

## Scripts

| Script | What it does |
|---|---|
| `npm run dev` | Start the development server |
| `npm run build` | Static production build into `out/` |
| `npm run build:netlify` | Same build, named for Netlify |
| `npm run start` | Not used by the static export; serve `out/` with any static file server instead |
| `npm run lint` | ESLint |
| `npm run typecheck` | `tsc --noEmit` |
| `npm test` | Unit tests (Vitest), single run |
| `npm run test:watch` | Unit tests in watch mode |
| `npm run test:e2e` | Playwright smoke test against `out/` (run `npm run build` first; uses your installed Google Chrome) |

## Project layout

```
src/app/                  Next.js entry (layout, page)
src/components/qrStudio/  The studio UI: content, logo, style, batch, presets, preview, export
src/batch/                CSV and list parsing, ZIP export
src/qr/                   Settings to qr-code-styling options, rendering, sizing, quiet zone
src/state/                Settings schema and migration, reducer, presets, share links
src/utils/encoders/       One pure encoder per content type
src/utils/                URL, colour, logo, file and export helpers
src/constants/            Defaults, brand, style presets, sample logos
e2e/                      Playwright smoke test and a tiny static server
public/logos/             Sample marks
```

Unit tests sit next to the code they cover (`*.test.ts`). The smoke test
types a URL, uploads a logo, downloads the PNG and decodes it with
[jsQR](https://github.com/cozmo/jsQR) to check it reads back the same URL; a
second test does the same with non-Latin text.

## Rebranding

The product name, tagline, page description and accent colour all live in
`src/constants/brand.ts`. Change them there to make the tool your own; nothing
else in the app names a brand or a site.

## Bundled logos

The two files in `public/logos` (`diamond-mark.svg`, `ring-mark.svg`) are
neutral sample marks, offered as "Or try an example". To bundle your own:

1. Place the file in `public/logos` (PNG or SVG).
2. Add it to `src/constants/logoOptions.ts` with its public path, such as
	`/logos/your-logo.png`.

The list is a constant; the app does not read the folder at runtime. Most
people will simply upload their logo in the app.

## Deployment

The app is a static export (`output: 'export'` and `images.unoptimized: true`
in `next.config.ts`), so `npm run build` writes a plain site to `out/` that any
static host can serve.

`netlify.toml` sets the build command, publish directory and Node version for
Netlify. The project is not deployed anywhere at the moment.

## License

[MIT](LICENSE)
