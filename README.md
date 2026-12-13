# R// Digital Identity

Ricky Joe Sanglay’s developer portfolio and independent digital identity. The Tokyo Noir design pairs a pink-accented editorial masthead with a project index inspired by Tokyo streetwear and cyber-brutalist design.

**Status: In Development.** The index features R// Digital Identity and Pasabuy, a planned shopper-assisted purchasing concept.

## What’s implemented

- A responsive project register with shareable project anchors, explicit status labels, and GitHub contact.
- Original SVG artwork, local typefaces, and CSS motion with reduced-motion support.
- Semantic headings, keyboard navigation, a skip link, and visible focus indicators.
- Static-first pages and social metadata, with no database or account required.

## Stack

Next.js App Router, TypeScript, Tailwind CSS, Lucide React, and Playwright. Use Node.js **26.x** and npm **11**.

## Run locally

```powershell
npm ci --ignore-scripts
npm run dev
```

Open http://127.0.0.1:3000.

```powershell
npm run lint
npm run typecheck
npm run build
npm test
```

To serve the production build locally, run `npm start` after `npm run build`. Browser tests start a separate local production server on port 4173. If the pinned Chromium binary is missing, install it with the project-local Playwright CLI.

```powershell
.\node_modules\.bin\playwright.cmd install chromium
```

Set `R_NOIR_CROSS_BROWSER=1` before `npm test` to include installed Firefox and WebKit. Screenshots are stored under the ignored `output/playwright/` directory.

## Project structure

```text
src/app/         Routes, layout, styles, and metadata
src/components/ Portfolio and project-index components
src/content/    Typed portfolio data
src/config/     Publication settings
public/media/   Original illustrations
tests/          Browser regressions and optional local profiling
```

Local and preview builds use `noindex`. Indexing requires an approved HTTPS origin set in the production environment.

## Attribution

Directed by Ricky Joe Sanglay with AI-assisted implementation. Font licenses accompany the assets in `src/app/fonts/`. See [third-party notices](docs/THIRD_PARTY_NOTICES.md) for the icon license and attribution.
