/** Shared frontend contracts for the backend health endpoints. */
export type HealthState = "ok" | "not_ready" | "unreachable";
export interface HealthLiveResponse {
  status: string;
}
export interface HealthReadyResponse {
  status: HealthState | string;
  database: string;
  redis: string;
}
export interface ApiErrorEnvelope {
  error?: {
    code?: string;
    message?: string;
    request_id?: string | null;
    details?: unknown;
  };
}
export interface TokenPair {
  access_token: string;
  refresh_token: string;
  token_type?: string;
  expires_in: number;
}
