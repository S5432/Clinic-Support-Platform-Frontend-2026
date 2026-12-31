# Phase 4 Part 1: Notifications and patient support

**Status:** Implemented in this frontend archive; owner verification is pending.

## Phase split

- **Part 1 (this delivery):** notification inbox, unread badge and polling, mark one/all read, notification preferences, patient support case submission and case tracking.
- **Part 2 (not included):** help article retrieval/search, privacy requests, patient memory controls, and guided AI actions.

## Implemented routes

| Route                        | Feature                                                 | Backend endpoints                                                                                                        |
| ---------------------------- | ------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| `/app/notifications`         | Notification inbox, unread count, mark one/all read     | `GET /notifications`, `GET /notifications/unread-count`, `POST /notifications/{id}/read`, `POST /notifications/read-all` |
| `/app/profile/notifications` | Email, in-app, appointment updates, reminders, language | `GET/PATCH /notifications/preferences`                                                                                   |
| `/app/support`               | Contact clinic and list own support cases               | `POST /ai/tools/execute` (`escalate_to_human`), `GET /escalations/mine`                                                  |

## Behavior and safety

- Unread count refreshes every 60 seconds only while the browser tab is visible. Background polling is disabled.
- Optimistic cache updates are limited to marking a single notification read; failures roll back the previous cache value. Mark-all waits for server success.
- Notification preference changes are saved by the backend before showing success.
- Support submission uses the backend's permission-gated `escalate_to_human` tool. The form enforces category, subject (4–160 characters), message (10–2,000 characters), priority and optional appointment ID.
- A prominent warning states that the support form is not for emergencies and directs patients to local emergency services. No response-time promise is shown.
- Support cases and statuses are loaded from `/escalations/mine`; no client-generated case status is presented as authoritative.
- All user-facing feature labels are added to the five existing locale files.

## Tests to run locally

```powershell
npm install
npm run lint
npm run typecheck
npm test
npm run format
npm run build
```

The recurring Playwright / `test:e2e` suite remains removed at the owner's request.

## Part 1 completion checklist

- [x] Patient notification inbox and unread badge.
- [x] 60-second visible-tab unread polling.
- [x] Mark one notification read and mark all read.
- [x] Notification preferences.
- [x] Patient support request submission and own-case tracking.
- [x] Emergency warning and form validation.
- [ ] Owner local lint, typecheck, unit-test, format and production-build verification.
