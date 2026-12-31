# Phase 8: Controlled launch console

**Goal:** govern readiness, approval, onboarding and stabilization. Admin only.

## Screens under `/admin/launch`

| Screen        | Content                                                 | Endpoints under `/launch`               |
| ------------- | ------------------------------------------------------- | --------------------------------------- |
| Readiness     | Blockers, checklist (evidence needed to pass), training | `/readiness`, `/checklist`, `/training` |
| Pilots        | Test accounts, expiry, "synthetic data only" banner     | `/pilots`                               |
| Approvals     | Append-only history: approved, rejected, revoked        | `/production/approvals`                 |
| Onboarding    | invited → active or paused → completed or withdrawn     | `/onboarding`                           |
| Incidents     | open → investigating → mitigated → resolved → closed    | `/incidents`                            |
| Metrics       | Snapshot with "last updated" and manual refresh         | `/operations/metrics`                   |
| Stabilization | Reviews and closure report with print view              | `/stabilization/reviews*`               |

## Rules

- Confirm every action that changes launch or patient access.
- The latest approval decision wins. Refetch it before activating a patient.
- Resolving or closing an incident requires notes. Closed incidents offer "Create follow-up".
- Warn against entering patient identifiers or health data.
- Show server `409` blockers as a readable list.
- Never make up monitoring figures.

## Design

A horizontal gate diagram (readiness → pilot → approval → onboarding → stabilization) showing where the launch stands.

## Tests

Approval blocked then allowed; revocation blocks activation; duplicate onboarding; incident blocks closure.

## Done when

- [ ] The full launch sequence runs with synthetic accounts.
