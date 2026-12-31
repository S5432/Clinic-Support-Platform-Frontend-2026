# Phase 1: Design system and app shell

**Goal:** the look of the product, built once and reused everywhere. Follow `01_DESIGN_SYSTEM.md`.

## Tasks
- [ ] Define color, type, spacing, radius, blur and motion tokens for light and dark.
- [ ] Draw the logo in all SVG variants and the favicon.
- [ ] Build components: GlassSurface, Button, IconButton, Input, Select, DatePicker, Checkbox, Switch, Tabs, Dialog, ConfirmDialog, Drawer, Toast, Tooltip, DataTable, StatusBadge, StatCard, DayLine, EmptyState, ErrorState, Skeleton, LanguageSwitcher.
- [ ] Build layouts: public (split screen with illustration) and app (sidebar, top bar, mobile tab bar).
- [ ] Build role-aware navigation from one config file. Users with several roles get a workspace switcher.
- [ ] Add route guards, `403`, `404` and error boundary pages.
- [ ] Add an internal `/dev/components` gallery, excluded from production.

## Navigation
| Workspace | Items |
|---|---|
| Patient `/app` | Dashboard, Book, Appointments, Support, Help, Notifications, Profile |
| Staff `/staff` | Dashboard, Appointments, Requests, Escalations, Leads, Knowledge |
| Doctor `/doctor` | Schedule, Appointments, Escalations, Leads, Knowledge |
| Admin `/admin` | Dashboard, Clinic, Services, Schedules, Users, Roles, Knowledge, Privacy, Launch |

`super_admin` uses the admin workspace.

## Tests
Keyboard use, dialog focus trap, automated contrast check, reduced motion, visual snapshots at 360, 768 and 1440 px.

## Done when
- [ ] All components work in both themes and pass axe checks.
- [ ] Long German labels do not break layouts.
- [ ] You approve the logo, colors and dashboard mock in the gallery.
