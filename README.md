# CareLingua — Multilingual Clinic Support Platform frontend

CareLingua is the working product name used in the frontend roadmap. This project reuses the supplied React authentication and admin-RBAC UI template, while the implementation roadmap and `docs/01_DESIGN_SYSTEM.md` define the clinic product direction. Confirm the product name and trademark before launch.

## Phase delivery

This archive implements **Phase 0: Foundation** only. Existing authentication, account and admin user-management JSX screens are preserved as reusable template code; clinic-specific screens and visual redesign are deliberately scheduled for later phases.

Read in this order:

1. `docs/00_ROADMAP.md`
2. `docs/01_DESIGN_SYSTEM.md`
3. `docs/02_BACKEND_GAPS.md`
4. `docs/PHASE_0_FOUNDATION.md`
5. `docs/API_COVERAGE.md`

## Requirements

- Node.js 22 LTS recommended
- npm 10+
- FastAPI backend running locally (default `http://127.0.0.1:8000`)

## Local setup

```bash
cp .env.example .env
npm install
npm run dev
```

The app runs at `http://localhost:5173`. The Vite dev server proxies `/api/*` to `http://127.0.0.1:8000`, so the default `VITE_API_BASE_URL=/api/v1` is same-origin in development. To use another backend origin, set `BACKEND_PROXY_TARGET` before starting Vite.

## Environment

| Variable | Default | Purpose |
|---|---|---|
| `VITE_API_BASE_URL` | `/api/v1` | API base URL including version prefix |
| `VITE_DEFAULT_LOCALE` | `en` | Initial locale: `en`, `pt-BR`, `de`, `nl`, `es` |
| `VITE_AUTH_MODE` | `body` | `body` for bearer token response; `cookie` for HttpOnly refresh cookie + CSRF backend |
| `VITE_TOKEN_STORAGE` | `memory` | `memory` or `session` (body mode only) |
| `VITE_REQUEST_TIMEOUT_MS` | `20000` | API timeout |

Every `VITE_*` value is public and compiled into the browser bundle. Do not put secrets, credentials, tokens or health data in these variables.

## Quality commands

```bash
npm run lint
npm run typecheck
npm test
npm run build
npx playwright install chromium
npm run test:e2e
npm run api:types
```

`api:types` reads the live backend schema at `http://localhost:8000/openapi.json` and writes `src/api/generated/schema.d.ts`. Start the backend first. Set the URL in the npm script if your backend uses another host or port.

## Backend and safety notes

- The browser uses the shared API client. Server-side permissions remain authoritative; route guards are usability only.
- The client supports `Idempotency-Key`, `Accept-Language`, `204`, normalized API errors, `Retry-After`, single-flight token refresh and cookie-mode CSRF plumbing.
- The conversational medical chatbot is intentionally not part of this phase. Do not represent `/ai/tools` as a chat endpoint.
- Cookie mode must only be enabled after confirming the backend's cookie attributes, CSRF response shape and CORS settings.
- No production deployment or live backend integration is claimed by this source-only phase delivery.

## Existing template code

The current JSX authentication, account, dashboard and admin user/RBAC components remain in place to avoid throwing away tested work. Strict TypeScript compiler settings are in place for new foundation modules; legacy JSX is temporarily included with `allowJs` and `checkJs: false`. Later phases should migrate touched modules to TS/TSX rather than expanding the JavaScript surface.
