# Technology Stack

**Analysis Date:** 2026-05-22

## Languages

**Primary:**
- TypeScript 5.7 — all source files (`app/`, `components/`, `lib/`, `tailwind.config.ts`)

**Secondary:**
- CSS — global styles only (`app/globals.css`)

## Runtime

**Environment:**
- Node.js (version not pinned; no `.nvmrc` or `.node-version` detected)

**Package Manager:**
- npm
- Lockfile: `package-lock.json` (present)

## Frameworks

**Core:**
- Next.js ^15.1.0 — App Router, SSR shell + client-side rendering via `"use client"` directive on every interactive component
- React ^19.0.0 — UI rendering
- React DOM ^19.0.0 — DOM bindings

**Testing:**
- None — no test framework is installed or configured

**Build/Dev:**
- Next.js CLI (`next dev` / `next build` / `next start`) — defined in `package.json` scripts
- TypeScript compiler — type-checking only (`noEmit: true` in `tsconfig.json`)
- PostCSS ^8.4.49 — CSS processing (`postcss.config.mjs`)
- Autoprefixer ^10.4.20 — vendor-prefix injection via PostCSS
- Tailwind CSS ^3.4.17 — utility-first styling (`tailwind.config.ts`)

## Key Dependencies

**Critical:**
- `next` ^15.1.0 — framework, routing, build pipeline, and metadata API
- `react` / `react-dom` ^19.0.0 — rendering layer

**Infrastructure:**
- `tailwindcss` ^3.4.17 — all styling is done through Tailwind utility classes; no CSS modules or styled-components
- `autoprefixer` — required PostCSS plugin alongside Tailwind

**Type Definitions (devDependencies):**
- `@types/node` ^22.10.0
- `@types/react` ^19.0.0
- `@types/react-dom` ^19.0.0

## Configuration

**Environment:**
- No environment variables are required for runtime operation
- The app is fully self-contained; the only "configurable" value is the static USD/TWD exchange rate constant at the top of `lib/conversions.ts` (`USD_TWD_RATE = 32.5`)
- `.env*` files are gitignored but none are used at runtime

**TypeScript:**
- Config: `tsconfig.json`
- Strict mode enabled (`"strict": true`)
- Path alias `@/*` maps to project root (e.g., `@/lib/conversions`)
- Target: ES2017; module resolution: bundler (Next.js-compatible)

**Build:**
- `next.config.mjs` — minimal config, no customizations (`const nextConfig = {}`)
- `tailwind.config.ts` — scans `./app/**` and `./components/**` for class usage; no theme extensions or plugins
- `postcss.config.mjs` — registers `tailwindcss` and `autoprefixer` plugins

## Platform Requirements

**Development:**
- Node.js + npm
- Run `npm install` then `npm run dev` (starts Next.js dev server)

**Production:**
- Standard Next.js deployment target (Vercel, or any Node.js host)
- `npm run build` produces `.next/` output; `npm run start` serves it
- No server-side logic exists; the app could also be exported as a static site with minimal Next.js config changes

---

*Stack analysis: 2026-05-22*
