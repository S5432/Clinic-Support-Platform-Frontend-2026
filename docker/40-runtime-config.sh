#!/bin/sh
# Runs automatically before nginx starts (nginx image runs /docker-entrypoint.d/*.sh).
#  1. validates the environment (fails fast on a bad value instead of serving a broken app)
#  2. writes /usr/share/nginx/html/config.js (read by src/config/env.js as window.__APP_CONFIG__)
#  3. renders the nginx config, putting the API origin into the Content-Security-Policy
set -eu

HTML_DIR="${HTML_DIR:-/usr/share/nginx/html}"
CONF_DIR="${NGINX_CONF_DIR:-/etc/nginx/conf.d}"
SNIPPET_DIR="${NGINX_SNIPPET_DIR:-/etc/nginx/snippets}"
TEMPLATE_DIR="${TEMPLATE_DIR:-/opt/nginx-templates}"

fail() { echo "[runtime-config] ERROR: $*" >&2; exit 1; }

# ---- required ---------------------------------------------------------------
API_URL="${API_URL:-}"
[ -n "$API_URL" ] || fail "API_URL is required, e.g. API_URL=https://api.example.com/api/v1"
case "$API_URL" in
  https://*) ;;
  http://*)
    [ "${ALLOW_INSECURE_API:-false}" = "true" ] \
      || fail "API_URL must be https:// (set ALLOW_INSECURE_API=true only for local testing)" ;;
  *) fail "API_URL must start with https:// (got: $API_URL)" ;;
esac
API_URL="${API_URL%/}"

API_ORIGIN="$(printf '%s' "$API_URL" | sed -E 's#^(https?://[^/]+).*$#\1#')"
printf '%s' "$API_ORIGIN" | grep -Eq '^https?://[A-Za-z0-9.-]+(:[0-9]{1,5})?$' \
  || fail "API_URL has an unsupported host (use a hostname or IPv4 address): $API_ORIGIN"

# ---- optional ---------------------------------------------------------------
APP_NAME="${APP_NAME:-ShvetVarni}"
TOKEN_STORAGE="${TOKEN_STORAGE:-memory}"
REQUEST_TIMEOUT_MS="${REQUEST_TIMEOUT_MS:-20000}"
RESEND_COOLDOWN_SECONDS="${RESEND_COOLDOWN_SECONDS:-60}"
SUPPORT_EMAIL="${SUPPORT_EMAIL:-}"
DEFAULT_LOCALE="${DEFAULT_LOCALE:-en}"
AUTH_MODE="${AUTH_MODE:-body}"

case "$TOKEN_STORAGE" in memory|session) ;; *) fail "TOKEN_STORAGE must be 'memory' or 'session'" ;; esac
case "$AUTH_MODE" in body|cookie) ;; *) fail "AUTH_MODE must be 'body' or 'cookie'" ;; esac
case "$DEFAULT_LOCALE" in en|pt-BR|de|nl|es) ;; *) fail "DEFAULT_LOCALE must be one of en, pt-BR, de, nl, es" ;; esac
printf '%s' "$REQUEST_TIMEOUT_MS" | grep -Eq '^[0-9]+$' || fail "REQUEST_TIMEOUT_MS must be a number"
printf '%s' "$RESEND_COOLDOWN_SECONDS" | grep -Eq '^[0-9]+$' || fail "RESEND_COOLDOWN_SECONDS must be a number"

# Escape for a JS double-quoted string (no newlines allowed).
js_escape() { printf '%s' "$1" | tr -d '\r\n' | sed -e 's/\\/\\\\/g' -e 's/"/\\"/g'; }

# ---- 1) runtime config for the SPA -----------------------------------------
cat > "$HTML_DIR/config.js" <<CONFIG
// Generated at container start. Do not edit: set the container's environment variables instead.
window.__APP_CONFIG__ = {
  API_BASE_URL: "$(js_escape "$API_URL")",
  API_URL: "$(js_escape "$API_URL")",
  DEFAULT_LOCALE: "$(js_escape "$DEFAULT_LOCALE")",
  AUTH_MODE: "$(js_escape "$AUTH_MODE")",
  APP_NAME: "$(js_escape "$APP_NAME")",
  TOKEN_STORAGE: "$(js_escape "$TOKEN_STORAGE")",
  REQUEST_TIMEOUT_MS: "$(js_escape "$REQUEST_TIMEOUT_MS")",
  RESEND_COOLDOWN_SECONDS: "$(js_escape "$RESEND_COOLDOWN_SECONDS")",
  SUPPORT_EMAIL: "$(js_escape "$SUPPORT_EMAIL")"
};
CONFIG

# ---- 2) nginx config (only ${API_ORIGIN} is substituted; nginx's own $vars are untouched) ----
render() { sed -e "s#\${API_ORIGIN}#${API_ORIGIN}#g" "$1" > "$2"; }
mkdir -p "$CONF_DIR" "$SNIPPET_DIR"
render "$TEMPLATE_DIR/default.conf.template" "$CONF_DIR/default.conf"
render "$TEMPLATE_DIR/security-headers.conf.template" "$SNIPPET_DIR/security-headers.conf"

echo "[runtime-config] OK: API=$API_URL storage=$TOKEN_STORAGE auth=$AUTH_MODE locale=$DEFAULT_LOCALE"
