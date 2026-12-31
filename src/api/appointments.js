import { http } from "./http.js";

const base = "/appointments";
const idPath = (id) => `${base}/${encodeURIComponent(id)}`;

export function listAppointments(
  { page = 1, pageSize = 50, startsAfter, startsBefore, status } = {},
  signal,
) {
  return http.get(base, {
    query: {
      page,
      page_size: pageSize,
      starts_after: startsAfter,
      starts_before: startsBefore,
      status,
    },
    signal,
  });
}
export const getAppointment = (id, signal) => http.get(idPath(id), { signal });
export const getAppointmentHistory = (id, signal) =>
  http.get(`${idPath(id)}/history`, { signal });
export const getAppointmentRescheduleHistory = (id, signal) =>
  http.get(`${idPath(id)}/reschedule-history`, { signal });
export const getCancellationEligibility = (id, signal) =>
  http.get(`${idPath(id)}/cancellation-eligibility`, { signal });
export const getRescheduleEligibility = (id, signal) =>
  http.get(`${idPath(id)}/reschedule-eligibility`, { signal });
export const cancelAppointment = (id, note) =>
  http.post(`${idPath(id)}/cancel`, { note: note || null });
export const requestLateCancellation = (id, reason) =>
  http.post(`${idPath(id)}/cancellation-requests`, { reason });
export const rescheduleAppointment = (id, payload) =>
  http.post(`${idPath(id)}/reschedule`, payload);
export const requestLateReschedule = (id, payload) =>
  http.post(`${idPath(id)}/reschedule-requests`, payload);
