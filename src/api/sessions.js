import { http } from "./http.js";

export const listSessions = () => http.get("/auth/sessions");
export const revokeSession = (sessionId) =>
  http.delete(`/auth/sessions/${encodeURIComponent(sessionId)}`);
