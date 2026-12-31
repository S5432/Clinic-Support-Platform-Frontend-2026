# Phase 3 Part 2 — Patient appointment management

## Delivery scope

This part completes patient appointment lifecycle management. It adds upcoming/past/all appointment views, appointment details, appointment status history, rescheduling history, cancellation, rescheduling and late staff-review requests.

## Frontend modules

- `src/api/appointments.js`: typed-by-contract HTTP wrapper functions for patient appointment list/detail/history/eligibility/actions.
- `src/features/appointments/pages/AppointmentsPage.jsx`: patient-scoped list and date-range filters with server pagination.
- `src/features/appointments/pages/AppointmentDetailPage.jsx`: detail/history and eligibility-gated cancellation/reschedule flows.
- `src/styles/phase3.css`: responsive appointment list, action and timeline styles.
- `e2e/phase3-appointments-part2.spec.ts`: Playwright regression coverage.

## Backend contract used

| Method | Endpoint                                      | Purpose                                                                   |
| ------ | --------------------------------------------- | ------------------------------------------------------------------------- |
| GET    | `/appointments`                               | Patient-scoped list; `starts_after`, `starts_before`, `page`, `page_size` |
| GET    | `/appointments/{id}`                          | Appointment detail                                                        |
| GET    | `/appointments/{id}/history`                  | Status history                                                            |
| GET    | `/appointments/{id}/reschedule-history`       | Rescheduling history                                                      |
| GET    | `/appointments/{id}/cancellation-eligibility` | Cancellation policy and allowed action                                    |
| POST   | `/appointments/{id}/cancel`                   | Eligible self-service cancellation                                        |
| POST   | `/appointments/{id}/cancellation-requests`    | Late cancellation request; reason required                                |
| GET    | `/appointments/{id}/reschedule-eligibility`   | Rescheduling policy and allowed action                                    |
| POST   | `/appointments/{id}/reschedule`               | Eligible self-service reschedule                                          |
| POST   | `/appointments/{id}/reschedule-requests`      | Late reschedule request; replacement slot and reason required             |
| GET    | `/clinic/scheduling/availability`             | Current replacement slot options                                          |

The frontend deliberately does not call `GET /appointments/cancellation-requests` or `GET /appointments/reschedule-requests`; those inboxes are staff-only.

## Safety rules

- No cancel/reschedule button is rendered until the corresponding eligibility response authorizes the action.
- If eligibility fails to load, actions stay unavailable.
- A late request does not update the appointment. The patient sees a staff-review notice and the current booking remains unchanged pending staff approval.
- A reschedule target must come from the backend availability response. The frontend does not invent slots or assume a slot is reserved.
- Successful mutations invalidate appointment list, detail, history and dashboard queries.
- Server response is the only source of truth for appointment state.

## Owner verification commands

Run from the frontend project root:

```powershell
npm run lint
npm run typecheck
npm run test
npm run test:e2e
npm run build
```

Use the FastAPI backend on `http://127.0.0.1:8001`; Vite uses `http://localhost:5173` and Playwright starts its isolated server on port `5174`.
