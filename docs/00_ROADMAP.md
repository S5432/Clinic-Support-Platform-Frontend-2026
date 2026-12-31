# CareLingua frontend: implementation roadmap

`CareLingua` is a working product name for the Multilingual Clinic Support Platform. Change it before launch if you prefer another, and check that the name is free to use.

This plan contains no frontend code. It was checked against the backend code and the OpenAPI document generated from it (208 operations on 172 paths).

## Read in this order

| File                   | What it covers                                                            |
| ---------------------- | ------------------------------------------------------------------------- |
| `01_DESIGN_SYSTEM.md`  | Colors, type, glass style, logo, icons, buttons, motion, dashboard layout |
| `02_BACKEND_GAPS.md`   | Backend problems that block or limit screens. **Read before Phase 0**     |
| `PHASE_0` to `PHASE_9` | The build, one file per phase                                             |
| `API_COVERAGE.md`      | Every backend operation and the phase that handles it                     |

## Phases

| Phase | Delivers                                                                                               | Depends on              |
| ----- | ------------------------------------------------------------------------------------------------------ | ----------------------- |
| 0     | Project setup, API client, types, test tools                                                           | Backend running locally |
| 1     | Design system, logo, app shell, navigation                                                             | 0                       |
| 2     | Registration, login, MFA, invitations, profile, sessions                                               | 1                       |
| 3     | Patient dashboard, booking, appointments (Part 1: booking; Part 2: lifecycle management)               | 2                       |
| 4     | Notifications and patient support (Part 1); help articles, privacy, memory and guided actions (Part 2) | 3                       |
| 5     | Staff and doctor workspace                                                                             | 3, 4                    |
| 6     | Admin: clinic setup, services, schedules, calendar                                                     | 2                       |
| 7     | Admin: users, roles, knowledge, privacy governance                                                     | 6                       |
| 8     | Admin: controlled launch console                                                                       | 7                       |
| 9     | Accessibility, performance, security, QA, deployment                                                   | All                     |

Booking (Phase 3) needs clinic data. Until Phase 6 exists, create that data through `/docs` or a seed script.

## Current delivery status

- Phase 0 foundation was owner-verified locally (build, lint, typecheck, unit tests and browser checks passed).
- Phase 1 design system and app shell are implemented; the owner reported 34/34 unit tests, lint, typecheck, API type generation and production build passing. The owner later reported browser-test failures in the Phase 2 Part 1 archive. Earlier deliveries included targeted gallery route, password-field selector, reset-password confirmation label and countdown effect dependency corrections.
- Phase 2 is split into Part 1 (public registration and authentication flows) and Part 2 (invitations and authenticated account/security management). Both parts are implemented in this source archive. The owner reported Part 1 lint, typecheck, unit tests and build passing; five E2E failures are addressed in this archive but require owner rerun. Part 2 verification is pending.
- The pre-existing JSX authentication and admin-RBAC template is retained. New foundation modules use strict TypeScript settings; legacy JSX migration is incremental and remains a follow-up rather than a claim that the entire existing UI is already TypeScript.
- Phase 0 still requires local dependency installation, typecheck, lint, unit-test and build verification before it can be marked complete.
- Phase 4 Part 1 is implemented: patient notifications, unread polling, notification preferences, support-case submission and patient case tracking. Phase 4 Part 2 (help, privacy, memory and guided actions) remains pending owner verification of Part 1.
- Phase 3 Part 1 and Part 2 are implemented in this archive. The patient dashboard route is explicitly bound to the patient workspace, invitation preview responses are normalized across common API envelopes, and late-cancellation reason labels are explicit. The recurring Playwright suite and `test:e2e` command were removed at the owner’s request; run lint, typecheck, unit tests and production build for local verification.

## Stack

| Need                  | Choice                                           |
| --------------------- | ------------------------------------------------ |
| Build                 | React, TypeScript (strict), Vite                 |
| Routing               | React Router                                     |
| Server data           | TanStack Query                                   |
| Tables                | TanStack Table                                   |
| Forms                 | React Hook Form, Zod                             |
| Styling               | Tailwind CSS with CSS variables as design tokens |
| Accessible primitives | Radix UI                                         |
| Animation             | Motion (formerly Framer Motion)                  |
| Icons                 | lucide-react                                     |
| Charts                | Recharts                                         |
| Languages             | i18next (`en`, `pt-BR`, `de`, `nl`, `es`)        |
| API types             | openapi-typescript                               |
| Tests                 | Vitest, Testing Library, MSW                     |

Use current stable versions and commit the lockfile.

## Folder structure

```text
frontend/src/
  app/            router, providers, route guards
  design-system/  tokens, glass surfaces, buttons, inputs, dialogs, logo
  lib/            api client, auth, i18n, dates, errors
  features/       auth, booking, appointments, notifications, support,
                  staff, clinic-admin, governance, launch
  locales/        en, pt-BR, de, nl, es
  test/           mocks, factories
```

Each feature folder holds its own `api`, `components`, `pages` and `schemas`.

## Rules for every phase

1. The server decides permissions and business rules. Hiding a button is only for usability.
2. Every screen handles loading, empty, error, `401`, `403`, `404`, `409`, `422`, `429` and offline.
3. Show success only after the server confirms it.
4. No tokens or health data in logs, URLs, analytics or localStorage.
5. All text comes from translation files.
6. Use synthetic data only in development and tests.
7. A phase is finished when its "Done when" list passes. Then start the next.
