import { http } from "./http.js";

function unwrapInvitationPreview(response) {
  let candidate = response;
  // Gateways sometimes wrap successful FastAPI payloads in one or more envelopes.
  for (let depth = 0; depth < 3; depth += 1) {
    if (!candidate || typeof candidate !== "object" || Array.isArray(candidate))
      break;
    if (candidate.email || candidate.invited_email) break;
    candidate =
      candidate.data ?? candidate.invitation ?? candidate.result ?? candidate;
    if (candidate === response) break;
  }
  if (!candidate || typeof candidate !== "object" || Array.isArray(candidate))
    return response;
  return {
    ...candidate,
    email:
      candidate.email ?? candidate.invited_email ?? candidate.user_email ?? "",
    role:
      candidate.role ??
      candidate.role_name ??
      candidate.invited_role ??
      "staff",
    full_name: candidate.full_name ?? candidate.name ?? "",
    expires_at:
      candidate.expires_at ?? candidate.expiry ?? candidate.expires_on ?? null,
  };
}

export const previewInvitation = async (token) => {
  const result = await http.post(
    "/auth/invitations/preview",
    { token },
    { auth: false },
  );
  return unwrapInvitationPreview(result);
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
