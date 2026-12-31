import { http } from "./http.js";

export const previewInvitation = async (token) => {
  const result = await http.post(
    "/auth/invitations/preview",
    { token },
    { auth: false },
  );
  // Accept either the FastAPI response body or a gateway's conventional data envelope.
  return result?.data?.email
    ? result.data
    : result?.invitation?.email
      ? result.invitation
      : result;
};

export const acceptInvitation = ({ token, password, fullName }) =>
  http.post(
    "/auth/invitations/accept",
    {
      token,
      password,
      full_name: fullName?.trim() || null,
    },
    { auth: false },
  );
