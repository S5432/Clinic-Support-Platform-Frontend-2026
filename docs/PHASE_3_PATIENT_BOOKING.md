# Phase 3: Patient dashboard, booking and appointments

**Goal:** a patient can find a time, book it and manage it. Phase 3 is split into two independently testable parts.

## Part 1 — patient dashboard and booking transaction (implemented in this delivery)

### Screens and routes

- `/app/dashboard`: patient metrics from `GET /dashboard/me`, upcoming count, account summary and booking shortcuts.
- `/app/book`: four-step booking experience: service → clinic and doctor → available time → review and confirm.

### API sequence

1. `GET /clinic/catalog/appointment-catalog?language=`. Use only the active, translated services and the locations/doctors returned by the backend.
2. Select one location and one eligible doctor. The current backend `HoldRequest` and `AppointmentRequest` require `doctor_user_id`.
3. `GET /clinic/scheduling/availability` with `service_id`, `location_id`, `start_date`, `end_date` and `doctor_user_id`; load one week at a time.
4. On slot selection, `POST /appointments/holds` with a fresh `Idempotency-Key`; display `hold_expires_at`.
5. `POST /appointments` with the hold ID and a separate idempotency key. Reuse each key on network retry; never create a new key for a retry of the same logical operation.
6. Release a held slot with `DELETE /appointments/holds/{hold_id}` when the user abandons the review or leaves the booking flow.

### Safety and correctness

- The server is authoritative for availability, permissions, hold expiry and booking status.
- Do not report success until the server returns the appointment.
- On `409`/expired hold, clear the old hold, return to slot selection and reload availability.
- Send timezone-aware ISO datetimes from the selected server slot. Display clinic-local time using the timezone returned by availability/location.
- Do not put patient health data or tokens in URLs, logs or localStorage.

### Part 1 tests

- Catalog loading and empty/error states.
- Service/location/doctor selection and weekly availability.
- Successful hold and booking with distinct idempotency keys.
- Slot conflict/expired hold and retry behavior.
- Hold release when the user backs out or leaves the flow.
- Timezone/DST display and mobile layout.

## Part 2 — appointment management (implemented in this delivery)

### Screens and routes

- `/app/appointments`: upcoming and past appointments, status filters and pagination.
- `/app/appointments/:id`: details, status history, cancellation and rescheduling actions.

### API coverage

- `GET /appointments` (patient-scoped by the backend) and `GET /appointments/{appointment_id}`.
- `GET /appointments/{appointment_id}/history` and `/reschedule-history`.
- `GET /appointments/{appointment_id}/cancellation-eligibility` before offering cancellation.
- `POST /appointments/{appointment_id}/cancel` when self-service cancellation is allowed.
- `POST /appointments/{appointment_id}/cancellation-requests` for late requests when allowed; show “Waiting for staff review” and do not claim the appointment has changed.
- `GET /appointments/{appointment_id}/reschedule-eligibility` before offering rescheduling.
- `POST /appointments/{appointment_id}/reschedule` when self-service rescheduling is allowed.
- `POST /appointments/{appointment_id}/reschedule-requests` for late requests; show pending review state.
- `GET /appointments/cancellation-requests` and `/reschedule-requests` remain staff-only and are not exposed to patient screens.

### Part 2 tests

- Upcoming/past filters, empty states, appointment detail and history.
- Eligibility-gated cancel/reschedule.
- Late cancellation/reschedule requests with pending staff review messaging.
- `401`, `403`, `404`, `409`, `422`, `429`, offline and expired hold responses.

## Design and motion

Use the step progress rail, weekly strip, slot chips grouped into morning/afternoon/evening, clear selected-slot summary and reduced-motion-safe success state.

## Definition of done

- [ ] Part 1 prevents duplicate hold/booking submissions through idempotency keys.
- [ ] Every appointment status has a badge and plain-language explanation.
- [ ] Part 2 never offers cancel/reschedule without checking backend eligibility.
- [ ] Server response is the source of truth for all booking and appointment states.

## Part 2 — appointment management (implemented in this delivery)

### Screens and routes

- `/app/appointments`: patient-scoped upcoming, past and all appointment views, with server pagination and empty/loading/error states.
- `/app/appointments/:id`: appointment summary, server status, status history, rescheduling history and policy-gated actions.

### API sequence and policy rules

1. List appointments through `GET /appointments` using `starts_after`, `starts_before`, `page` and `page_size`. The backend scopes the result to the signed-in patient. The UI does not send a patient ID.
2. Load detail through `GET /appointments/{appointment_id}` and load status and rescheduling histories from their respective endpoints.
3. Fetch both eligibility resources before rendering any cancellation or rescheduling action. If eligibility cannot be loaded, keep those actions unavailable and explain that policy could not be verified.
4. For an eligible self-service cancellation, submit `POST /appointments/{appointment_id}/cancel`. For a late cancellation, submit `POST /appointments/{appointment_id}/cancellation-requests` with a meaningful reason. A late request is not a cancellation: preserve the current appointment state and tell the patient that staff review is pending.
5. For an eligible self-service reschedule, fetch current availability for the appointment's service, location and doctor, then submit `POST /appointments/{appointment_id}/reschedule` with the selected server slot. For a late reschedule, submit `/reschedule-requests` with the requested slot and a required reason. Do not imply that the requested slot is reserved or that the appointment moved until the backend reports the result.
6. Refresh appointment detail, list, dashboard metrics and histories after a successful server mutation.

### Status and error handling

- Every backend appointment status has a visible badge and plain-language explanation: held, pending approval, confirmed, checked in, completed, rejected, cancelled, no-show and expired.
- `401`/`403`/`404`/`409`/`422`/`429`, network and server errors remain API errors and are shown without optimistic success claims. A conflict or stale availability requires the patient to reload or choose another slot.
- Patient pages do not expose the staff-only cancellation/reschedule request inbox endpoints.
- All policy and access decisions remain backend-authoritative; client-side buttons are only a convenience.

### Part 2 tests

- `e2e/phase3-appointments-part2.spec.ts` covers upcoming/past list switching, appointment details/history and eligibility-gated cancellation.
- Manual/backend-integrated verification should also cover late cancellation and reschedule request responses, conflict and rate-limit responses, offline recovery, and replacement-slot availability.
