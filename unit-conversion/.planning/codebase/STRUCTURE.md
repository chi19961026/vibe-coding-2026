# Codebase Structure

**Analysis Date:** 2026-05-22

## Directory Layout

```
unit-conversion/                  # Project root
├── app/                          # Next.js App Router — routes and global styles
│   ├── globals.css               # Tailwind directives + base font/body styles
│   ├── layout.tsx                # Root layout: metadata, viewport, <html> wrapper
│   └── page.tsx                  # Only route (/): wizard state orchestrator
├── components/                   # Controlled UI components (all "use client")
│   ├── ConversionDirectionSelector.tsx  # Step 1: direction picker
│   ├── ConversionInput.tsx              # Step 3: unit selector + numeric input
│   ├── ConversionResult.tsx             # Step 3: result, formula, context note
│   ├── StepIndicator.tsx                # Breadcrumb / back-navigation strip
│   └── UnitTypeSelector.tsx             # Step 2: category picker
├── lib/                          # Domain logic — no React dependencies
│   └── conversions.ts            # All types, conversion data, and pure math functions
├── .planning/                    # GSD planning artifacts (not shipped)
│   └── codebase/                 # Codebase map documents
├── .gitignore
├── next-env.d.ts                 # Auto-generated Next.js TypeScript types (gitignored)
├── next.config.mjs               # Next.js config (empty defaults)
├── package.json                  # Dependencies and npm scripts
├── package-lock.json             # Lockfile
├── postcss.config.mjs            # PostCSS: tailwindcss + autoprefixer
├── README.md
├── tailwind.config.ts            # Tailwind content paths (app/, components/)
└── tsconfig.json                 # TypeScript config (strict, ES2017, @/* alias)
```

## Directory Purposes

**`app/`:**
- Purpose: Next.js App Router entry. Contains the single page route and the root layout.
- Contains: One route (`page.tsx`), one layout (`layout.tsx`), one global CSS file
- Key files: `app/page.tsx` (wizard orchestrator), `app/layout.tsx` (metadata + HTML root)

**`components/`:**
- Purpose: Reusable, controlled React components. Each renders one distinct UI area.
- Contains: Five `.tsx` files, all marked `"use client"`, all receiving props from `app/page.tsx`
- Key files: `components/ConversionInput.tsx` (most complex component), `components/ConversionResult.tsx`

**`lib/`:**
- Purpose: Pure TypeScript domain logic with no framework dependencies.
- Contains: Single file `conversions.ts` — types, constants, data, and utility functions
- Key files: `lib/conversions.ts` (only file — do not split without good reason; cohesion is intentional)

**`.planning/codebase/`:**
- Purpose: GSD codebase map documents for use by plan and execute commands
- Generated: Yes (by `/gsd:map-codebase`)
- Committed: Up to the team

## Key File Locations

**Entry Points:**
- `app/page.tsx`: The only page route; owns all wizard state
- `app/layout.tsx`: Root layout; exports Next.js `metadata` and `viewport`

**Configuration:**
- `tsconfig.json`: TypeScript compiler options; defines `@/*` path alias
- `tailwind.config.ts`: Tailwind content scan paths
- `next.config.mjs`: Next.js runtime config (currently empty)
- `postcss.config.mjs`: PostCSS plugin chain

**Core Logic:**
- `lib/conversions.ts`: All conversion types, constants, category/conversion data, and math/formatting functions — the single source of truth for every unit in the app

**Styling:**
- `app/globals.css`: Global Tailwind directives; base body font stack for CJK support

## Naming Conventions

**Files:**
- React components: `PascalCase.tsx` (e.g., `ConversionResult.tsx`, `StepIndicator.tsx`)
- Non-component TypeScript modules: `camelCase.ts` (e.g., `conversions.ts`)
- Next.js special files: `lowercase.tsx` / `lowercase.css` (e.g., `page.tsx`, `layout.tsx`, `globals.css`)
- Config files: framework convention (e.g., `next.config.mjs`, `tailwind.config.ts`, `postcss.config.mjs`)

**Directories:**
- Lowercase, singular: `app/`, `components/`, `lib/`

**Exports:**
- Named exports for all components (e.g., `export function ConversionResult(...)`)
- Default export for Next.js page/layout files (e.g., `export default function Home()`)
- Named exports for all `lib/conversions.ts` symbols; no default export from that module

**TypeScript identifiers:**
- Types: `PascalCase` (`Direction`, `Conversion`, `Category`, `Unit`)
- Functions: `camelCase` (`convert`, `formatNumber`, `getReference`)
- Constants: `SCREAMING_SNAKE_CASE` for module-level numeric constants (`KM_PER_MILE`, `USD_TWD_RATE`, `L_PER_GALLON`)
- Local conversion objects: `camelCase` (`temperature`, `poundKg`, `squareFeet`)

## Where to Add New Code

**New unit category (e.g., speed, cooking):**
- Define conversion object(s) in `lib/conversions.ts` following the `Conversion` type
- Add a new `Category` entry to the `categories` array at the bottom of `lib/conversions.ts`
- No component changes needed — `UnitTypeSelector` and `ConversionInput` render dynamically from the data

**New route or page:**
- Create `app/<route-name>/page.tsx` following Next.js App Router conventions
- Add any route-specific layout as `app/<route-name>/layout.tsx` if needed

**New UI component:**
- Add `components/MyComponent.tsx` with a named export
- Mark `"use client"` at the top if the component uses hooks or browser APIs
- Import types from `@/lib/conversions` as needed (never duplicate type definitions)

**New utility function:**
- Add to `lib/conversions.ts` if conversion/formatting related
- Create `lib/<name>.ts` for unrelated utilities (no such file currently exists)

**Shared styles:**
- Add Tailwind utility classes inline (preferred)
- Global overrides go in `app/globals.css`

## Special Directories

**`node_modules/`:**
- Purpose: npm package installations
- Generated: Yes
- Committed: No (gitignored)

**`.next/`:**
- Purpose: Next.js build output and dev-server cache
- Generated: Yes
- Committed: No (gitignored)

**`.planning/`:**
- Purpose: GSD planning artifacts (`codebase/`, phase docs, etc.)
- Generated: Yes (by GSD commands)
- Committed: Optional / team decision

---

*Structure analysis: 2026-05-22*
