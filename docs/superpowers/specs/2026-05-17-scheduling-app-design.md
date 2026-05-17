# Scheduling Application Design (Self‑Scheduling)

## Project Overview
A modern, minimalistic Nuxt 4 + TypeScript application for managing employee schedules. Departments define an anchor date and a periodic duration (days, weeks, months, or quarters). Within each period, managers create *needs* (job requirements) that are either *exact* (one specific employee for a time range) or *span* (a required number of employees for a time block). Employees can set availability (available, preferred, unavailable, preferred unavailable) and claim shifts. Managers approve or adjust shifts as needed.

## Data Model
| Entity | Key Attributes | Notes |
|---|---|---|
| **Location** | `name` | A physical site / group of departments |
| **Department** | `name`, `locationId` | Departments belong to a location |
| **SchedulePeriod** | `departmentId`, `anchorDate`, `duration`, `unit` (enum `days`\|`weeks`\|`months`\|`quarters`) | Distinct object; non‑overlapping windows derived from anchor + duration; each department can have multiple periods (e.g., quarterly) |
| **Job** | `title`, `departmentId` | Particular role within a department |
| **Employee** | `id`, `name`, `email`, `role` (`manager` \| `employee`) | Passwords stored hashed for auth |
| **EmployeeAssignment** | `employeeId`, `departmentId`, `primaryJobId`, `qualifiedJobIds[]` | Primary job is **department‑specific**; employee may have a different primary job per department |
| **Need** | `id`, `jobId`, `start`, `end`, `count`, `type` (`exact` \| `span`) | `type = exact` links to a single shift; `span` aggregates multiple shifts |
| **Shift** | `id`, `needId?`, `jobId`, `employeeId`, `start`, `end`, `status` (`pending` \| `assigned`) | `needId` null for spontaneous needs |
| **Availability** | `employeeId`, `start`, `end`, `type` (`available` \| `preferred` \| `unavailable` \| `preferred_unavailable`) | Used for visual overlays and manager advisories |

### Constraints
- **Shift Overlap**: No overlapping shifts for the same employee.
- **Availability Overlap**: Availability blocks may overlap with shifts.
- **Exact‑Need Coverage**: Shifts assigned to an *exact* need count only for that need.
- **Span‑Need Coverage**: Shifts within a span need time window count toward the need’s `count` **only if they are not linked to an exact need**.
- **Primary & Qualified Jobs**: Employees can claim shifts only for jobs they are qualified for in the relevant department.
- **Non‑overlapping Periods**: Each month/quarter/… is a distinct, non‑overlapping window; a date belongs to exactly one period.

## Authority & Role‑Based Access
| Route | Role | Function |
|---|---|---|
| `/login` | ‑ | Auth page |
| `/` | Manager, Employee | Main schedule – week‑grid view. Employees see open needs; managers see all needs & coverage status |
| `/settings` | Manager | CRUD: Locations, Departments (anchor/duration), Jobs, Employees, assignments |
| `/profile` | Employee | Set availability, view personal shifts |

Auth middleware redirects unauthenticated users to `/login`.

## Period Calculation Algorithm
```ts
function getPeriod(date: Date, start: Date, duration: number, unit: 'days'|'weeks'|'months'|'quarters'): { id: string; start: Date; end: Date } {
  const unitMs = { days: 86400e3, weeks: 604800e3, months: 2629746e3, quarters: 7889238e3 } as const;
  const ms = unitMs[unit];
  const offset = date.getTime() - start.getTime();
  const periodIndex = Math.floor(offset / ms);
  const periodStart = new Date(start.getTime() + periodIndex * ms);
  const periodEnd = new Date(periodStart.getTime() + ms);
  return { id: `${periodStart.toISOString()}`, start: periodStart, end: periodEnd };
}
```

## Calendar Grid Rendering
- Days of the current period appear as columns; hours or slots (default 30 min) as rows.
- Each cell is a container for: **needs** (background ring + count), **shifts** (div with employee name), **availability** overlays (light‑tint). Manager can add/edit cells directly via modal.
- Clicking a **needs** cell toggles a panel showing details & controls.
- Employees see “Open Needs” cards (as in the mockup) and can claim with a single click.

## Shift Claim & Auto‑Assign Flow
1. Employee clicks *Claim Shift*.
2. Backend (or Pinia action) checks:
   - Employee is qualified for the job.
   - No existing shift overlap.
   - Current filled count < need.count.
3. If all pass, create `Shift` with `status = pending` and link to `needId` if available.
4. Return success → UI updates; if the need becomes fully filled, highlight the need.
5. Manager can approve pending shifts via a bulk action or individually.

## Availability Editing
- Availability blocks appear as semi‑transparent stripes over the grid.
- Managers are flagged with a **preferred** overlay to indicate optimal coverage.
- Employees can toggle availability; system stores these in `Availability` records.

## Persistence Strategy
- **Best‑practice for a PoC**: Use Pinia stores for all entities; persist to `localStorage` via `pinia-plugin-persistedstate` (or via `IndexedDB`).
- For production launch, expose Nuxt server routes that delegate to a database (SQLite/PostgreSQL) with lifecycle hooks.

## Testing Outline (If TDD desired)
| Component | Test Goals |
|---|---|
| `ScheduleGrid` | Renders cells correctly; overlays show correctly; cell click launches panel |
| `ShiftClaim` | Prevents overlaps; respects need count; correctly links shifts to needs |
| `Availability` | Correctly overlays; toggling updates state |
| Auth flows | Login success/failure, role gating |

## Extensibility Notes
- **Multiple Period Types**: Store department’s `scheduleUnit` as enum; UI allows selecting period type.
- **Non‑standard Shifts**: Extend `Shift.duration` derived from `end - start` to support variable slot sizes.
- **Employee Self–Scheduling**: Future feature – employees can request and swap shifts via a drag‑drop interface.

## Future Improvements
- Migration to a real backend for persistence and concurrency control.
- Integration with calendar APIs (Google Calendar, Outlook) for external sync.
- Advanced conflict resolution UI for managers when multiple employees compete for a limited slot.
- Analytics dashboard: coverage heatmaps, employee utilization metrics.

**Purpose**: This spec captures high‑level architecture, data model, user flows, and key constraints.  Next step: *implement* according to this spec.
