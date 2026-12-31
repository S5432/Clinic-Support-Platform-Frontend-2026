# Phase 1: Design system and app shell

**Goal:** the look of the product, built once and reused everywhere. Follow `01_DESIGN_SYSTEM.md`.

## Tasks

- [x] Define color, type, spacing, radius, blur and motion tokens for light and dark.
- [x] Draw the logo in SVG variants (full lockup, mark, one-color, light/dark) and add an SVG favicon.
- [x] Build reusable components: GlassSurface, Button, IconButton, Input, Select, DatePicker, Checkbox, Switch, Tabs, Dialog, ConfirmDialog, Drawer, Toast, Tooltip, DataTable, StatusBadge, StatCard, DayLine, EmptyState, ErrorState, Skeleton, LanguageSwitcher.
- [x] Build public split-screen auth and responsive app layouts (sidebar, top bar, mobile tab bar).
- [x] Build role-aware navigation from one config file. Users with several roles get a workspace switcher; `super_admin` maps to admin.
- [x] Add workspace route guards, `403`, `404` and retain the global error boundary.
- [x] Add `/dev/components` gallery; the route is only registered in development builds.
- [x] Use lucide-react icons and the specified Source Serif 4 / Figtree typography.
- [x] Add keyboard focus handling for the mobile navigation and dialog focus trap coverage.
- [x] Add axe accessibility, reduced-motion and 360/768/1440 viewport screenshot-attachment browser checks.

## Navigation

| Workspace        | Items                                                                            |
| ---------------- | -------------------------------------------------------------------------------- |
| Patient `/app`   | Dashboard, Book, Appointments, Support, Help, Notifications, Profile             |
| Staff `/staff`   | Dashboard, Appointments, Requests, Escalations, Leads, Knowledge                 |
| Doctor `/doctor` | Schedule, Appointments, Escalations, Leads, Knowledge                            |
| Admin `/admin`   | Dashboard, Clinic, Services, Schedules, Users, Roles, Knowledge, Privacy, Launch |

`super_admin` uses the admin workspace. The backend remains authoritative for every permission decision.

## Verification

Run after `npm install` (this source archive does not include a generated npm lockfile):

```bash
npm run lint
npm run typecheck
npm test
npm run build
npx playwright install chromium
npm run test:e2e
```

The browser suite includes axe WCAG 2.1 AA checks for both the authenticated app shell and the development component gallery, checks both themes, and attaches viewport captures at 360, 768 and 1440 px. Dialog keyboard behavior and workspace-role mapping have unit tests. German locale is included in the supported language set; verify long labels on the app shell after signing in with test roles.

## Done when

- [ ] Local lint, typecheck, unit tests, production build and Playwright checks pass.
- [ ] All components work in both themes and pass axe checks.
- [ ] Long German labels do not break layouts at 360, 768 and 1440 px.
- [ ] Owner approves the logo, colors and dashboard mock in `/dev/components`.

**Scope boundary:** this phase builds the reusable UI foundation and navigation shell. Workspace feature pages intentionally remain placeholders until their scheduled phases. The Day Line shows a live current-time marker but does not fabricate appointment data.

## Owner-test regression follow-up (31 December 2026)

The owner reported two Playwright failures after the Phase 1 run. This Phase 2 Part 1 archive includes these targeted corrections:

- The disabled topbar search accessible name now contains its visible `Search` label and `⌘ K` hint; the account menu name includes the visible avatar initials.
- The development-only `/dev/components` gallery is mounted as a direct development route with its own Suspense fallback, so it can be opened directly without requiring an authenticated workspace route.
- The existing WCAG 2.1 AA browser tests remain enabled; no axe rules were disabled or excluded.

Re-run `npm run test:e2e` locally to verify these regression fixes in the owner's browser environment.

### Regression fixes carried into Phase 3

- The development component gallery is eagerly loaded only in development and its Playwright web server is always started fresh to avoid stale-server reuse.
- Profile phone input keeps the accessible label exactly “Phone number”; optionality is communicated by helper text instead of changing the label.
- Invitation preview accepts the backend response body and a conventional `data` envelope for API gateway compatibility.
