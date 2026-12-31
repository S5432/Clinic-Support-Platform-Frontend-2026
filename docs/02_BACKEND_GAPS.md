# Backend gaps found while reviewing the code

Fix or decide these with the backend developer. Items 1 to 3 affect core screens.

## 1. Booking is blocked in the browser (verified)

`app/main.py` does not list `Idempotency-Key` in CORS `allow_headers`, but `POST /appointments` and `POST /appointments/holds` require it. A preflight from `http://localhost:5173` returns `400 Disallowed CORS headers`.

- **Fix:** add `"Idempotency-Key"` to `allow_headers`.
- **Until then:** use the Vite dev proxy so requests are same-origin.

## 2. Patients cannot see doctor or location names

The appointment catalog returns only `location_ids` and `eligible_doctor_ids`. `/clinic/locations` and `/clinic/doctors` need `clinic.read`, which patients do not have.

- **Fix:** include public location and doctor summaries (name, address, specialty, languages) in the catalog, or add patient-safe endpoints.
- **Until then:** booking cannot be released to patients. Do not show UUIDs or invented names.

## 3. Staff and doctors see IDs instead of names

Appointments return `patient_user_id`, `doctor_user_id` and `location_id`. Name lookups are admin-only, and there is no patient list or search.

- **Fix:** return display names inside appointment responses and add a scoped patient search.
- **Effect:** `/staff/patients`, `/doctor/patients` and booking for a patient are postponed.

## 4. Staff appointment scope is inconsistent

`GET /appointments` lets staff with `appointments.manage` read **all** appointments, while `/dashboard/me` counts only assigned doctors. The frontend guide says staff see assigned scope only. Decide which is correct. This is a privacy question, so filtering in the browser is not a solution.

## 5. No REST endpoint to create a support case

The only route is `POST /ai/tools/execute` with `escalate_to_human`. The plan uses it behind a normal form.

## 6. No chat endpoint

There is no conversational assistant API. The plan builds guided actions only, with no chat box.

## 7. Missing list endpoints

- Doctor–staff assignments can be created and deleted but not listed.
- Conversation access endpoints exist, but there are no conversations to select.

## 8. Limited lists and charts

- `GET /appointments` has `limit` (max 100) and no paging. Query by date range and warn when 100 results return.
- Dashboards give counts by status, not trends. Do not draw invented trend lines.

## 9. Many responses are untyped

Notifications, escalations, knowledge, leads, calendar, privacy and dashboard routes declare no response model, so generated types will be empty. Write Zod schemas for them, or add response models in the backend.

## 10. Configuration to check

- `EMAIL_VERIFICATION_LINK_TARGET` is `api` in `.env.example`. Set it to `frontend`.
- Local frontend development and OpenAPI generation use backend port `8001` by default (`BACKEND_PROXY_TARGET` / `OPENAPI_SCHEMA_URL` can override it).
- Email links need these frontend routes: `/verify-email`, `/reset-password`, `/accept-invitation`. The guide's route list omits the last one.

## 11. Calendar OAuth returns to the API

The callback is an API route that returns data, not a page. Open it in a new tab and poll the connection status, or add a redirect to the frontend.
