# External Integrations

**Analysis Date:** 2026-05-22

## Overview: Purely Client-Side Application

This application has **no backend, no server-side logic, and no external integrations of any kind.** All computation runs entirely in the user's browser using locally defined data and pure TypeScript functions. The footer copy in `app/page.tsx` explicitly confirms this design intent:

> "所有換算都在你的裝置上即時完成，不會上傳任何資料。"
> (All conversions are completed instantly on your device; no data is uploaded.)

## APIs & External Services

**None.** No HTTP requests are made at runtime. No external API clients or SDKs are installed.

## Data Storage

**Databases:** None — no database client, ORM, or persistent storage of any kind.

**File Storage:** None — local filesystem only (build artifacts).

**Caching:** None — Next.js default cache headers apply, but no explicit caching layer is configured.

## Authentication & Identity

**Auth Provider:** None — the application has no user accounts, login flows, sessions, or tokens.

## Monitoring & Observability

**Error Tracking:** None — no Sentry, Datadog, or equivalent SDK installed.

**Logs:** Browser console only (no structured logging library).

## CI/CD & Deployment

**Hosting:** Not specified — the project is deployable to any Next.js-compatible host (Vercel, Netlify, etc.) but no deployment config files (e.g., `vercel.json`, `netlify.toml`) are present in the repository.

**CI Pipeline:** None — no GitHub Actions, CircleCI, or other CI configuration files are present.

## Environment Configuration

**Required env vars:** None. The application runs with zero environment variable dependencies.

**Secrets:** None. The only "external" value (USD/TWD exchange rate) is a hardcoded constant in `lib/conversions.ts` (`USD_TWD_RATE = 32.5`) with an inline comment indicating it should be updated manually when refreshed.

## Webhooks & Callbacks

**Incoming:** None.

**Outgoing:** None.

## Static Data Model

All conversion data is defined statically in `lib/conversions.ts`. Categories and conversions are exported as a plain TypeScript array (`categories: Category[]`). No network fetch is ever performed to populate this data. Adding new unit types means editing that single file — no API, CMS, or database update is needed.

---

*Integration audit: 2026-05-22*
