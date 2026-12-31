# CareLingua — Multilingual Clinic Support Platform frontend

CareLingua is the working product name used by the frontend roadmap. Confirm the product name and trademark before launch. This project reuses the supplied React authentication and admin-RBAC template and implements the clinic-facing frontend in planned phases.

## Delivery status

- **Phase 0 — Foundation:** implemented and locally verified by the project owner (build, lint, TypeScript, unit tests and Playwright).
- **Phase 1 — Design system and app shell:** implemented in this archive. Run the Phase 1 verification commands below before marking it complete; owner approval of the logo, colors and dashboard mock remains required.
- **Later phases:** feature workflows remain intentionally out of scope for this archive.

Read `docs/00_ROADMAP.md`, `docs/01_DESIGN_SYSTEM.md`, `docs/PHASE_1_DESIGN_SYSTEM_AND_SHELL.md` and `docs/API_COVERAGE.md` for the implementation plan.

## Requirements

- Node.js 22 LTS recommended (Node 22.18 was used for the owner's Phase 0 checks).
- npm 10+.
- FastAPI backend available at `http://127.0.0.1:8001` for API integration and OpenAPI type generation.

## Local setup

```bash
cp .env.example .env
npm install
npm run dev
```

The ZIP excludes `node_modules`; run `npm install` and retain the generated `package-lock.json` in source control. The frontend runs at `http://localhost:5173`. The Vite dev server proxies `/api/*` to `http://127.0.0.1:8001` by default. Override `BACKEND_PROXY_TARGET` in `.env` when needed.

## Environment

| Variable | Default | Purpose |
|---|---|---|
| `VITE_API_BASE_URL` | `/api/v1` | Public API base URL |
| `VITE_DEFAULT_LOCALE` | `en` | Initial locale: `en`, `pt-BR`, `de`, `nl`, `es` |
| `VITE_AUTH_MODE` | `body` | `body` bearer token or `cookie` + CSRF mode |
| `VITE_TOKEN_STORAGE` | `memory` | `memory` or `session` (body mode only) |
| `VITE_REQUEST_TIMEOUT_MS` | `20000` | API request timeout |
| `BACKEND_PROXY_TARGET` | `http://127.0.0.1:8001` | Vite development proxy target (not a browser secret) |

Every `VITE_*` value is public and compiled into the browser bundle. Do not put secrets, credentials, tokens or health data in these variables.

## Quality commands

```bash
npm install
npm run lint
npm run typecheck
npm test
npm run build
npx playwright install chromium
npm run test:e2e
npm run api:types
```

`api:types` reads `http://127.0.0.1:8001/openapi.json` by default and writes `src/api/generated/schema.d.ts`. Start the FastAPI backend on port 8001 before running it; `ECONNREFUSED` means the backend is not listening at that URL. Override with `OPENAPI_SCHEMA_URL` if the backend uses another host or port.

## Phase 1 design system

The visual direction is **Clear Glass Clinic**: calm light-first clinic surfaces, a teal signal color, Source Serif 4 headings, Figtree interface text, a responsive deep-teal sidebar, mobile tab bar, role-aware workspaces, and a time-based Day Line. Light and dark themes are supported. The `/dev/components` gallery is only registered in development builds and is not exposed in production routing.

Reusable primitives live in `src/design-system/components`; workspace navigation lives in `src/design-system/navigation`; SVG brand assets live in `src/design-system/brand`. Existing authentication and admin user/RBAC pages are retained.

## Backend and safety notes

- The server remains authoritative for permissions and business rules; frontend route guards are usability boundaries only.
- Never put tokens or patient/health data in logs, URLs, analytics or localStorage.
- The shared API client supports `Idempotency-Key`, `Accept-Language`, `204`, normalized API errors, `Retry-After`, single-flight refresh and cookie-mode CSRF plumbing.
- The medical conversational chatbot is intentionally not implemented. Do not treat `/ai/tools` as a conversational endpoint.
- Cookie mode must only be enabled after confirming backend cookie attributes, CSRF response shape and CORS settings.
- Phase 1 workspace pages are shell placeholders. Patient booking, clinical records, support workflows, schedules and admin clinic operations are implemented in later phases.


## Phase 2 delivery status

Phase 2 is split into two independently verifiable deliveries. Part 1 implements patient registration, email verification/resend, password login, email MFA login, forgot password and reset password. Part 2 is reserved for invitations and authenticated account/security management. The local FastAPI backend is expected at port `8001` through the Vite `/api` proxy.


## Phase 2 Part 1

Implemented public authentication journeys: patient registration (`POST /auth/register`), email verification and neutral resend, password login, `202` email-MFA challenge/verify/resend, forgot password and one-time reset password. Registration sends the required privacy acceptance, optional marketing preference, preferred language and detected/editable IANA time zone. MFA challenge data remains in AuthContext memory only.

Phase 1 regression fixes included: accessible labels now include visible button content, and the development-only component gallery has an explicit Suspense boundary and a direct development route.

Run `npm run lint`, `npm run typecheck`, `npm test`, `npm run build` and `npm run test:e2e`. The E2E suite now includes Phase 2 Part 1 request/flow checks. Start the backend on port `8001` before `npm run api:types`.

**Dependency audit note:** The owner reported 8 npm audit findings (3 moderate, 3 high, 2 critical) after installing dependencies. Do not run `npm audit fix --force` blindly; inspect `npm audit` and assess breaking upgrades separately before deployment.
