# Design system: "Clear Glass Clinic"

## Direction

The interface should feel like a bright, calm, well-run clinic: frosted glass partitions, clean daylight, one clear signal color. Patients may be anxious and staff are busy, so readability comes before decoration.

**Signature element: the Day Line.** A time rail showing appointments in order with a live "now" marker. It is the hero of every dashboard. Spend visual boldness here and keep the rest quiet.

## Color tokens

| Token       | Light     | Dark      | Use                               |
| ----------- | --------- | --------- | --------------------------------- |
| `ink`       | `#0D2B36` | `#E6F4F4` | Text                              |
| `canvas`    | `#EEF5F6` | `#081C23` | Page background                   |
| `teal-600`  | `#0B7275` | `#45C4C0` | Primary actions, links            |
| `teal-900`  | `#0A3D46` | `#0E333C` | Sidebar, brand                    |
| `aqua-200`  | `#BFE9E4` | `#175158` | Highlights, ambient light         |
| `iris-500`  | `#5560C9` | `#99A2FF` | Secondary data, language features |
| `coral-600` | `#C23D2E` | `#FF8A78` | Urgent and destructive only       |

Status colors also carry an icon and a text label, never color alone.

| Appointment status  | Tone  | Icon (lucide)   |
| ------------------- | ----- | --------------- |
| held                | amber | `Timer`         |
| pending_approval    | iris  | `Hourglass`     |
| confirmed           | teal  | `CalendarCheck` |
| checked_in          | aqua  | `UserCheck`     |
| completed           | green | `CircleCheck`   |
| rejected, cancelled | gray  | `CircleX`       |
| no_show             | coral | `UserX`         |
| expired             | gray  | `ClockAlert`    |

## Typography

| Role                     | Font                 | Notes                               |
| ------------------------ | -------------------- | ----------------------------------- |
| Page titles, big figures | Source Serif 4, 600  | Gives the classic, trustworthy tone |
| Interface and body       | Figtree, 400/500/600 | Clear at small sizes                |

Scale: 12, 14, 16, 20, 25, 31, 39 px. Body is 16 px (14 px in dense tables). Use tabular numbers for times and counts. German and Portuguese text runs longer than English, so never fix button widths.

## Glass

Glass needs something behind it. Put two or three large, very soft aqua and iris light shapes on `canvas`.

| Surface      | Background opacity | Blur  | Used for                         |
| ------------ | ------------------ | ----- | -------------------------------- |
| Glass chrome | 60%                | 20 px | Top bar, sidebar, mobile tab bar |
| Glass card   | 72%                | 14 px | Dashboard cards, login panel     |
| Glass dialog | 85%                | 24 px | Modals, drawers, popovers        |
| Solid        | 96–100%            | none  | Tables, long forms, article text |

- Each glass surface has a 1 px light inner border and a soft teal-tinted shadow.
- Never stack glass on glass.
- Provide a solid fallback when `backdrop-filter` is unsupported or the user asks for reduced transparency.
- Text contrast must meet WCAG AA (4.5:1) over the worst background behind it.

Radius: 8 px inputs, 12 px buttons, 20 px cards, 28 px dialogs. Spacing: 4 px base.

## Logo

**Concept: two speech bubbles that form a medical cross.** A vertical rounded bubble and a horizontal one overlap; the overlap is lighter. It says care plus conversation in many languages.

- Mark in `teal-600` and `aqua-200`; wordmark "CareLingua" in Source Serif 4.
- Deliver as SVG: full lockup, mark only, one-color, light and dark, favicon.
- Do not use the red cross on white. That emblem is legally protected.

## Icons

Use lucide-react only, 1.75 px stroke, at 16, 20 or 24 px. Core set: `LayoutDashboard`, `CalendarDays`, `Stethoscope`, `Users`, `MapPin`, `Bell`, `LifeBuoy`, `BookOpen`, `ShieldCheck`, `Languages`, `Rocket`, `Settings`. Icon-only buttons need an accessible label and a tooltip.

## Buttons

| Variant   | Look                            | Use                    |
| --------- | ------------------------------- | ---------------------- |
| Primary   | Solid teal gradient, white text | One per view           |
| Secondary | Glass with teal border          | Alternative action     |
| Ghost     | Text only                       | Low priority           |
| Danger    | Coral                           | Cancel, delete, revoke |

Height 44 px on touch screens. All have hover, pressed, focus ring, loading and disabled states. Name the action ("Book appointment", not "Submit") and use the same verb in the success message.

In dark mode, primary buttons use dark text on the lighter teal.

## Motion

| Moment               | Motion                             | Duration      |
| -------------------- | ---------------------------------- | ------------- |
| Button press         | Scale to 0.98                      | 100 ms        |
| Dialog, drawer       | Fade and slide from its origin     | 220 ms        |
| Booking step change  | Slide in the direction of travel   | 240 ms        |
| Slot selected        | Slot expands into the summary card | 280 ms        |
| Booking confirmed    | Check mark draws once              | 600 ms        |
| First dashboard load | Day Line draws once                | 700 ms        |
| Loading              | Skeleton with soft shimmer         | While waiting |

Respect `prefers-reduced-motion`. No endless decorative animation, and no delay before users can act.

## Graphics

Custom SVG line illustrations in teal and aqua for empty states, login side panel and errors. Avoid stock photos of patients.

## Dashboard layout

```text
+----------+----------------------------------------------------+
|          |  Top bar: page title | search | language | bell | me|
| Sidebar  +----------------------------------------------------+
| (glass,  |  DAY LINE  08:00 ──●──────●───▲now───●──── 18:00   |
| deep     +-----------------+----------------+-----------------+
| teal)    |  Key figure     |  Key figure    |  Key figure     |
|          +-----------------+----------------+-----------------+
|          |  Work list (wider, solid)        |  Status chart   |
+----------+----------------------------------+-----------------+
```

- Tablet: sidebar collapses to icons.
- Mobile: bottom tab bar, one column, Day Line turns vertical.
- Text is left aligned; numbers in tables are right aligned.

| Role    | Day Line shows                                             | Figures                              | Lower panels                    |
| ------- | ---------------------------------------------------------- | ------------------------------------ | ------------------------------- |
| Patient | Own upcoming visits (next visit large when today is empty) | Upcoming, open support cases, unread | Next actions                    |
| Doctor  | Own appointments today                                     | Upcoming, open escalations, leads    | Appointment list, status chart  |
| Staff   | Appointments for assigned doctors                          | Pending requests, escalations, leads | Request queue                   |
| Admin   | Clinic day                                                 | Appointments, leads, escalations     | Status charts, launch readiness |
