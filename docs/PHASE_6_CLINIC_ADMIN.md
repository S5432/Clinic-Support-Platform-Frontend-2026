# Phase 6: Clinic administration

**Goal:** an admin can set up the clinic so patients can book.

## Screens, in setup order

| Screen        | Content                                              | Endpoints under `/clinic`             |
| ------------- | ---------------------------------------------------- | ------------------------------------- |
| Organization  | Name, timezone, languages, contacts                  | `/organization`                       |
| Locations     | Add, edit, deactivate                                | `/locations`                          |
| Doctors       | Profile, registration, eligibility review, locations | `/doctors*`                           |
| Staff         | Profile, primary location                            | `/staff*`                             |
| Services      | Details, translations in five languages, activation  | `/catalog/services*`                  |
| Resources     | Rooms and equipment                                  | `/catalog/resources*`                 |
| Links         | Service ↔ location, doctor, resource                 | `/catalog/services/{id}/...`          |
| Working hours | Weekly grid per location, doctor or resource         | `/scheduling/working-hours`           |
| Exceptions    | Holidays and closures on a calendar                  | `/scheduling/availability-exceptions` |
| Calendar sync | Connect, mapping, free/busy, sync, retry             | `/calendar/*` (not under `/clinic`)   |

## Extras

- A setup checklist on the admin dashboard showing what still blocks booking.
- Translation tabs that show which languages are missing.
- "Preview availability" using the real availability endpoint.
- Doctor and staff creation picks an existing account from `GET /admin/users`.

## Rules

- Working hours have no update endpoint: editing means delete and create, so warn if the second step fails.
- Confirm deactivation and deletion.
- Never show calendar provider tokens.

## Tests

Full setup on an empty database, then a patient booking. Daylight-saving boundaries in working hours.

## Done when

- [ ] A new clinic becomes bookable using only the UI.
