# Xyian QR Studio

[![CI](https://github.com/XYIAN/qr-generator/actions/workflows/ci.yml/badge.svg)](https://github.com/XYIAN/qr-generator/actions/workflows/ci.yml)

## Purpose

Xyian QR Studio is a client-side QR code generator built with Next.js.
It supports URL-based QR creation, logo branding, color customization,
preview, and PNG download. Everything runs in the browser.

## Tech Stack

- Next.js App Router
- TypeScript
- PrimeReact
- PrimeFlex
- PrimeIcons
- SCSS
- `qr-code-styling`

## Setup

Install dependencies:

```bash
npm install
```

Run in development:

```bash
npm run dev
```

Create a production/static build:

```bash
npm run build
```

Netlify build command (same output, explicit script):

```bash
npm run build:netlify
```

## Add Logos to `public/logos`

1. Place logo files in `public/logos` (PNG or SVG).
2. Add each new logo path to `src/constants/logoOptions.ts`.
3. Use public paths such as:
	- `/logos/your-logo.png`
	- `/logos/diamond-mark.svg`

The app intentionally uses a constant list for logo choices and does not
dynamically read the folder. The two bundled files (`diamond-mark.svg`,
`ring-mark.svg`) are neutral sample marks; you can also upload a logo in the app
without adding it to the repo.

## Netlify Deployment Notes

- This project is configured for static export via `next.config.ts`:
	- `output: 'export'`
	- `images.unoptimized: true`
- Build output is generated in the `out` directory.
- In Netlify, set:
	- Build command: `npm run build:netlify`
	- Publish directory: `out`
- No API routes or Netlify functions are required for this app.
