# Phase 2: Authentication and account

**Goal:** users can join, sign in securely and manage their account.

## Delivery split

- **Part 1 (current delivery):** patient registration, email verification and resend, password login, email MFA challenge/verification/resend, forgot password and reset password.
- **Part 2 (current delivery):** invitation preview/acceptance, profile management, password change, MFA enable/disable, active session listing/revocation and sign out everywhere.

## Screens

| Route                                 | Content                                                                                    | Endpoints                                                                                               |
| ------------------------------------- | ------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------- |
| `/register`                           | Name, email, password, language, timezone, privacy notice (required), marketing (optional) | `POST /auth/register`                                                                                   |
| `/verify-email`                       | Reads token, confirms result                                                               | `POST /auth/verify-email`                                                                               |
| `/resend-verification`                | Neutral reply either way                                                                   | `POST /auth/resend-verification`                                                                        |
| `/login`                              | `200` signs in; `202` goes to MFA                                                          | `POST /auth/login`                                                                                      |
| `/mfa`                                | 6-digit code, resend countdown                                                             | `POST /auth/mfa/verify`, `/resend`                                                                      |
| `/forgot-password`, `/reset-password` | Recovery                                                                                   | matching `/auth/*`                                                                                      |
| `/accept-invitation`                  | Preview invited email/role/expiry, set password (min 12 characters)                        | `POST /auth/invitations/preview`, `/accept`                                                             |
| `/account`                            | Name, phone, language, timezone, marketing preference                                      | `GET/PATCH /users/me`                                                                                   |
| `/account/security`                   | Change password, turn MFA on or off, sessions, revoke a session, sign out everywhere       | `/auth/change-password`, `/auth/mfa/enable*`, `/auth/mfa/disable`, `/auth/sessions`, `/auth/logout-all` |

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
- [ ] Run local lint, typecheck, unit tests and production build against the updated archive.

## Part 2 implementation notes

- Invitation tokens are read once with the shared URL-token hook and removed from browser history before the preview request. The preview is public and returns only the invited email, optional name, role and expiry. Acceptance sends `token`, `password` (12–128 characters) and optional `full_name`; the user is sent to sign in after the API confirms acceptance.
- Profile editing uses only the fields accepted by `UserProfileUpdate`: `full_name`, `phone`, `preferred_language`, `timezone` and `marketing_opt_in`. The UI language changes after the server confirms a saved preferred language. Email and roles remain read-only.
- Password change sends `current_password` and `new_password`. On success the API returns a replacement token pair; body-token mode stores the new pair. The backend revokes other sessions.
- MFA enablement re-checks the current password, keeps the returned opaque enable challenge in component memory only, then confirms the six-digit emailed code. MFA disablement requires password confirmation and remains subject to backend role policy.
- Active sessions are loaded from `GET /auth/sessions`; the current session is marked and cannot be revoked from the other-device action. Other sessions are revoked with `DELETE /auth/sessions/{session_id}`. Sign out everywhere calls `POST /auth/logout-all` and clears local auth state only after server success.
- The account screens use the existing `/account` and `/account/security` application routes. The API server remains authoritative for permissions and MFA policy.

## Part 2 verification checklist

- [x] Preview an invitation and accept it with a 12–128 character password.
- [x] Edit supported profile fields and apply the selected language after save.
- [x] Change password and replace the current device token pair.
- [x] Enable MFA with password confirmation and a one-time emailed code.
- [x] Disable MFA with password confirmation; backend policy errors are surfaced.
- [x] List active sessions and revoke a non-current session.
- [x] Sign out every session and clear the local authenticated state after API success.
- [ ] Run local lint, typecheck, unit, E2E and production build checks against this archive.
