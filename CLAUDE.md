# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

Next.js 16 frontend for Localepack AI. Runs on port 3001 and communicates with the `api-localepack-ai` backend.

## Commands

```bash
npm run dev           # Dev server on port 3001 (Turbopack)
npm run build         # Production build
npm run test          # Unit tests (Vitest, files in test/**/*.test.{ts,tsx})
npm run test:cov # With coverage
npm run test:e2e      # Playwright E2E (Chromium; run `npx playwright install chromium` once)
npm run lint:check    # tsc + ESLint + Prettier + Stylelint
npm run lint:fix      # Auto-fix all linters
```

## Architecture

**Routing**: App Router with `[locale]` segment (next-intl). Currently only `en`. Route groups: `(login)` and `(dashboard)`.

**`proxy.ts`** (Next.js 16 middleware): protects `/dashboard` routes by checking the `accessToken` cookie; delegates to next-intl's `createMiddleware` for i18n.

**API client layer** (`lib/api/`):

- `orders.ts` — All order-flow API calls (upload, checkout, status polling, download). Uses `localepack_session_token` prefixed keys in localStorage for order-scoped session tokens.
- `auth.ts` / `users.ts` — Auth and user management API methods.
- `server.ts` — Server-side utilities for Server Components/Actions.
- `client.ts` — **Deprecated**: unused in the live application. Auth flows use the anonymous session pattern via `orders.ts`.

**State**: SWR (`lib/hooks/`) for data fetching. `use-auth.ts` for auth state, `use-translations-status.ts` for polling translation progress.

**Session management** (`lib/session/`): `SessionContext.tsx` provides order UUID + session token to the upload/checkout flow.

**i18n**: next-intl with `i18n/routing.ts` and `messages/en.json`. Only English currently; `localePrefix: "as-needed"`.

**UI**: shadcn/ui components in `components/ui/`, feature components in `components/landing/`, `components/nextjs/`, `components/providers/`, `components/shared/`.

**E2E tests**: Playwright in `e2e/`, Chromium only, mocked API (no live backend required).

## Key env vars

```bash
NEXT_PUBLIC_API_URL=http://localhost:3000   # Backend API
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=...
STRIPE_SECRET_KEY=...
STRIPE_WEBHOOK_SECRET=...
BASE_URL=http://localhost:3001
```
