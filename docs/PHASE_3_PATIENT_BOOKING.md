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

## Part 2 — appointment management (next delivery)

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
