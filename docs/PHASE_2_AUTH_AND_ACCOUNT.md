# Phase 2: Authentication and account

**Goal:** users can join, sign in securely and manage their account.

## Delivery split

- **Part 1 (current delivery):** patient registration, email verification and resend, password login, email MFA challenge/verification/resend, forgot password and reset password.
- **Part 2 (next delivery):** invitation preview/acceptance, profile management, password change, MFA enable/disable, active session listing/revocation and sign out everywhere.

## Screens
| Route | Content | Endpoints |
|---|---|---|
| `/register` | Name, email, password, language, timezone, privacy notice (required), marketing (optional) | `POST /auth/register` |
| `/verify-email` | Reads token, confirms result | `POST /auth/verify-email` |
| `/resend-verification` | Neutral reply either way | `POST /auth/resend-verification` |
| `/login` | `200` signs in; `202` goes to MFA | `POST /auth/login` |
| `/mfa` | 6-digit code, resend countdown | `POST /auth/mfa/verify`, `/resend` |
| `/forgot-password`, `/reset-password` | Recovery | matching `/auth/*` |
| `/accept-invitation` | Preview role, set password (min 12 characters) | `POST /auth/invitations/preview`, `/accept` |
| `/app/profile` | Name, phone, language, timezone | `GET/PATCH /users/me`, `GET /auth/me` |
| `/app/profile/security` | Change password, turn MFA on or off, sessions, sign out everywhere | `/auth/change-password`, `/auth/mfa/*`, `/auth/sessions`, `/auth/logout*` |

## Rules
- Passwords: 8–128 characters for patients, 12–128 for invitations.
- Remove tokens from the address bar after reading them.
- Keep the MFA challenge in memory only.
- Replace tokens after a password change (the response returns new ones).
- Changing language updates the UI, the header and the profile.
- Auth endpoints have a stricter rate limit (default 10 per minute). Show a countdown.

## Design
Glass panel over soft clinic light, logo draws in once, password strength hint, show/hide control, six-box code input that accepts paste.

## Tests
Register → verify → login; MFA; expired token; unverified login; invitation; session revoke; reload in cookie mode.

## Done when
- [ ] All flows pass end to end with console email links.
- [ ] No MFA challenge, verification token or password-reset token appears in storage, logs or URL history. Regular refresh-token handling remains governed by the Phase 0 setting (memory by default; optional sessionStorage mode; never localStorage).


## Implementation notes

- Patient registration uses `POST /auth/register` (not the deprecated `/users` registration route) and sends `full_name`, `preferred_language`, `timezone`, `accept_privacy_notice: true`, and optional `marketing_opt_in`.
- Login handles both `200` (tokens and profile) and `202` (`mfa_required`, opaque `mfa_token`, method and expiry). The MFA challenge is held in AuthContext memory only and is not written to URL, localStorage or sessionStorage.
- MFA verification uses `POST /auth/mfa/verify`; resend uses `POST /auth/mfa/resend`. The six-digit input supports paste and keyboard navigation.
- Auth endpoints use the shared API client, which retains cookie-mode CSRF handling, locale headers, timeout handling and `Retry-After` support.
- The default Vite proxy target and OpenAPI generation target remain port `8001`.

## Part 1 verification checklist

- [x] Registration UI sends required privacy consent and optional marketing preference.
- [x] Verify an email using a one-time token; the token is removed from the address bar.
- [x] Resend verification without revealing whether an account exists.
- [x] Sign in with password and handle `200` and `202` responses correctly.
- [x] Verify and resend the six-digit MFA code; challenge is memory-only.
- [x] Request a password reset and present the same neutral response for unknown addresses.
- [x] Reset password with a one-time token; all previous sessions are invalidated by the backend.
- [x] Add `Retry-After` countdown handling to registration, login, MFA, verification resend, verification, forgot-password and reset-password screens.
- [ ] Run the full local Playwright suite against the updated archive.
