# Phase 2: Authentication and account

**Goal:** users can join, sign in securely and manage their account.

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
- [ ] No token appears in storage, logs or URL history.
