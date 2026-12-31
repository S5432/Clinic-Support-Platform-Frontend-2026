# Phase 7: Users, roles, knowledge and privacy governance

**Goal:** controlled access and controlled content.

## Screens

| Screen                  | Content                                                                             | Endpoints                                 |
| ----------------------- | ----------------------------------------------------------------------------------- | ----------------------------------------- |
| Users                   | Search, filter, paging, activate, deactivate, delete, revoke sessions               | `/admin/users*`, `POST /users`            |
| Invitations             | Invite staff, doctor or admin; resend; revoke                                       | `/admin/invitations*`                     |
| Roles                   | Permission matrix, new permission, audit events                                     | `/admin/rbac/*`                           |
| Assignments             | Link doctor and staff                                                               | `/admin/rbac/assignments/doctor-staff`    |
| Knowledge               | Documents, versions, translations, extract, submit, review, publish, reindex, audit | `/knowledge/*`                            |
| Privacy                 | Requests, classifications, retention, legal holds, sensitive access, vendors        | `/privacy/*`                              |
| Notification operations | Delivery health                                                                     | `GET /notifications/operations/dashboard` |

## Rules

- Knowledge lifecycle shown as a stepper: draft → in review → approved → published.
- "Published" and "searchable" are different: check `index-status`.
- Uploads are sent as base64; check size before reading the file (request cap applies).
- Running retention and deleting users need typed confirmation.
- Server blocks platform-only grants and super-admin changes; show those controls as locked.
- Assignments cannot be listed (gap 7): offer create only, with a clear note, or wait for the endpoint.
- Conversation access screens are postponed until conversations exist.

## Tests

Paging and filters, permission denial, full knowledge lifecycle, legal hold release.

## Done when

- [ ] An article goes from draft to patient-visible.
- [ ] A privacy request can be processed to completion.
