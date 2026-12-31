# Phase 3: Patient dashboard, booking and appointments

**Goal:** a patient can find a time, book it and manage it.

**Blocker:** gap 2 (names) must be fixed before release.

## Screens
| Route | Content |
|---|---|
| `/app/dashboard` | Day Line or next visit card, counts, quick actions (`GET /dashboard/me`) |
| `/app/book` | Four steps: service → location and doctor → time → confirm |
| `/app/appointments` | Upcoming and past, status filter |
| `/app/appointments/:id` | Details, history, cancel, reschedule |

## Booking flow
1. `GET /clinic/catalog/appointment-catalog?language=` for services.
2. Choose location and, optionally, doctor.
3. `GET /clinic/scheduling/availability` with `service_id`, `location_id`, `start_date`, `end_date`. Load one week at a time.
4. On slot selection, `POST /appointments/holds`. Show the countdown from `hold_expires_at` (currently 5 minutes).
5. Review service, place, doctor, date, time, timezone and policy.
6. `POST /appointments` with `hold_id`. Show `confirmed` or `pending_approval` exactly as returned.

- Create one idempotency key per attempt for the hold and one for the booking. Reuse the same key on a network retry.
- Release the hold (`DELETE /appointments/holds/{id}`) when the user goes back or leaves.
- On `409` or expiry, explain and reload slots.
- Show clinic time first, and the user's time if it differs.

## Cancel and reschedule
- Ask `cancellation-eligibility` or `reschedule-eligibility` before showing the action.
- Allowed: cancel with `POST /appointments/{id}/cancel`, or reschedule with `POST /appointments/{id}/reschedule`.
- Too late but requests allowed: use `cancellation-requests` or `reschedule-requests` and show "Waiting for staff review". The appointment has not changed yet.
- History: `/history`, `/reschedule-history`, plus `GET /appointments/{id}`.

## Design and motion
Step progress rail, week strip with slot chips grouped into morning, afternoon and evening, selected slot expands into the summary, check mark on success.

## Tests
Happy path, slot taken, hold expired, double click, late request, timezone and daylight-saving cases, mobile flow.

## Done when
- [ ] No double booking from retries or double clicks.
- [ ] Every status has its badge and explanation.
