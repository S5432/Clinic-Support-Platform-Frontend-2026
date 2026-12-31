# Phase 4: Notifications, support, help and privacy

**Goal:** patients stay informed, get human help and control their data.

## Delivery split

- **Part 1:** notifications, notification preferences, patient support case creation and tracking.
- **Part 2:** help articles/search, privacy requests, patient memory controls and guided actions.

See `PHASE_4_PART_1_IMPLEMENTATION.md` for the current implementation details. Part 2 is intentionally not included in the Part 1 archive.

## Screens

| Route                         | Content                                                    | Endpoints                                                    |
| ----------------------------- | ---------------------------------------------------------- | ------------------------------------------------------------ |
| Bell and `/app/notifications` | Unread count, list, mark one or all read                   | `/notifications`, `/unread-count`, `/{id}/read`, `/read-all` |
| `/app/profile/notifications`  | Email, in-app, updates, reminders, language                | `GET/PATCH /notifications/preferences`                       |
| `/app/support`                | Own cases and "Contact the clinic" form                    | `GET /escalations/mine`, `POST /ai/tools/execute`            |
| `/app/help`                   | Published articles and search                              | `GET /knowledge/retrieval`, `/search`                        |
| `/app/privacy`                | Request access, export, correction, erasure or restriction | `GET/POST /privacy/requests`                                 |
| `/app/privacy/memory`         | Opt in, retention, view and delete memories                | `/knowledge/memory*`                                         |
| `/app/actions`                | Optional guided actions                                    | `GET /ai/tools`, `POST /ai/tools/execute`                    |

## Rules

- Poll unread count about every 60 seconds; pause when the tab is hidden.
- Contact form sends `escalate_to_human` with `category`, `subject` (4–160), `message` (10–2000), `priority` (`normal`, `high`, `urgent`), optional `appointment_id`.
- Show a clear note: this form is not for emergencies; call local emergency services. Do not promise a response time.
- Memory is off until the patient turns it on.
- Show article text as plain text or sanitized Markdown, never raw HTML.
- Actions: call once, show a preview when the status is `confirmation_required`, then call again with `user_confirmed: true`. Only the user's button press may set it. Do not style this as chat.

## Tests

Unread updates, case creation, sanitization, memory off by default, confirmation gate.

## Done when

- [x] A patient can raise a case and follow its status (Part 1 implementation; owner verification pending).
- [x] Optimistic updates are used only for "mark as read".

Part 1 implementation status is tracked in `PHASE_4_PART_1_IMPLEMENTATION.md`. Help, privacy, memory and guided actions remain in Part 2.
