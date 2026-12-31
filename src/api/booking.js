import { http } from "./http.js";

export const getPatientDashboard = (signal) =>
  http.get("/dashboard/me", { signal });
export const getAppointmentCatalog = (language = "en", signal) =>
  http.get("/clinic/catalog/appointment-catalog", {
    query: { language },
    signal,
  });
export const getAvailability = (
  { serviceId, locationId, startDate, endDate, doctorId },
  signal,
) =>
  http.get("/clinic/scheduling/availability", {
    query: {
      service_id: serviceId,
      location_id: locationId,
      start_date: startDate,
      end_date: endDate,
      doctor_user_id: doctorId || undefined,
    },
    signal,
  });
export const createAppointmentHold = (payload, idempotencyKey) =>
  http.post("/appointments/holds", payload, { idempotencyKey });
export const releaseAppointmentHold = (holdId) =>
  http.delete(`/appointments/holds/${encodeURIComponent(holdId)}`);
export const confirmAppointmentBooking = (payload, idempotencyKey) =>
  http.post("/appointments", payload, { idempotencyKey });
