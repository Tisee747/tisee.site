# tisee.site

Personal portfolio website for Tisee, built with Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4, and Framer Motion.

Live site: [tisee.site](https://tisee.site)

## Highlights

- **Portfolio & Experience (`/`)**: Minimal editorial overview of background, internship experience, technical stack, selected projects, and direct contact links.
- **Project Archive (`/projects`)**: Filterable showcase covering AI/ML, backend, fullstack, web, and mobile work with repository and live demo links.
- **Bit Companion & Hidden Arcade (`/play`)**: An interactive pixel-art cat guide (`Bit`) that accompanies visitors through each section and opens a standalone dark-mode Arcade featuring playable HTML5 games built by Tisee, complete with a cover-flow game selector, responsive fullscreen framing, and toggleable CC0 background music.
- **Security & Performance**: Static prerendering across all routes, scoped Content Security Policy headers (with isolated frame headers for `/games/*`), `COOP`/`CORP` protection, AVIF/WebP image delivery, and CDN cache tuning in `next.config.ts`.

## Tech Stack

- **Framework**: Next.js 16 (Turbopack, App Router), React 19, TypeScript 5
- **Styling & Motion**: Tailwind CSS 4, Framer Motion
- **Deployment**: Vercel

## Project Structure

```text
.
|-- public/
|   |-- audio/              # CC0 Arcade background music (OGG + MP3)
|   |-- games/              # Standalone playable HTML5 games
|   |-- images/             # Project previews, journey photos, Bit sprites, and icons
|   `-- resume.pdf          # Public resume PDF
|-- src/
|   |-- app/                # Next.js App Router pages (/, /projects, /play)
|   |-- components/         # UI sections, Bit companion, Arcade hub, and portal transitions
|   |-- data/               # Portfolio experience, project archive, and Arcade game catalog
|   `-- types/              # Shared TypeScript definitions
`-- next.config.ts          # Security headers, CSP policies, and asset cache rules
```

## Local Development

Requirements: Node.js 20+ and npm.

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Verification

```bash
npm run lint
npx tsc --noEmit
npm run build
```

### Browser regression tests

After `npm run build`, run `npx playwright install chromium firefox webkit` once
and `npm run test:e2e`. The tests start a local production server on port 3210.
They cover portfolio navigation, archive filters, game controls, fullscreen,
and fallback behavior when browser features are unavailable. External game
media is blocked during these tests. Hardware performance and audio still need
real-device checks.

## Audio Attribution

Arcade background music ("Stage Select") by Juhani Junkala, licensed under CC0 1.0 Universal (Public Domain).
