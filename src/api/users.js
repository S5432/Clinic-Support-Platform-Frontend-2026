import { http } from "./http.js";

export const getMe = () => http.get("/users/me");

/** Update only the profile fields supplied by the caller. */
export const updateMe = (profile) =>
  http.patch("/users/me", {
    full_name: profile.full_name?.trim() ? profile.full_name.trim() : null,
    phone: profile.phone?.trim() ? profile.phone.trim() : null,
    preferred_language: profile.preferred_language,
    timezone: profile.timezone?.trim() ? profile.timezone.trim() : null,
    marketing_opt_in: Boolean(profile.marketing_opt_in),
  });
