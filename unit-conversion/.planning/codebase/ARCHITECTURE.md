# Architecture

**Analysis Date:** 2026-05-22

## System Overview

```text
┌─────────────────────────────────────────────────────────────┐
│                    Browser (Client-Side)                     │
│                                                              │
│   ┌──────────────────────────────────────────────────────┐  │
│   │              app/page.tsx  (Orchestrator)             │  │
│   │  React state: direction, categoryId, conversionId,    │  │
│   │               rawValue                                │  │
│   └───────┬──────────┬──────────────┬────────────────────┘  │
│           │          │              │                         │
│           ▼          ▼              ▼                         │
│   ┌───────────┐ ┌──────────┐ ┌──────────────────────────┐   │
│   │StepIndicat│ │Direction │ │UnitTypeSelector /          │   │
│   │   or      │ │Selector  │ │ConversionInput /           │   │
│   │`components│ │`component│ │ConversionResult            │   │
│   │/StepIndic-│ │s/Convers-│ │`components/...tsx`         │   │
│   │ator.tsx`  │ │ionDirect-│ │                            │   │
│   │           │ │ionSelect-│ │                            │   │
│   │           │ │or.tsx`   │ │                            │   │
│   └───────────┘ └──────────┘ └────────────┬───────────────┘  │
│                                            │                  │
│                                            ▼                  │
│                  ┌─────────────────────────────────────────┐  │
│                  │         lib/conversions.ts               │  │
│                  │  Pure functions + static data only       │  │
│                  │  convert(), formatNumber(), categories[] │  │
│                  └─────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
                           (No network calls)
```

## Component Responsibilities

| Component | Responsibility | File |
|-----------|----------------|------|
| `Home` (page) | Global state orchestrator; derives step and renders the correct step component | `app/page.tsx` |
| `StepIndicator` | Renders 3-step breadcrumb; allows clicking back to earlier steps | `components/StepIndicator.tsx` |
| `ConversionDirectionSelector` | Step 1 — user picks US-to-TW or TW-to-US | `components/ConversionDirectionSelector.tsx` |
| `UnitTypeSelector` | Step 2 — user picks a unit category (currency, temperature, length, etc.) | `components/UnitTypeSelector.tsx` |
| `ConversionInput` | Step 3 (input half) — selects specific conversion within category, accepts numeric input, offers sample values | `components/ConversionInput.tsx` |
| `ConversionResult` | Step 3 (result half) — shows converted value, formula reference, and Taiwanese-friendly context note | `components/ConversionResult.tsx` |
| `conversions` module | All conversion data (types, constants, category/conversion definitions) and pure utility functions | `lib/conversions.ts` |

## Pattern Overview

**Overall:** Single-page client-side app with a linear wizard UI driven by derived state.

**Key Characteristics:**
- All state lives in a single React component (`app/page.tsx`) — no global store (Redux, Zustand, Context) used
- Step progression is derived, not stored: `step = !direction ? 1 : !category ? 2 : 3`
- All components mark themselves `"use client"` — Next.js App Router is used for metadata/layout only; there is no server component business logic
- Conversion logic is a pure function module (`lib/conversions.ts`) with zero React dependencies — easily portable or testable
- Affine relation model: each conversion is defined once as `twValue = a * usValue + b`; both directions are computed from the same coefficients

## Layers

**App Layer:**
- Purpose: Next.js shell — metadata, viewport config, root HTML, global CSS
- Location: `app/`
- Contains: `layout.tsx` (metadata/viewport export, root HTML wrapper), `page.tsx` (wizard orchestrator), `globals.css` (Tailwind directives + base font stack)
- Depends on: `components/`, `lib/conversions.ts`
- Used by: Next.js build pipeline

**Component Layer:**
- Purpose: Stateless (or UI-local) presentational components; receive all data via props
- Location: `components/`
- Contains: Five `.tsx` files, each implementing one step or structural element
- Depends on: `lib/conversions.ts` (types and utility functions only)
- Used by: `app/page.tsx`

**Logic Layer:**
- Purpose: All domain logic — conversion definitions, type declarations, math functions, formatting
- Location: `lib/conversions.ts`
- Contains: `Direction`, `Unit`, `Conversion`, `Category` types; `convert()`, `formatNumber()`, `formatFactor()`, `toInputString()`, `formatAmount()`, `getReference()`, `inputUnitOf()`, `outputUnitOf()`; exported `categories` array
- Depends on: Nothing (pure TypeScript, no imports)
- Used by: `app/page.tsx` and all components in `components/`

## Data Flow

### Primary User Flow (3-step wizard)

1. User arrives at root route (`/`) — `app/page.tsx` renders with all state null
2. Step 1: `ConversionDirectionSelector` fires `onSelect(direction)` → `setDirection()` in page state
3. Step 2: `UnitTypeSelector` fires `onSelect(categoryId)` → `selectCategory()` in page, which also auto-sets `conversionId` to first in category
4. Step 3a: `ConversionInput` fires `onValueChange(rawValue)` → `setRawValue()` in page; may also fire `onConversionChange(id)` or `onToggleDirection()`
5. Step 3b: When `hasInput` is true, `ConversionResult` is rendered; it calls `convert(conversion, inputValue, direction)` directly from `lib/conversions.ts` and renders the formatted result — no state update occurs for the result itself

### Direction Toggle Flow

1. User clicks "swap direction" in `ConversionInput`
2. `toggleDirection()` in `app/page.tsx` is called
3. If `hasInput`, the current result is converted via `convert()` and `toInputString()` to become the new `rawValue` (value is preserved across direction flip)
4. `direction` state flips between `"us-to-tw"` and `"tw-to-us"`

### Back-navigation Flow

1. User clicks a completed step in `StepIndicator`
2. `goToStep(n)` clears all state at and after step `n`:
   - Step 1: clears `direction`, `categoryId`, `conversionId`
   - Step 2: clears `categoryId`, `conversionId`

**State Management:**
- Four `useState` hooks in `app/page.tsx`: `direction`, `categoryId`, `conversionId`, `rawValue`
- All derived values (category object, conversion object, step number, hasInput) are computed inline during render — no `useMemo`

## Key Abstractions

**`Conversion` type:**
- Purpose: Single source of truth for a unit pair. Encodes both directions mathematically via `a` (factor) and `b` (offset), plus display data (`us`, `tw` units), sample values (`examples`), optional formula text, and a `note()` function
- Examples: `lib/conversions.ts` lines 23–40
- Pattern: Affine relation — `twValue = a * usValue + b`; reverse computed as `(value - b) / a`

**`Category` type:**
- Purpose: Groups one or more related `Conversion` objects under a display label, icon, and description
- Examples: `lib/conversions.ts` — `categories` array exported at line 290
- Pattern: Plain TypeScript object array; no class inheritance

**`convert()` function:**
- Purpose: Single math operation used everywhere a conversion result is needed
- Location: `lib/conversions.ts` line 63
- Signature: `convert(conversion: Conversion, value: number, direction: Direction): number`

## Entry Points

**Root route:**
- Location: `app/page.tsx`
- Triggers: Any browser request to `/`
- Responsibilities: Owns all wizard state; orchestrates which step component to render; delegates all display logic to child components and all math to `lib/conversions.ts`

**Next.js layout:**
- Location: `app/layout.tsx`
- Triggers: Every route (wraps `page.tsx`)
- Responsibilities: Declares `<html lang="zh-Hant-TW">`, exports `metadata` and `viewport` for SEO and PWA/mobile meta tags

## Architectural Constraints

- **No server state:** This is a client-only app wrapped in Next.js. All `"use client"` components; no `async` server components fetch data
- **Single state owner:** All mutable state lives exclusively in `app/page.tsx` — components are controlled and receive data via props only
- **Global state:** None — no module-level singletons beyond the static `categories` data array in `lib/conversions.ts`
- **Circular imports:** None — the dependency graph is strictly one-way: `app/page.tsx` → `components/*` → `lib/conversions.ts`
- **Exchange rate:** `USD_TWD_RATE` is a hardcoded constant in `lib/conversions.ts`; there is no live rate feed

## Anti-Patterns

### Bypassing the lib layer in components

**What happens:** A component computes conversion math inline rather than calling `convert()` or formatting helpers from `lib/conversions.ts`.
**Why it's wrong:** Duplicates the affine math, risks inconsistency with direction handling, and breaks the single-source-of-truth design.
**Do this instead:** Always call `convert(conversion, value, direction)` from `lib/conversions.ts`; use `formatNumber()` / `formatAmount()` for display.

### Adding state to child components

**What happens:** A component introduces its own `useState` for wizard-level state (direction, category, conversion selection).
**Why it's wrong:** The wizard relies on a single state owner in `app/page.tsx` to correctly reset downstream state when the user navigates back.
**Do this instead:** Pass callbacks up; let `app/page.tsx` own all wizard state transitions.

## Error Handling

**Strategy:** Graceful no-op — the app validates input before rendering results.

**Patterns:**
- `hasInput` guard in `app/page.tsx` prevents `ConversionResult` from rendering until input is a valid finite number
- `formatNumber()` returns `"—"` for non-finite values (`lib/conversions.ts` line 100)
- `toInputString()` returns `""` for non-finite results (`lib/conversions.ts` line 127)
- Input field only accepts characters matching `/^-?\d*\.?\d*$/` (validated in `ConversionInput.tsx`)

## Cross-Cutting Concerns

**Localization:** UI text is Chinese Traditional throughout. Number formatting uses `"zh-TW"` locale via `toLocaleString()`. The `<html>` tag is `lang="zh-Hant-TW"`. Font stack includes `"PingFang TC"`, `"Noto Sans TC"`, `"Microsoft JhengHei"` for CJK rendering.
**Validation:** Input sanitization is in `ConversionInput.tsx`; result validity is checked in `app/page.tsx`.
**Logging:** None.
**Authentication:** None.

---

*Architecture analysis: 2026-05-22*
