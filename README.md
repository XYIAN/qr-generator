# Xyian QR Studio

[![CI](https://github.com/XYIAN/qr-generator/actions/workflows/ci.yml/badge.svg)](https://github.com/XYIAN/qr-generator/actions/workflows/ci.yml)

A QR code generator that runs entirely in the browser. Paste a URL, optionally
put a logo in the middle, pick colours, and download a PNG. Nothing is uploaded:
the app is a static export with no server, API routes or tracking.

![Xyian QR Studio: settings on the left, live QR preview with a logo on the right](docs/screenshot.jpg)

## Features

- Live preview that updates as you type.
- URL check with a one-click `https://` prefix.
- Logo in the centre of the code: pick a bundled sample mark or upload your own
	image. An uploaded logo stays in the browser.
- Foreground and background colours, with a warning when contrast is too low
	to scan reliably.
- Optional "match logo colour", which samples the logo and uses its dominant
	colour for the code.
- PNG download named after the destination host (for example `example-qr.png`).
- Error correction is raised to level H when a logo is used.

## Tech stack

- Next.js 16 (App Router, static export) and React 19
- TypeScript
- PrimeReact 10, PrimeFlex, PrimeIcons
- SCSS
- [`qr-code-styling`](https://github.com/kozakdenys/qr-code-styling)
- Vitest for unit tests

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

## Project layout

```
src/app/                  Next.js entry (layout, page)
src/components/qrStudio/  The studio UI: form, colour controls, logo selector, preview, download
src/hooks/                QR rendering (qr-code-styling) and logo colour detection
src/utils/                URL, colour and file helpers, with tests alongside
src/constants/            Default settings and the bundled logo list
public/logos/             Bundled sample marks
```

## Rebranding

The product name, tagline, page description and accent colour all live in
`src/constants/brand.ts`. Change them there to make the tool your own; nothing
else in the app names a brand or a site.

## Bundled logos

The two files in `public/logos` (`diamond-mark.svg`, `ring-mark.svg`) are
neutral sample marks. To bundle your own:

1. Place the file in `public/logos` (PNG or SVG).
2. Add it to `src/constants/logoOptions.ts` with its public path, such as
	`/logos/your-logo.png`.

The list is a constant; the app does not read the folder at runtime. You can
also upload a logo in the app without adding it to the repo.

## Deployment

The app is a static export (`output: 'export'` and `images.unoptimized: true`
in `next.config.ts`), so `npm run build` writes a plain site to `out/` that any
static host can serve.

`netlify.toml` sets the build command, publish directory and Node version for
Netlify. The project is not deployed anywhere at the moment.

## License

[MIT](LICENSE)
