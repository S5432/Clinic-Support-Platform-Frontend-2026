# Phase 3 Part 1 — implementation notes

## Included

- Patient dashboard summary backed by `GET /dashboard/me`.
- Patient workspace landing page and `/app/dashboard` both render the patient dashboard.
- Four-step booking UI at `/app/book`.
- Appointment catalog and translated service data.
- Clinic location and eligible-doctor selection.
- Seven-day availability lookup, grouped by clinic-local morning/afternoon/evening.
- Temporary hold creation, expiry countdown, and best-effort release on back/navigation.
- Booking confirmation using the hold ID.
- Separate `Idempotency-Key` values for hold creation and booking confirmation. A key is retained after a network error so retrying the same action is safe.
- Conflict handling clears the stale selection/hold and reloads availability.

## Backend contracts used

| Action          | Endpoint                                            | Important contract                                                                           |
| --------------- | --------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| Patient summary | `GET /dashboard/me`                                 | Role-scoped metrics                                                                          |
| Catalog         | `GET /clinic/catalog/appointment-catalog?language=` | Active service, translation, locations, eligible doctors                                     |
| Availability    | `GET /clinic/scheduling/availability`               | `service_id`, `location_id`, `start_date`, `end_date`, `doctor_user_id`                      |
| Hold            | `POST /appointments/holds`                          | `service_id`, `location_id`, `doctor_user_id`, timezone-aware `starts_at`, `Idempotency-Key` |
| Release         | `DELETE /appointments/holds/{hold_id}`              | Server-authorized hold release                                                               |
| Confirm         | `POST /appointments`                                | service/location/doctor/start, `hold_id`, a distinct `Idempotency-Key`                       |

The backend currently requires `doctor_user_id` for both `HoldRequest` and `AppointmentRequest`, so the UI requires a doctor selection. Availability, hold expiry, booking permissions and final appointment status remain server-authoritative.

## Part 2 boundary

Appointment list/detail, status history, cancellation eligibility/actions, reschedule eligibility/actions and late staff-review requests are intentionally not implemented in Part 1. See `PHASE_3_PATIENT_BOOKING.md`.

## Local verification

Run from the frontend project root:

```powershell
npm install
npm run lint
npm run typecheck
npm test
npm run test:e2e
npm run build
npm run api:types
```

The Playwright web server now always starts a fresh Vite process on port `5174` to avoid reusing a stale development server. The normal development server remains on port `5173`; the backend proxy target remains `http://127.0.0.1:8001`.
