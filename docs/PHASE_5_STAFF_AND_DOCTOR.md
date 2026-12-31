# Phase 5: Staff and doctor workspace

**Goal:** daily clinic work in as few clicks as possible.

**Blockers:** gaps 3 and 4.

## Screens

| Screen                   | Content                                              | Endpoints                                     |
| ------------------------ | ---------------------------------------------------- | --------------------------------------------- |
| Dashboard                | Day Line, figures, status chart                      | `GET /dashboard/me`                           |
| Appointment board        | Day and week list, filters, detail drawer            | `GET /appointments`, `/{id}`, `/history`      |
| Status actions           | Approve, reject, check in, complete, no-show, cancel | `POST /appointments/{id}/...`                 |
| Schedule changes (staff) | Staff reschedule, reassign doctor                    | `/staff-reschedule`, `/reassign-doctor`       |
| Request queue (staff)    | Late cancel and reschedule requests                  | `/appointments/*-requests` and approve/reject |
| Escalations              | Queue, claim, assign, resolve                        | `/escalations*`                               |
| Leads                    | List, create, update, event history                  | `/leads*`                                     |
| Reports                  | Date range up to 366 days, counts by status          | `GET /reports/operations`                     |
| Knowledge search         | Staff-visible articles                               | `/knowledge/search`, `/retrieval`             |

## Rules

- Offer only actions that fit the current status, and still handle `409`.
- Ask confirmation for reject, cancel and no-show.
- On `409`, refetch and show what changed.
- Assigning an escalation or lead needs a list of staff. Staff cannot load one today (gap 3), so offer "Claim" first.
- Leads need `leads.read.assigned` or `leads.read.all`; hide the module if the server returns `403`.

## Design

Dense but calm: solid table surfaces, sticky filters, right-side drawer so the list stays in view. Keyboard shortcuts may be added for frequent actions.

## Tests

Role boundaries (doctor sees only own), each status transition, queue conflicts, report date validation.

## Done when

- [ ] A doctor can complete a day's appointments from one screen.
- [ ] Staff can clear requests and escalations without page reloads.
