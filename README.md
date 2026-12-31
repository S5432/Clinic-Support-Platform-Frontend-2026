# CareLingua — Multilingual Clinic Support Platform frontend

CareLingua is the working product name used by the frontend roadmap. Confirm the product name and trademark before launch. This project reuses the supplied React authentication and admin-RBAC template and implements the clinic-facing frontend in planned phases.

## Delivery status

- **Phase 0 — Foundation:** implemented; owner-reported local checks included build, lint, TypeScript, unit tests and browser checks.
- **Phase 1 — Design system and app shell:** implemented. The owner reported lint, typecheck, 34/34 unit tests, API type generation and production build passing.
- **Phase 2 — Authentication and account:** Part 1 and Part 2 are implemented.
- **Phase 3 — Patient booking and appointment management:** Parts 1 and 2 are implemented; owner-reported lint, typecheck, 34/34 unit tests, production build and Prettier checks passed.
- **Phase 4 — Notifications and patient support:** Part 1 implemented in this archive; local verification pending. Part 2 remains pending.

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

| Variable                  | Default                 | Purpose                                              |
| ------------------------- | ----------------------- | ---------------------------------------------------- |
| `VITE_API_BASE_URL`       | `/api/v1`               | Public API base URL                                  |
| `VITE_DEFAULT_LOCALE`     | `en`                    | Initial locale: `en`, `pt-BR`, `de`, `nl`, `es`      |
| `VITE_AUTH_MODE`          | `body`                  | `body` bearer token or `cookie` + CSRF mode          |
| `VITE_TOKEN_STORAGE`      | `memory`                | `memory` or `session` (body mode only)               |
| `VITE_REQUEST_TIMEOUT_MS` | `20000`                 | API request timeout                                  |
| `BACKEND_PROXY_TARGET`    | `http://127.0.0.1:8001` | Vite development proxy target (not a browser secret) |

Every `VITE_*` value is public and compiled into the browser bundle. Do not put secrets, credentials, tokens or health data in these variables.

## Quality commands

```bash
npm install
npm run lint
npm run typecheck
npm test
npm run format
npm run build
npm run api:types
```

`api:types` reads `http://127.0.0.1:8001/openapi.json` by default and writes `src/api/generated/schema.d.ts`. Start the FastAPI backend on port 8001 before running it; `ECONNREFUSED` means the backend is not listening at that URL. Override with `OPENAPI_SCHEMA_URL` if the backend uses another host or port.

## Phase 1 design system

The visual direction is **Clear Glass Clinic**: calm light-first clinic surfaces, a teal signal color, Source Serif 4 headings, Figtree interface text, a responsive deep-teal sidebar, mobile tab bar, role-aware workspaces, and a time-based Day Line. Light and dark themes are supported. The `/dev/components` gallery is registered only in development builds.

Reusable primitives live in `src/design-system/components`; workspace navigation lives in `src/design-system/navigation`; SVG brand assets live in `src/design-system/brand`. Existing authentication and admin user/RBAC pages are retained.

## Backend and safety notes

- The server remains authoritative for permissions and business rules; frontend route guards are usability boundaries only.
- Never put tokens or patient/health data in logs, URLs, analytics or localStorage.
- The shared API client supports `Idempotency-Key`, `Accept-Language`, `204`, normalized API errors, `Retry-After`, single-flight refresh and cookie-mode CSRF plumbing.
- The medical conversational chatbot is intentionally not implemented. Do not treat `/ai/tools` as a conversational endpoint.
- Cookie mode must only be enabled after confirming backend cookie attributes, CSRF response shape and CORS settings.
- Phase 1 workspace pages are shell placeholders. Patient booking, clinical records, support workflows, schedules and admin clinic operations are implemented in later phases.

## Phase 2 delivery status

Phase 2 is split into two independently verifiable deliveries. Part 1 implements patient registration, email verification/resend, password login, email MFA login, forgot password and reset password. Part 2 implements invitation preview/acceptance, profile editing, password change, MFA enable/disable, active sessions, session revocation and sign out everywhere. The local FastAPI backend is expected at port `8001` through the Vite `/api` proxy.

## Phase 2 Part 1

Implemented public authentication journeys: patient registration (`POST /auth/register`), email verification and neutral resend, password login, `202` email-MFA challenge/verify/resend, forgot password and one-time reset password. Registration sends the required privacy acceptance, optional marketing preference, preferred language and detected/editable IANA time zone. MFA challenge data remains in AuthContext memory only.

Earlier browser-test selectors and gallery routing fixes are retained in the application. The recurring Playwright suite and `test:e2e` command have been removed from this delivery at the owner’s request. Use the lint, typecheck, unit-test and build commands below. Start the backend on port `8001` before `npm run api:types`.

**Dependency audit note:** The owner reported 8 npm audit findings (3 moderate, 3 high, 2 critical) after installing dependencies. Do not run `npm audit fix --force` blindly; inspect `npm audit` and assess breaking upgrades separately before deployment.

## Phase 2 Part 2

- Invitation acceptance previews the invited email, role and expiry before accepting the one-time token. Staff passwords must be 12–128 characters.
- Profile management edits the backend-supported name, phone, preferred language, time zone and marketing preference fields.
- Security management supports password change (replaces this device's token pair), email MFA enable/disable, active-session listing, revocation of other sessions and sign out everywhere.
- MFA challenge tokens are kept in component memory only. The backend remains authoritative for permissions and role-based MFA restrictions.

Run `npm run lint`, `npm run typecheck`, `npm test` and `npm run build`. Start the backend on port `8001` for `npm run api:types` and live API testing.

## Phase 3 Part 1

The patient dashboard now reads `/dashboard/me`; the booking flow integrates the backend appointment catalog, clinic locations, eligible doctors, weekly availability, temporary holds and booking confirmation. See `docs/PHASE_3_PATIENT_BOOKING.md` for the Part 1/Part 2 boundary and API sequence. Backend API base remains port 8001 in local development.

## Phase 3 Part 2 — patient appointment management

This delivery adds patient upcoming/past/all appointment views, appointment detail and history, eligibility-gated cancellation and rescheduling, and late requests that remain pending staff review. See `docs/PHASE_3_PART_2_IMPLEMENTATION.md` and `docs/PHASE_3_PATIENT_BOOKING.md`.

## Phase 4 Part 1 — patient notifications and support

This delivery adds the patient notification inbox, a visible-tab unread-count refresh every 60 seconds, mark-one/read-all actions, notification preferences and patient support-case creation/tracking. Support requests use the permission-gated `escalate_to_human` tool through `POST /ai/tools/execute`; the patient case list comes from `GET /escalations/mine`. The support form displays an emergency warning and does not promise a response time.

Phase 4 Part 2 is intentionally not included: help article retrieval/search, privacy requests, patient memory controls and guided AI actions. See `docs/PHASE_4_PART_1_IMPLEMENTATION.md`.
