import { http } from "./http.js";

export const previewInvitation = (token) =>
  http.post("/auth/invitations/preview", { token }, { auth: false });

export const acceptInvitation = ({ token, password, fullName }) =>
  http.post("/auth/invitations/accept", {
    token,
    password,
    full_name: fullName?.trim() || null,
  }, { auth: false });
