# Phase 0: Foundation

**Goal:** a typed, tested foundation that can communicate with the FastAPI backend without inventing API contracts.

## Delivered in this implementation

- [x] Added TypeScript 5 strict compiler configuration. Existing JSX feature code is retained with `allowJs` / `checkJs: false` for a safe phased migration; new foundation contracts and tooling are TypeScript. Convert feature modules to TS/TSX and enable `checkJs` incrementally in later phases.
- [x] Added `.env.example` with `VITE_API_BASE_URL` and `VITE_DEFAULT_LOCALE`; all Vite variables are public and must contain no secrets.
- [x] Added Vite `/api` development proxy (default backend `http://127.0.0.1:8001`, override with `BACKEND_PROXY_TARGET`).
- [x] Added `api:types` generation from the running backend `/openapi.json`; generated types are intentionally not fabricated.
- [x] Extended the shared API client with `Accept-Language`, optional `Idempotency-Key`, cookie credentials and CSRF header support, 204 handling, normalized `ApiError`, `Retry-After`, and single-flight refresh.
- [x] Preserved body-token development mode and added cookie-mode request/refresh plumbing. Cookie mode requires the backend's CSRF endpoint to return `csrf_token` or `token`, and the backend must set the refresh cookie.
- [x] Configured TanStack Query to avoid retries for 4xx responses and all mutations.
- [x] Added i18next resources for `en`, `pt-BR`, `de`, `nl`, and `es`.
- [x] Added Vitest, Testing Library, MSW setup, Playwright config and a CI workflow for lint, typecheck, unit tests, build and browser tests.
- [x] Added typed health endpoint contracts and liveness/readiness calls.

## Environment

Copy `.env.example` to `.env`:

```env
VITE_API_BASE_URL=/api/v1
VITE_DEFAULT_LOCALE=en
VITE_AUTH_MODE=body
VITE_TOKEN_STORAGE=memory
VITE_REQUEST_TIMEOUT_MS=20000
BACKEND_PROXY_TARGET=http://127.0.0.1:8001
```

Use `VITE_AUTH_MODE=body` for local development. Use `cookie` only when the backend is configured for HttpOnly refresh cookies and CSRF protection. Never store access tokens, refresh tokens, credentials, or clinic/health data in `localStorage`.

## Commands

```bash
npm install
npm run dev
npm run lint
npm run typecheck
npm test
npm run build
npx playwright install chromium
npm run test:e2e
npm run api:types
```

`api:types` requires the backend to be running and reachable at `http://127.0.0.1:8001/openapi.json`. Set `BACKEND_PROXY_TARGET` if the API runs elsewhere.

## Token storage

Access tokens remain in memory. In body mode, refresh tokens are held in memory by default; optional session mode mirrors only the refresh token to `sessionStorage`. In cookie mode, browser-managed HttpOnly cookies are sent with `credentials: include`; the client obtains a CSRF token before unsafe requests.

## Verification boundary

The project owner verified Phase 0 locally on 31 December 2026: production build, lint, TypeScript check, 29 unit tests and the Playwright foundation test passed. The OpenAPI generation command initially failed because the backend was not listening at the old port 8000; Phase 1 changes its default to port 8001. Cookie mode must still be tested against the actual backend cookie and CSRF configuration.

## Done when

- [ ] The app reads `/health/live` and `/health/ready` through the shared client.
- [ ] Unit tests pass, including success, 204, error envelope, 429, one shared refresh, refresh failure and locale header.
- [x] Typecheck, lint, build and Playwright local checks passed (owner-reported 31 December 2026).
- [ ] Backend Gaps 1–4 remain verified and documented by the backend owner.
