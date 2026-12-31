import { http } from "./http.js";
import { isApiError } from "./errors.js";

/** Readiness can be HTTP 503 while still returning useful dependency state. */
export async function getReadiness(signal) {
  try {
    return await http.get("/health/ready", { auth: false, signal });
  } catch (err) {
    if (
      isApiError(err) &&
      err.status === 503 &&
      err.body &&
      typeof err.body === "object"
    )
      return err.body;
    if (isApiError(err))
      return { status: "unreachable", database: "unknown", redis: "unknown" };
    throw err;
  }
}

export const getLiveness = (signal) =>
  http.get("/health/live", { auth: false, signal });
