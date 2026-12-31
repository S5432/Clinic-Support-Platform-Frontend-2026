// Runtime configuration (optional). Leave empty for normal builds: values come from VITE_* at build time.
// The Docker image overwrites this file at container start from environment variables,
// so ONE image can be promoted from staging to production without rebuilding.
window.__APP_CONFIG__ = window.__APP_CONFIG__ || {};
