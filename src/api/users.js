import { http } from "./http.js";

export const getMe = () => http.get("/users/me");

/** PATCH always sends full_name: omitting it (or null / "") clears the name. */
export const updateMe = (fullName) => http.patch("/users/me", { full_name: fullName?.trim() ? fullName.trim() : null });
