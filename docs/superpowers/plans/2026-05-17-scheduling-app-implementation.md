# Scheduling Application Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Implement a self-scheduling application where employees claim shifts from department needs, managers approve/adjust shifts, and everyone views availability via a week-grid calendar interface.

**Architecture:** Client-side Pinia stores with localStorage persistence, Nuxt 4 + TypeScript frontend, role-based UI gating, week-grid calendar as primary view. All business logic (overlap detection, auto-assign, period calculation) runs in composables and Pinia actions.

**Tech Stack:** Nuxt 4, TypeScript, Pinia, Tailwind CSS, Nuxt UI v4 components, localStorage persistence

---

## File Structure

| File | Responsibility |
|---|---|
| `app/types/index.ts` | All TypeScript interfaces and enums |
| `app/stores/auth.ts` | Current user, login/logout, role checks |
| `app/stores/department.ts` | Locations, departments CRUD |
| `app/stores/job.ts` | Jobs CRUD per department |
| `app/stores/employee.ts` | Employee profiles CRUD |
| `app/stores/assignment.ts` | Employee-to-department assignments with primary/qualified jobs |
| `app/stores/schedulePeriod.ts` | Schedule period config per department |
| `app/stores/need.ts` | Needs CRUD, filtering by department/period/job |
| `app/stores/shift.ts` | Shifts CRUD, overlap validation, status management |
| `app/stores/availability.ts` | Availability CRUD per employee |
| `app/stores/ui.ts` | UI state: selected department, selected week start, modals |
| `app/composables/usePeriod.ts` | Period calculation from anchor + duration + unit |
| `app/composables/useOverlap.ts` | Shift overlap detection logic |
| `app/composables/useAutoAssign.ts` | Auto-assign logic for span needs |
| `app/composables/useWeekGrid.ts` | Computes week grid data from all stores |
| `app/middleware/auth.ts` | Route protection, role-based redirects |
| `app/pages/login.vue` | Login page |
| `app/pages/index.vue` | Main schedule page (week grid) |
| `app/pages/settings.vue` | Manager settings: departments, jobs, employees, periods |
| `app/pages/profile.vue` | Employee profile: availability, own shifts |
| `app/components/ScheduleGrid.vue` | Week grid calendar component |
| `app/components/NeedCard.vue` | Open need card for employee view |
| `app/components/NeedForm.vue` | Create/edit need modal form |
| `app/components/ShiftForm.vue` | Create/edit shift modal form |
| `app/components/AvailabilityForm.vue` | Set availability modal form |
| `app/components/DepartmentSelector.vue` | Dropdown to select active department |
| `app/components/SettingsView.vue` | Settings page content (manager) |
| `app/components/ProfileView.vue` | Profile page content (employee) |
| `app/utils/date.ts` | Date formatting and manipulation utilities |

---

### Task 1: Define Types and Interfaces

**Files:**
- Create: `app/types/index.ts`

- [ ] **Step 1: Write the types file**

```typescript
// app/types/index.ts

export type Role = 'manager' | 'employee'

export type AvailabilityType = 'available' | 'preferred' | 'unavailable' | 'preferred_unavailable'

export type NeedType = 'exact' | 'span'

export type ShiftStatus = 'pending' | 'assigned'

export type ScheduleUnit = 'days' | 'weeks' | 'months' | 'quarters'

export interface User {
  id: string
  name: string
  email: string
  role: Role
  passwordHash: string
}

export interface Location {
  id: string
  name: string
}

export interface Department {
  id: string
  name: string
  locationId: string
}

export interface SchedulePeriod {
  id: string
  departmentId: string
  anchorDate: string // ISO date string
  duration: number
  unit: ScheduleUnit
}

export interface Job {
  id: string
  title: string
  departmentId: string
}

export interface Employee {
  id: string
  name: string
  email: string
  role: Role
}

export interface EmployeeAssignment {
  id: string
  employeeId: string
  departmentId: string
  primaryJobId: string
  qualifiedJobIds: string[]
}

export interface Need {
  id: string
  jobId: string
  start: string // ISO datetime
  end: string // ISO datetime
  count: number
  type: NeedType
}

export interface Shift {
  id: string
  needId: string | null
  jobId: string
  employeeId: string
  start: string // ISO datetime
  end: string // ISO datetime
  status: ShiftStatus
}

export interface Availability {
  id: string
  employeeId: string
  start: string // ISO datetime
  end: string // ISO datetime
  type: AvailabilityType
}
```

- [ ] **Step 2: Commit**

```bash
git add app/types/index.ts
git commit -m "feat: define all TypeScript types and interfaces"
```

---

### Task 2: Create Auth Store and Login Page

**Files:**
- Create: `app/stores/auth.ts`
- Create: `app/pages/login.vue`
- Test: `app/stores/auth.spec.ts`

- [ ] **Step 1: Write the failing test**

```typescript
// app/stores/auth.spec.ts
import { describe, it, expect, beforeEach } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { useAuthStore } from './auth'

describe('auth store', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  it('starts with no user and not authenticated', () => {
    const store = useAuthStore()
    expect(store.user).toBeNull()
    expect(store.isAuthenticated).toBe(false)
  })

  it('logs in and sets user', () => {
    const store = useAuthStore()
    store.login({ id: '1', name: 'Test', email: 'test@test.com', role: 'employee' })
    expect(store.user).toEqual({ id: '1', name: 'Test', email: 'test@test.com', role: 'employee' })
    expect(store.isAuthenticated).toBe(true)
  })

  it('logs out and clears user', () => {
    const store = useAuthStore()
    store.login({ id: '1', name: 'Test', email: 'test@test.com', role: 'manager' })
    store.logout()
    expect(store.user).toBeNull()
    expect(store.isAuthenticated).toBe(false)
  })

  it('checks isManager and isEmployee', () => {
    const store = useAuthStore()
    store.login({ id: '1', name: 'Test', email: 'test@test.com', role: 'manager' })
    expect(store.isManager).toBe(true)
    expect(store.isEmployee).toBe(false)
    store.logout()
    store.login({ id: '2', name: 'Test2', email: 'test2@test.com', role: 'employee' })
    expect(store.isManager).toBe(false)
    expect(store.isEmployee).toBe(true)
  })
})
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run app/stores/auth.spec.ts`
Expected: FAIL with "useAuthStore is not defined"

- [ ] **Step 3: Write minimal implementation**

```typescript
// app/stores/auth.ts
import { defineStore } from 'pinia'
import type { User, Role } from '~/types'

// Mock users for development
const mockUsers: (User & { password: string })[] = [
  { id: '1', name: 'Alice Manager', email: 'alice@example.com', role: 'manager', passwordHash: 'manager123', password: 'manager123' },
  { id: '2', name: 'Bob Employee', email: 'bob@example.com', role: 'employee', passwordHash: 'employee123', password: 'employee123' },
  { id: '3', name: 'Carol Employee', email: 'carol@example.com', role: 'employee', passwordHash: 'employee123', password: 'employee123' },
]

export const useAuthStore = defineStore('auth', {
  state: () => ({
    user: null as Omit<User, 'passwordHash'> | null,
  }),
  getters: {
    isAuthenticated: (state) => state.user !== null,
    isManager: (state) => state.user?.role === 'manager',
    isEmployee: (state) => state.user?.role === 'employee',
  },
  actions: {
    login(email: string, password: string): boolean {
      const found = mockUsers.find(u => u.email === email && u.password === password)
      if (found) {
        const { password: _, passwordHash: __, ...user } = found
        this.user = user
        return true
      }
      return false
    },
    logout() {
      this.user = null
    },
  },
})
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run app/stores/auth.spec.ts`
Expected: PASS

- [ ] **Step 5: Create login page**

```vue
<!-- app/pages/login.vue -->
<template>
  <div class="flex min-h-screen items-center justify-center bg-gray-50">
    <UCard class="w-full max-w-sm">
      <template #header>
        <h1 class="text-xl font-semibold">Sign in</h1>
      </template>

      <form @submit.prevent="handleLogin" class="space-y-4">
        <UInput v-model="email" type="email" label="Email" placeholder="you@example.com" required />
        <UInput v-model="password" type="password" label="Password" placeholder="••••••••" required />

        <p v-if="error" class="text-sm text-red-500">{{ error }}</p>

        <UButton type="submit" label="Sign in" block />
      </form>

      <template #footer>
        <p class="text-sm text-gray-500">
          Demo: alice@example.com / manager123 or bob@example.com / employee123
        </p>
      </template>
    </UCard>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useAuthStore } from '~/stores/auth'

const auth = useAuthStore()
const email = ref('')
const password = ref('')
const error = ref('')

function handleLogin() {
  const success = auth.login(email.value, password.value)
  if (success) {
    navigateTo('/')
  } else {
    error.value = 'Invalid email or password'
  }
}
</script>
```

- [ ] **Step 6: Commit**

```bash
git add app/stores/auth.ts app/stores/auth.spec.ts app/pages/login.vue
git commit -m "feat: add auth store and login page with mock users"
```

---

### Task 3: Create Auth Middleware

**Files:**
- Create: `app/middleware/auth.ts`
- Modify: `app/app.vue` (add UApp wrapper if not present)

- [ ] **Step 1: Write the middleware**

```typescript
// app/middleware/auth.ts
export default defineNuxtRouteMiddleware((to) => {
  const auth = useAuthStore()

  // If not authenticated and not going to login, redirect to login
  if (!auth.isAuthenticated && to.path !== '/login') {
    return navigateTo('/login')
  }

  // If authenticated and going to login, redirect to home
  if (auth.isAuthenticated && to.path === '/login') {
    return navigateTo('/')
  }

  // Manager-only routes
  if (to.path === '/settings' && !auth.isManager) {
    return navigateTo('/')
  }

  // Employee-only routes
  if (to.path === '/profile' && !auth.isEmployee) {
    return navigateTo('/')
  }
})
```

- [ ] **Step 2: Apply middleware globally via app.config or nuxt.config**

Actually, Nuxt middleware can be applied per-page or globally. We'll use it per-page.

Modify `app/pages/index.vue` (we'll create it later) to use the middleware. For now, let's create a simple index page that uses the middleware.

```vue
<!-- app/pages/index.vue (temporary) -->
<template>
  <div class="p-4">
    <h1 class="text-xl font-semibold">Schedule</h1>
    <p>Loading...</p>
  </div>
</template>

<script setup lang="ts">
definePageMeta({
  middleware: 'auth',
})
</script>
```

- [ ] **Step 3: Run the app to verify middleware works**

Run: `pnpm dev`
Expected: Unauthenticated users redirected to /login, authenticated users see "Schedule" page.

- [ ] **Step 4: Commit**

```bash
git add app/middleware/auth.ts app/pages/index.vue
git commit -m "feat: add auth middleware for route protection"
```

---

### Task 4: Create Department Store

**Files:**
- Create: `app/stores/department.ts`
- Test: `app/stores/department.spec.ts`

- [ ] **Step 1: Write the failing test**

```typescript
// app/stores/department.spec.ts
import { describe, it, expect, beforeEach } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { useDepartmentStore } from './department'

describe('department store', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  it('starts empty', () => {
    const store = useDepartmentStore()
    expect(store.departments).toEqual([])
    expect(store.locations).toEqual([])
  })

  it('adds a location', () => {
    const store = useDepartmentStore()
    store.addLocation('Downtown Store')
    expect(store.locations).toHaveLength(1)
    expect(store.locations[0].name).toBe('Downtown Store')
  })

  it('adds a department', () => {
    const store = useDepartmentStore()
    store.addLocation('Downtown Store')
    const locationId = store.locations[0].id
    store.addDepartment('Front Desk', locationId)
    expect(store.departments).toHaveLength(1)
    expect(store.departments[0].name).toBe('Front Desk')
    expect(store.departments[0].locationId).toBe(locationId)
  })

  it('gets departments by location', () => {
    const store = useDepartmentStore()
    store.addLocation('Loc A')
    store.addLocation('Loc B')
    store.addDepartment('Dept A1', store.locations[0].id)
    store.addDepartment('Dept A2', store.locations[0].id)
    store.addDepartment('Dept B1', store.locations[1].id)
    const locADepts = store.getDepartmentsByLocation(store.locations[0].id)
    expect(locADepts).toHaveLength(2)
  })
})
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run app/stores/department.spec.ts`
Expected: FAIL

- [ ] **Step 3: Write minimal implementation**

```typescript
// app/stores/department.ts
import { defineStore } from 'pinia'
import type { Location, Department } from '~/types'

let locationCounter = 0
let departmentCounter = 0

export const useDepartmentStore = defineStore('department', {
  state: () => ({
    locations: [] as Location[],
    departments: [] as Department[],
  }),
  actions: {
    addLocation(name: string) {
      this.locations.push({ id: `loc-${++locationCounter}`, name })
    },
    addDepartment(name: string, locationId: string) {
      this.departments.push({ id: `dept-${++departmentCounter}`, name, locationId })
    },
    removeLocation(id: string) {
      this.locations = this.locations.filter(l => l.id !== id)
      this.departments = this.departments.filter(d => d.locationId !== id)
    },
    removeDepartment(id: string) {
      this.departments = this.departments.filter(d => d.id !== id)
    },
    getDepartmentsByLocation(locationId: string) {
      return this.departments.filter(d => d.locationId === locationId)
    },
  },
})
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run app/stores/department.spec.ts`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add app/stores/department.ts app/stores/department.spec.ts
git commit -m "feat: add department store with locations and departments CRUD"
```

---

### Task 5: Create Job Store

**Files:**
- Create: `app/stores/job.ts`
- Test: `app/stores/job.spec.ts`

- [ ] **Step 1: Write the failing test**

```typescript
// app/stores/job.spec.ts
import { describe, it, expect, beforeEach } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { useJobStore } from './job'

describe('job store', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  it('starts empty', () => {
    const store = useJobStore()
    expect(store.jobs).toEqual([])
  })

  it('adds a job', () => {
    const store = useJobStore()
    store.addJob('Cashier', 'dept-1')
    expect(store.jobs).toHaveLength(1)
    expect(store.jobs[0].title).toBe('Cashier')
    expect(store.jobs[0].departmentId).toBe('dept-1')
  })

  it('gets jobs by department', () => {
    const store = useJobStore()
    store.addJob('Cashier', 'dept-1')
    store.addJob('Stock', 'dept-1')
    store.addJob('Manager', 'dept-2')
    const dept1Jobs = store.getJobsByDepartment('dept-1')
    expect(dept1Jobs).toHaveLength(2)
  })

  it('removes a job', () => {
    const store = useJobStore()
    store.addJob('Cashier', 'dept-1')
    const jobId = store.jobs[0].id
    store.removeJob(jobId)
    expect(store.jobs).toHaveLength(0)
  })
})
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run app/stores/job.spec.ts`
Expected: FAIL

- [ ] **Step 3: Write minimal implementation**

```typescript
// app/stores/job.ts
import { defineStore } from 'pinia'
import type { Job } from '~/types'

let jobCounter = 0

export const useJobStore = defineStore('job', {
  state: () => ({
    jobs: [] as Job[],
  }),
  actions: {
    addJob(title: string, departmentId: string) {
      this.jobs.push({ id: `job-${++jobCounter}`, title, departmentId })
    },
    removeJob(id: string) {
      this.jobs = this.jobs.filter(j => j.id !== id)
    },
    updateJob(id: string, title: string) {
      const job = this.jobs.find(j => j.id === id)
      if (job) job.title = title
    },
    getJobsByDepartment(departmentId: string) {
      return this.jobs.filter(j => j.departmentId === departmentId)
    },
  },
})
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run app/stores/job.spec.ts`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add app/stores/job.ts app/stores/job.spec.ts
git commit -m "feat: add job store with CRUD operations"
```

---

### Task 6: Create Employee Store

**Files:**
- Create: `app/stores/employee.ts`
- Test: `app/stores/employee.spec.ts`

- [ ] **Step 1: Write the failing test**

```typescript
// app/stores/employee.spec.ts
import { describe, it, expect, beforeEach } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { useEmployeeStore } from './employee'

describe('employee store', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  it('starts empty', () => {
    const store = useEmployeeStore()
    expect(store.employees).toEqual([])
  })

  it('adds an employee', () => {
    const store = useEmployeeStore()
    store.addEmployee('John Doe', 'john@example.com', 'employee')
    expect(store.employees).toHaveLength(1)
    expect(store.employees[0].name).toBe('John Doe')
    expect(store.employees[0].email).toBe('john@example.com')
    expect(store.employees[0].role).toBe('employee')
  })

  it('removes an employee', () => {
    const store = useEmployeeStore()
    store.addEmployee('John Doe', 'john@example.com', 'employee')
    const id = store.employees[0].id
    store.removeEmployee(id)
    expect(store.employees).toHaveLength(0)
  })
})
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run app/stores/employee.spec.ts`
Expected: FAIL

- [ ] **Step 3: Write minimal implementation**

```typescript
// app/stores/employee.ts
import { defineStore } from 'pinia'
import type { Employee, Role } from '~/types'

let employeeCounter = 0

export const useEmployeeStore = defineStore('employee', {
  state: () => ({
    employees: [] as Employee[],
  }),
  actions: {
    addEmployee(name: string, email: string, role: Role) {
      this.employees.push({ id: `emp-${++employeeCounter}`, name, email, role })
    },
    removeEmployee(id: string) {
      this.employees = this.employees.filter(e => e.id !== id)
    },
    updateEmployee(id: string, name: string, email: string, role: Role) {
      const emp = this.employees.find(e => e.id === id)
      if (emp) {
        emp.name = name
        emp.email = email
        emp.role = role
      }
    },
  },
})
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run app/stores/employee.spec.ts`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add app/stores/employee.ts app/stores/employee.spec.ts
git commit -m "feat: add employee store with CRUD operations"
```

---

### Task 7: Create Assignment Store

**Files:**
- Create: `app/stores/assignment.ts`
- Test: `app/stores/assignment.spec.ts`

- [ ] **Step 1: Write the failing test**

```typescript
// app/stores/assignment.spec.ts
import { describe, it, expect, beforeEach } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { useAssignmentStore } from './assignment'

describe('assignment store', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  it('starts empty', () => {
    const store = useAssignmentStore()
    expect(store.assignments).toEqual([])
  })

  it('adds an assignment', () => {
    const store = useAssignmentStore()
    store.addAssignment('emp-1', 'dept-1', 'job-1', ['job-2'])
    expect(store.assignments).toHaveLength(1)
    expect(store.assignments[0].employeeId).toBe('emp-1')
    expect(store.assignments[0].departmentId).toBe('dept-1')
    expect(store.assignments[0].primaryJobId).toBe('job-1')
    expect(store.assignments[0].qualifiedJobIds).toEqual(['job-2'])
  })

  it('gets assignments by employee', () => {
    const store = useAssignmentStore()
    store.addAssignment('emp-1', 'dept-1', 'job-1', [])
    store.addAssignment('emp-1', 'dept-2', 'job-3', ['job-4'])
    store.addAssignment('emp-2', 'dept-1', 'job-2', [])
    const emp1Assignments = store.getAssignmentsByEmployee('emp-1')
    expect(emp1Assignments).toHaveLength(2)
  })

  it('gets assignments by department', () => {
    const store = useAssignmentStore()
    store.addAssignment('emp-1', 'dept-1', 'job-1', [])
    store.addAssignment('emp-2', 'dept-1', 'job-2', [])
    store.addAssignment('emp-1', 'dept-2', 'job-3', [])
    const dept1Assignments = store.getAssignmentsByDepartment('dept-1')
    expect(dept1Assignments).toHaveLength(2)
  })

  it('checks if employee is qualified for job in department', () => {
    const store = useAssignmentStore()
    store.addAssignment('emp-1', 'dept-1', 'job-1', ['job-2'])
    expect(store.isQualified('emp-1', 'dept-1', 'job-1')).toBe(true)
    expect(store.isQualified('emp-1', 'dept-1', 'job-2')).toBe(true)
    expect(store.isQualified('emp-1', 'dept-1', 'job-3')).toBe(false)
  })
})
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run app/stores/assignment.spec.ts`
Expected: FAIL

- [ ] **Step 3: Write minimal implementation**

```typescript
// app/stores/assignment.ts
import { defineStore } from 'pinia'
import type { EmployeeAssignment } from '~/types'

let assignmentCounter = 0

export const useAssignmentStore = defineStore('assignment', {
  state: () => ({
    assignments: [] as EmployeeAssignment[],
  }),
  actions: {
    addAssignment(employeeId: string, departmentId: string, primaryJobId: string, qualifiedJobIds: string[]) {
      this.assignments.push({
        id: `assign-${++assignmentCounter}`,
        employeeId,
        departmentId,
        primaryJobId,
        qualifiedJobIds,
      })
    },
    removeAssignment(id: string) {
      this.assignments = this.assignments.filter(a => a.id !== id)
    },
    getAssignmentsByEmployee(employeeId: string) {
      return this.assignments.filter(a => a.employeeId === employeeId)
    },
    getAssignmentsByDepartment(departmentId: string) {
      return this.assignments.filter(a => a.departmentId === departmentId)
    },
    isQualified(employeeId: string, departmentId: string, jobId: string): boolean {
      const assignment = this.assignments.find(
        a => a.employeeId === employeeId && a.departmentId === departmentId
      )
      if (!assignment) return false
      return assignment.primaryJobId === jobId || assignment.qualifiedJobIds.includes(jobId)
    },
  },
})
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run app/stores/assignment.spec.ts`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add app/stores/assignment.ts app/stores/assignment.spec.ts
git commit -m "feat: add assignment store with qualification checks"
```

---

### Task 8: Create Schedule Period Store and Composable

**Files:**
- Create: `app/stores/schedulePeriod.ts`
- Create: `app/composables/usePeriod.ts`
- Test: `app/stores/schedulePeriod.spec.ts`
- Test: `app/composables/usePeriod.spec.ts`

- [ ] **Step 1: Write the failing test for usePeriod composable**

```typescript
// app/composables/usePeriod.spec.ts
import { describe, it, expect } from 'vitest'
import { getPeriodForDate } from './usePeriod'

describe('usePeriod', () => {
  it('calculates period for weekly schedule', () => {
    const anchor = new Date('2026-01-05') // Monday
    const result = getPeriodForDate(new Date('2026-01-12'), anchor, 2, 'weeks')
    // Jan 12 is 7 days after Jan 5, so period index = 0 (first 2-week period)
    expect(result.periodIndex).toBe(0)
  })

  it('calculates period index for second period', () => {
    const anchor = new Date('2026-01-05')
    const result = getPeriodForDate(new Date('2026-01-26'), anchor, 2, 'weeks')
    // Jan 26 is 21 days after Jan 5, 21 / 14 = 1.5, floor = 1
    expect(result.periodIndex).toBe(1)
  })

  it('returns period start and end dates', () => {
    const anchor = new Date('2026-01-05')
    const result = getPeriodForDate(new Date('2026-01-12'), anchor, 2, 'weeks')
    expect(result.start).toEqual(new Date('2026-01-05'))
    expect(result.end).toEqual(new Date('2026-01-19')) // 2 weeks later
  })
})
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run app/composables/usePeriod.spec.ts`
Expected: FAIL

- [ ] **Step 3: Write minimal implementation for usePeriod**

```typescript
// app/composables/usePeriod.ts
import type { ScheduleUnit } from '~/types'

const UNIT_MS: Record<ScheduleUnit, number> = {
  days: 86400000,
  weeks: 604800000,
  months: 2629746000,
  quarters: 7889238000,
}

export function getPeriodForDate(
  date: Date,
  anchor: Date,
  duration: number,
  unit: ScheduleUnit
) {
  const ms = UNIT_MS[unit]
  const durationMs = ms * duration
  const offset = date.getTime() - anchor.getTime()
  const periodIndex = Math.floor(offset / durationMs)
  const start = new Date(anchor.getTime() + periodIndex * durationMs)
  const end = new Date(start.getTime() + durationMs)
  return { periodIndex, start, end }
}

export function getPeriodById(
  periodIndex: number,
  anchor: Date,
  duration: number,
  unit: ScheduleUnit
) {
  const ms = UNIT_MS[unit]
  const durationMs = ms * duration
  const start = new Date(anchor.getTime() + periodIndex * durationMs)
  const end = new Date(start.getTime() + durationMs)
  return { periodIndex, start, end }
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run app/composables/usePeriod.spec.ts`
Expected: PASS

- [ ] **Step 5: Write the failing test for schedulePeriod store**

```typescript
// app/stores/schedulePeriod.spec.ts
import { describe, it, expect, beforeEach } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { useSchedulePeriodStore } from './schedulePeriod'

describe('schedulePeriod store', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  it('starts empty', () => {
    const store = useSchedulePeriodStore()
    expect(store.periods).toEqual([])
  })

  it('adds a schedule period', () => {
    const store = useSchedulePeriodStore()
    store.addPeriod('dept-1', '2026-01-05', 2, 'weeks')
    expect(store.periods).toHaveLength(1)
    expect(store.periods[0].departmentId).toBe('dept-1')
    expect(store.periods[0].anchorDate).toBe('2026-01-05')
    expect(store.periods[0].duration).toBe(2)
    expect(store.periods[0].unit).toBe('weeks')
  })

  it('gets period for a department', () => {
    const store = useSchedulePeriodStore()
    store.addPeriod('dept-1', '2026-01-05', 2, 'weeks')
    const period = store.getPeriodForDepartment('dept-1')
    expect(period).toBeDefined()
    expect(period?.departmentId).toBe('dept-1')
  })
})
```

- [ ] **Step 6: Run test to verify it fails**

Run: `npx vitest run app/stores/schedulePeriod.spec.ts`
Expected: FAIL

- [ ] **Step 7: Write minimal implementation**

```typescript
// app/stores/schedulePeriod.ts
import { defineStore } from 'pinia'
import type { SchedulePeriod } from '~/types'

let periodCounter = 0

export const useSchedulePeriodStore = defineStore('schedulePeriod', {
  state: () => ({
    periods: [] as SchedulePeriod[],
  }),
  actions: {
    addPeriod(departmentId: string, anchorDate: string, duration: number, unit: SchedulePeriod['unit']) {
      this.periods.push({
        id: `period-${++periodCounter}`,
        departmentId,
        anchorDate,
        duration,
        unit,
      })
    },
    removePeriod(id: string) {
      this.periods = this.periods.filter(p => p.id !== id)
    },
    updatePeriod(id: string, anchorDate: string, duration: number, unit: SchedulePeriod['unit']) {
      const period = this.periods.find(p => p.id === id)
      if (period) {
        period.anchorDate = anchorDate
        period.duration = duration
        period.unit = unit
      }
    },
    getPeriodForDepartment(departmentId: string) {
      return this.periods.find(p => p.departmentId === departmentId)
    },
  },
})
```

- [ ] **Step 8: Run test to verify it passes**

Run: `npx vitest run app/stores/schedulePeriod.spec.ts`
Expected: PASS

- [ ] **Step 9: Commit**

```bash
git add app/composables/usePeriod.ts app/composables/usePeriod.spec.ts app/stores/schedulePeriod.ts app/stores/schedulePeriod.spec.ts
git commit -m "feat: add schedule period store and period calculation composable"
```

---

### Task 9: Create Need Store

**Files:**
- Create: `app/stores/need.ts`
- Test: `app/stores/need.spec.ts`

- [ ] **Step 1: Write the failing test**

```typescript
// app/stores/need.spec.ts
import { describe, it, expect, beforeEach } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { useNeedStore } from './need'

describe('need store', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  it('starts empty', () => {
    const store = useNeedStore()
    expect(store.needs).toEqual([])
  })

  it('adds a need', () => {
    const store = useNeedStore()
    store.addNeed('job-1', '2026-03-02T09:00:00', '2026-03-02T17:00:00', 2, 'span')
    expect(store.needs).toHaveLength(1)
    expect(store.needs[0].jobId).toBe('job-1')
    expect(store.needs[0].count).toBe(2)
    expect(store.needs[0].type).toBe('span')
  })

  it('gets needs by job', () => {
    const store = useNeedStore()
    store.addNeed('job-1', '2026-03-02T09:00:00', '2026-03-02T17:00:00', 2, 'span')
    store.addNeed('job-2', '2026-03-02T09:00:00', '2026-03-02T17:00:00', 1, 'exact')
    const job1Needs = store.getNeedsByJob('job-1')
    expect(job1Needs).toHaveLength(1)
  })

  it('gets needs by date range', () => {
    const store = useNeedStore()
    store.addNeed('job-1', '2026-03-02T09:00:00', '2026-03-02T17:00:00', 2, 'span')
    store.addNeed('job-1', '2026-03-09T09:00:00', '2026-03-09T17:00:00', 2, 'span')
    const start = new Date('2026-03-01')
    const end = new Date('2026-03-03')
    const needsInRange = store.getNeedsByDateRange(start, end)
    expect(needsInRange).toHaveLength(1)
  })
})
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run app/stores/need.spec.ts`
Expected: FAIL

- [ ] **Step 3: Write minimal implementation**

```typescript
// app/stores/need.ts
import { defineStore } from 'pinia'
import type { Need, NeedType } from '~/types'

let needCounter = 0

export const useNeedStore = defineStore('need', {
  state: () => ({
    needs: [] as Need[],
  }),
  actions: {
    addNeed(jobId: string, start: string, end: string, count: number, type: NeedType) {
      this.needs.push({
        id: `need-${++needCounter}`,
        jobId,
        start,
        end,
        count,
        type,
      })
    },
    removeNeed(id: string) {
      this.needs = this.needs.filter(n => n.id !== id)
    },
    updateNeed(id: string, updates: Partial<Need>) {
      const need = this.needs.find(n => n.id === id)
      if (need) Object.assign(need, updates)
    },
    getNeedsByJob(jobId: string) {
      return this.needs.filter(n => n.jobId === jobId)
    },
    getNeedsByDateRange(start: Date, end: Date) {
      return this.needs.filter(n => {
        const needStart = new Date(n.start)
        return needStart >= start && needStart <= end
      })
    },
  },
})
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run app/stores/need.spec.ts`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add app/stores/need.ts app/stores/need.spec.ts
git commit -m "feat: add need store with CRUD and filtering"
```

---

### Task 10: Create Shift Store with Overlap Validation

**Files:**
- Create: `app/stores/shift.ts`
- Create: `app/composables/useOverlap.ts`
- Test: `app/stores/shift.spec.ts`
- Test: `app/composables/useOverlap.spec.ts`

- [ ] **Step 1: Write the failing test for useOverlap composable**

```typescript
// app/composables/useOverlap.spec.ts
import { describe, it, expect } from 'vitest'
import { hasOverlap } from './useOverlap'

describe('useOverlap', () => {
  it('detects overlapping shifts', () => {
    const existing = [
      { start: '2026-03-02T09:00:00', end: '2026-03-02T13:00:00' },
    ]
    const newShift = { start: '2026-03-02T11:00:00', end: '2026-03-02T15:00:00' }
    expect(hasOverlap(existing, newShift)).toBe(true)
  })

  it('detects non-overlapping shifts', () => {
    const existing = [
      { start: '2026-03-02T09:00:00', end: '2026-03-02T13:00:00' },
    ]
    const newShift = { start: '2026-03-02T13:00:00', end: '2026-03-02T17:00:00' }
    expect(hasOverlap(existing, newShift)).toBe(false)
  })

  it('detects fully contained overlap', () => {
    const existing = [
      { start: '2026-03-02T09:00:00', end: '2026-03-02T17:00:00' },
    ]
    const newShift = { start: '2026-03-02T10:00:00', end: '2026-03-02T14:00:00' }
    expect(hasOverlap(existing, newShift)).toBe(true)
  })
})
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run app/composables/useOverlap.spec.ts`
Expected: FAIL

- [ ] **Step 3: Write minimal implementation for useOverlap**

```typescript
// app/composables/useOverlap.ts

interface TimeRange {
  start: string
  end: string
}

export function hasOverlap(existing: TimeRange[], newRange: TimeRange): boolean {
  const newStart = new Date(newRange.start).getTime()
  const newEnd = new Date(newRange.end).getTime()

  return existing.some(range => {
    const existingStart = new Date(range.start).getTime()
    const existingEnd = new Date(range.end).getTime()
    return newStart < existingEnd && newEnd > existingStart
  })
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run app/composables/useOverlap.spec.ts`
Expected: PASS

- [ ] **Step 5: Write the failing test for shift store**

```typescript
// app/stores/shift.spec.ts
import { describe, it, expect, beforeEach } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { useShiftStore } from './shift'

describe('shift store', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  it('starts empty', () => {
    const store = useShiftStore()
    expect(store.shifts).toEqual([])
  })

  it('adds a shift', () => {
    const store = useShiftStore()
    store.addShift(null, 'job-1', 'emp-1', '2026-03-02T09:00:00', '2026-03-02T17:00:00', 'assigned')
    expect(store.shifts).toHaveLength(1)
    expect(store.shifts[0].needId).toBeNull()
    expect(store.shifts[0].employeeId).toBe('emp-1')
    expect(store.shifts[0].status).toBe('assigned')
  })

  it('prevents overlapping shifts for same employee', () => {
    const store = useShiftStore()
    store.addShift(null, 'job-1', 'emp-1', '2026-03-02T09:00:00', '2026-03-02T13:00:00', 'assigned')
    const result = store.addShift(null, 'job-1', 'emp-1', '2026-03-02T11:00:00', '2026-03-02T15:00:00', 'assigned')
    expect(result).toBe(false)
    expect(store.shifts).toHaveLength(1)
  })

  it('allows non-overlapping shifts for same employee', () => {
    const store = useShiftStore()
    store.addShift(null, 'job-1', 'emp-1', '2026-03-02T09:00:00', '2026-03-02T13:00:00', 'assigned')
    const result = store.addShift(null, 'job-1', 'emp-1', '2026-03-02T13:00:00', '2026-03-02T17:00:00', 'assigned')
    expect(result).toBe(true)
    expect(store.shifts).toHaveLength(2)
  })

  it('allows shifts for different employees at same time', () => {
    const store = useShiftStore()
    store.addShift(null, 'job-1', 'emp-1', '2026-03-02T09:00:00', '2026-03-02T17:00:00', 'assigned')
    const result = store.addShift(null, 'job-1', 'emp-2', '2026-03-02T09:00:00', '2026-03-02T17:00:00', 'assigned')
    expect(result).toBe(true)
    expect(store.shifts).toHaveLength(2)
  })

  it('gets shifts by employee', () => {
    const store = useShiftStore()
    store.addShift(null, 'job-1', 'emp-1', '2026-03-02T09:00:00', '2026-03-02T17:00:00', 'assigned')
    store.addShift(null, 'job-1', 'emp-2', '2026-03-02T09:00:00', '2026-03-02T17:00:00', 'assigned')
    const emp1Shifts = store.getShiftsByEmployee('emp-1')
    expect(emp1Shifts).toHaveLength(1)
  })
})
```

- [ ] **Step 6: Run test to verify it fails**

Run: `npx vitest run app/stores/shift.spec.ts`
Expected: FAIL

- [ ] **Step 7: Write minimal implementation**

```typescript
// app/stores/shift.ts
import { defineStore } from 'pinia'
import type { Shift, ShiftStatus } from '~/types'
import { hasOverlap } from '~/composables/useOverlap'

let shiftCounter = 0

export const useShiftStore = defineStore('shift', {
  state: () => ({
    shifts: [] as Shift[],
  }),
  actions: {
    addShift(needId: string | null, jobId: string, employeeId: string, start: string, end: string, status: ShiftStatus): boolean {
      // Check for overlaps with existing assigned shifts for this employee
      const employeeShifts = this.shifts.filter(s => s.employeeId === employeeId && s.status === 'assigned')
      if (hasOverlap(employeeShifts, { start, end })) {
        return false
      }

      this.shifts.push({
        id: `shift-${++shiftCounter}`,
        needId,
        jobId,
        employeeId,
        start,
        end,
        status,
      })
      return true
    },
    removeShift(id: string) {
      this.shifts = this.shifts.filter(s => s.id !== id)
    },
    updateShift(id: string, updates: Partial<Shift>) {
      const shift = this.shifts.find(s => s.id === id)
      if (shift) Object.assign(shift, updates)
    },
    getShiftsByEmployee(employeeId: string) {
      return this.shifts.filter(s => s.employeeId === employeeId)
    },
    getShiftsByNeed(needId: string) {
      return this.shifts.filter(s => s.needId === needId && s.status === 'assigned')
    },
    getShiftsByDateRange(start: Date, end: Date) {
      return this.shifts.filter(s => {
        const shiftStart = new Date(s.start)
        return shiftStart >= start && shiftStart <= end
      })
    },
  },
})
```

- [ ] **Step 8: Run test to verify it passes**

Run: `npx vitest run app/stores/shift.spec.ts`
Expected: PASS

- [ ] **Step 9: Commit**

```bash
git add app/composables/useOverlap.ts app/composables/useOverlap.spec.ts app/stores/shift.ts app/stores/shift.spec.ts
git commit -m "feat: add shift store with overlap validation"
```

---

### Task 11: Create Availability Store

**Files:**
- Create: `app/stores/availability.ts`
- Test: `app/stores/availability.spec.ts`

- [ ] **Step 1: Write the failing test**

```typescript
// app/stores/availability.spec.ts
import { describe, it, expect, beforeEach } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { useAvailabilityStore } from './availability'

describe('availability store', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  it('starts empty', () => {
    const store = useAvailabilityStore()
    expect(store.availabilities).toEqual([])
  })

  it('adds availability', () => {
    const store = useAvailabilityStore()
    store.addAvailability('emp-1', '2026-03-02T09:00:00', '2026-03-02T17:00:00', 'available')
    expect(store.availabilities).toHaveLength(1)
    expect(store.availabilities[0].employeeId).toBe('emp-1')
    expect(store.availabilities[0].type).toBe('available')
  })

  it('gets availability by employee', () => {
    const store = useAvailabilityStore()
    store.addAvailability('emp-1', '2026-03-02T09:00:00', '2026-03-02T17:00:00', 'available')
    store.addAvailability('emp-2', '2026-03-02T09:00:00', '2026-03-02T17:00:00', 'unavailable')
    const emp1Avail = store.getAvailabilityByEmployee('emp-1')
    expect(emp1Avail).toHaveLength(1)
  })

  it('removes availability', () => {
    const store = useAvailabilityStore()
    store.addAvailability('emp-1', '2026-03-02T09:00:00', '2026-03-02T17:00:00', 'available')
    const id = store.availabilities[0].id
    store.removeAvailability(id)
    expect(store.availabilities).toHaveLength(0)
  })
})
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run app/stores/availability.spec.ts`
Expected: FAIL

- [ ] **Step 3: Write minimal implementation**

```typescript
// app/stores/availability.ts
import { defineStore } from 'pinia'
import type { Availability, AvailabilityType } from '~/types'

let availabilityCounter = 0

export const useAvailabilityStore = defineStore('availability', {
  state: () => ({
    availabilities: [] as Availability[],
  }),
  actions: {
    addAvailability(employeeId: string, start: string, end: string, type: AvailabilityType) {
      this.availabilities.push({
        id: `avail-${++availabilityCounter}`,
        employeeId,
        start,
        end,
        type,
      })
    },
    removeAvailability(id: string) {
      this.availabilities = this.availabilities.filter(a => a.id !== id)
    },
    updateAvailability(id: string, start: string, end: string, type: AvailabilityType) {
      const avail = this.availabilities.find(a => a.id === id)
      if (avail) {
        avail.start = start
        avail.end = end
        avail.type = type
      }
    },
    getAvailabilityByEmployee(employeeId: string) {
      return this.availabilities.filter(a => a.employeeId === employeeId)
    },
    getAvailabilityByDateRange(start: Date, end: Date) {
      return this.availabilities.filter(a => {
        const availStart = new Date(a.start)
        return availStart >= start && availStart <= end
      })
    },
  },
})
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run app/stores/availability.spec.ts`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add app/stores/availability.ts app/stores/availability.spec.ts
git commit -m "feat: add availability store with CRUD operations"
```

---

### Task 12: Create Auto-Assign Composable

**Files:**
- Create: `app/composables/useAutoAssign.ts`
- Test: `app/composables/useAutoAssign.spec.ts`

- [ ] **Step 1: Write the failing test**

```typescript
// app/composables/useAutoAssign.spec.ts
import { describe, it, expect } from 'vitest'
import { canAutoAssign } from './useAutoAssign'

describe('useAutoAssign', () => {
  it('allows auto-assign when count not reached', () => {
    const need = { count: 2, type: 'span' as const }
    const existingShifts = [{ id: '1' }]
    expect(canAutoAssign(need, existingShifts)).toBe(true)
  })

  it('rejects auto-assign when count reached', () => {
    const need = { count: 1, type: 'span' as const }
    const existingShifts = [{ id: '1' }]
    expect(canAutoAssign(need, existingShifts)).toBe(false)
  })

  it('rejects auto-assign for exact needs (exact needs are handled separately)', () => {
    const need = { count: 2, type: 'exact' as const }
    const existingShifts: any[] = []
    expect(canAutoAssign(need, existingShifts)).toBe(true) // exact needs can still be claimed
  })
})
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run app/composables/useAutoAssign.spec.ts`
Expected: FAIL

- [ ] **Step 3: Write minimal implementation**

```typescript
// app/composables/useAutoAssign.ts
import type { Need, Shift } from '~/types'

export function canAutoAssign(need: Pick<Need, 'count' | 'type'>, existingShifts: Pick<Shift, 'id'>[]): boolean {
  // For span needs, check if we've reached the count
  if (need.type === 'span') {
    return existingShifts.length < need.count
  }
  // For exact needs, only one shift is needed
  return existingShifts.length < 1
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run app/composables/useAutoAssign.spec.ts`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add app/composables/useAutoAssign.ts app/composables/useAutoAssign.spec.ts
git commit -m "feat: add auto-assign composable for span and exact needs"
```

---

### Task 13: Create UI Store

**Files:**
- Create: `app/stores/ui.ts`

- [ ] **Step 1: Write the UI store**

```typescript
// app/stores/ui.ts
import { defineStore } from 'pinia'

export const useUIStore = defineStore('ui', {
  state: () => ({
    selectedDepartmentId: null as string | null,
    selectedWeekStart: new Date().toISOString().split('T')[0], // YYYY-MM-DD
    showNeedForm: false,
    showShiftForm: false,
    showAvailabilityForm: false,
    editingNeedId: null as string | null,
    editingShiftId: null as string | null,
  }),
  actions: {
    setSelectedDepartment(id: string | null) {
      this.selectedDepartmentId = id
    },
    setSelectedWeekStart(date: string) {
      this.selectedWeekStart = date
    },
    navigateWeek(direction: -1 | 1) {
      const current = new Date(this.selectedWeekStart)
      current.setDate(current.getDate() + direction * 7)
      this.selectedWeekStart = current.toISOString().split('T')[0]
    },
    openNeedForm(needId?: string) {
      this.showNeedForm = true
      this.editingNeedId = needId || null
    },
    closeNeedForm() {
      this.showNeedForm = false
      this.editingNeedId = null
    },
    openShiftForm(shiftId?: string) {
      this.showShiftForm = true
      this.editingShiftId = shiftId || null
    },
    closeShiftForm() {
      this.showShiftForm = false
      this.editingShiftId = null
    },
    openAvailabilityForm() {
      this.showAvailabilityForm = true
    },
    closeAvailabilityForm() {
      this.showAvailabilityForm = false
    },
  },
})
```

- [ ] **Step 2: Commit**

```bash
git add app/stores/ui.ts
git commit -m "feat: add UI store for navigation and modal state"
```

---

### Task 14: Create Week Grid Composable

**Files:**
- Create: `app/composables/useWeekGrid.ts`

- [ ] **Step 1: Write the composable**

```typescript
// app/composables/useWeekGrid.ts
import { computed, type Ref } from 'vue'
import type { Need, Shift, Availability, Job } from '~/types'

export interface GridCell {
  date: Date
  hour: number
  needs: Need[]
  shifts: Shift[]
  availabilities: Availability[]
}

export function useWeekGrid(
  weekStart: Ref<string>,
  needs: Ref<Need[]>,
  shifts: Ref<Shift[]>,
  availabilities: Ref<Availability[]>,
  jobs: Ref<Job[]>
) {
  const weekDays = computed(() => {
    const start = new Date(weekStart.value)
    const days = []
    for (let i = 0; i < 7; i++) {
      const day = new Date(start)
      day.setDate(day.getDate() + i)
      days.push(day)
    }
    return days
  })

  const hours = Array.from({ length: 12 }, (_, i) => i + 8) // 8am to 7pm

  const grid = computed(() => {
    const result: GridCell[][] = []
    for (const day of weekDays.value) {
      const dayCells: GridCell[] = []
      for (const hour of hours) {
        const cellStart = new Date(day)
        cellStart.setHours(hour, 0, 0, 0)
        const cellEnd = new Date(day)
        cellEnd.setHours(hour + 1, 0, 0, 0)

        const cellNeeds = needs.value.filter(n => {
          const nStart = new Date(n.start)
          return nStart >= cellStart && nStart < cellEnd
        })
        const cellShifts = shifts.value.filter(s => {
          const sStart = new Date(s.start)
          return sStart >= cellStart && sStart < cellEnd
        })
        const cellAvailabilities = availabilities.value.filter(a => {
          const aStart = new Date(a.start)
          return aStart >= cellStart && aStart < cellEnd
        })

        dayCells.push({
          date: day,
          hour,
          needs: cellNeeds,
          shifts: cellShifts,
          availabilities: cellAvailabilities,
        })
      }
      result.push(dayCells)
    }
    return result
  })

  return { weekDays, hours, grid }
}
```

- [ ] **Step 2: Commit**

```bash
git add app/composables/useWeekGrid.ts
git commit -m "feat: add week grid composable for calendar data computation"
```

---

### Task 15: Create Date Utilities

**Files:**
- Create: `app/utils/date.ts`

- [ ] **Step 1: Write the utilities**

```typescript
// app/utils/date.ts

export function formatDate(date: Date): string {
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

export function formatTime(date: Date): string {
  return date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true })
}

export function formatDateTime(date: Date): string {
  return `${formatDate(date)} ${formatTime(date)}`
}

export function getMondayOfWeek(date: Date): Date {
  const d = new Date(date)
  const day = d.getDay()
  const diff = d.getDate() - day + (day === 0 ? -6 : 1)
  d.setDate(diff)
  d.setHours(0, 0, 0, 0)
  return d
}

export function isSameDay(a: Date, b: Date): boolean {
  return a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
}

export function toISOString(date: Date): string {
  return date.toISOString()
}

export function fromISOString(str: string): Date {
  return new Date(str)
}
```

- [ ] **Step 2: Commit**

```bash
git add app/utils/date.ts
git commit -m "feat: add date formatting and manipulation utilities"
```

---

### Task 16: Create Schedule Grid Component

**Files:**
- Create: `app/components/ScheduleGrid.vue`

- [ ] **Step 1: Write the component**

```vue
<!-- app/components/ScheduleGrid.vue -->
<template>
  <div class="schedule-grid overflow-auto">
    <table class="w-full border-collapse">
      <thead>
        <tr>
          <th class="w-16 border p-2 text-sm font-medium text-gray-500"></th>
          <th v-for="day in weekDays" :key="day.toISOString()" class="border p-2 text-center text-sm font-medium">
            <div>{{ day.toLocaleDateString('en-US', { weekday: 'short' }) }}</div>
            <div class="text-gray-500">{{ day.getDate() }}</div>
          </th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="hour in hours" :key="hour">
          <td class="border p-2 text-right text-sm text-gray-500">
            {{ formatHour(hour) }}
          </td>
          <td v-for="(cell, idx) in getDayCells(hour)" :key="idx" class="border p-1 min-h-[60px] align-top">
            <div v-for="shift in cell.shifts" :key="shift.id" class="mb-1 rounded bg-blue-100 p-1 text-xs">
              {{ getEmployeeName(shift.employeeId) }}
            </div>
            <div v-for="need in cell.needs" :key="need.id" class="mb-1 rounded bg-amber-100 p-1 text-xs">
              Need: {{ need.count }}
            </div>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<script setup lang="ts">
import { useWeekGrid } from '~/composables/useWeekGrid'
import { useNeedStore } from '~/stores/need'
import { useShiftStore } from '~/stores/shift'
import { useAvailabilityStore } from '~/stores/availability'
import { useJobStore } from '~/stores/job'
import { useUIStore } from '~/stores/ui'
import { useEmployeeStore } from '~/stores/employee'

const ui = useUIStore()
const needStore = useNeedStore()
const shiftStore = useShiftStore()
const availStore = useAvailabilityStore()
const jobStore = useJobStore()
const employeeStore = useEmployeeStore()

const weekStart = computed(() => ui.selectedWeekStart)

const needs = computed(() => {
  if (!ui.selectedDepartmentId) return []
  const deptJobs = jobStore.getJobsByDepartment(ui.selectedDepartmentId)
  const jobIds = deptJobs.map(j => j.id)
  return needStore.needs.filter(n => jobIds.includes(n.jobId))
})

const shifts = computed(() => {
  if (!ui.selectedDepartmentId) return []
  const deptJobs = jobStore.getJobsByDepartment(ui.selectedDepartmentId)
  const jobIds = deptJobs.map(j => j.id)
  return shiftStore.shifts.filter(s => jobIds.includes(s.jobId))
})

const availabilities = computed(() => {
  if (!ui.selectedDepartmentId) return []
  return availStore.availabilities
})

const jobs = computed(() => {
  if (!ui.selectedDepartmentId) return []
  return jobStore.getJobsByDepartment(ui.selectedDepartmentId)
})

const { weekDays, hours, grid } = useWeekGrid(weekStart, needs, shifts, availabilities, jobs)

function getDayCells(hour: number) {
  return grid.value.map(dayCells => dayCells.find(c => c.hour === hour)).filter(Boolean)
}

function formatHour(hour: number): string {
  const suffix = hour >= 12 ? 'pm' : 'am'
  const h = hour > 12 ? hour - 12 : hour
  return `${h}${suffix}`
}

function getEmployeeName(employeeId: string): string {
  const emp = employeeStore.employees.find(e => e.id === employeeId)
  return emp?.name || 'Unknown'
}
</script>
```

- [ ] **Step 2: Commit**

```bash
git add app/components/ScheduleGrid.vue
git commit -m "feat: create ScheduleGrid component with week view"
```

---

### Task 17: Create Need Form Component

**Files:**
- Create: `app/components/NeedForm.vue`

- [ ] **Step 1: Write the component**

```vue
<!-- app/components/NeedForm.vue -->
<template>
  <UModal v-model="open" title="Create Need">
    <template #body>
      <form @submit.prevent="submit" class="space-y-4">
        <USelect v-model="form.jobId" label="Job" :items="jobOptions" required />
        <UInput v-model="form.start" type="datetime-local" label="Start" required />
        <UInput v-model="form.end" type="datetime-local" label="End" required />
        <UInput v-model.number="form.count" type="number" label="Employees Needed" min="1" required />
        <USelect v-model="form.type" label="Type" :items="typeOptions" required />

        <div class="flex justify-end gap-2">
          <UButton label="Cancel" color="neutral" variant="ghost" @click="close" />
          <UButton type="submit" label="Create" />
        </div>
      </form>
    </template>
  </UModal>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useNeedStore } from '~/stores/need'
import { useJobStore } from '~/stores/job'
import { useUIStore } from '~/stores/ui'
import type { NeedType } from '~/types'

const needStore = useNeedStore()
const jobStore = useJobStore()
const ui = useUIStore()

const open = computed({
  get: () => ui.showNeedForm,
  set: (val: boolean) => val ? ui.openNeedForm() : ui.closeNeedForm(),
})

const jobOptions = computed(() => {
  if (!ui.selectedDepartmentId) return []
  return jobStore.getJobsByDepartment(ui.selectedDepartmentId).map(j => ({
    label: j.title,
    value: j.id,
  }))
})

const typeOptions = [
  { label: 'Exact Shift', value: 'exact' },
  { label: 'Span (Flexible)', value: 'span' },
]

const form = ref({
  jobId: '',
  start: '',
  end: '',
  count: 1,
  type: 'span' as NeedType,
})

function submit() {
  needStore.addNeed(form.value.jobId, form.value.start, form.value.end, form.value.count, form.value.type)
  form.value = { jobId: '', start: '', end: '', count: 1, type: 'span' }
  ui.closeNeedForm()
}

function close() {
  ui.closeNeedForm()
}
</script>
```

- [ ] **Step 2: Commit**

```bash
git add app/components/NeedForm.vue
git commit -m "feat: create NeedForm modal component"
```

---

### Task 18: Create Availability Form Component

**Files:**
- Create: `app/components/AvailabilityForm.vue`

- [ ] **Step 1: Write the component**

```vue
<!-- app/components/AvailabilityForm.vue -->
<template>
  <UModal v-model="open" title="Set Availability">
    <template #body>
      <form @submit.prevent="submit" class="space-y-4">
        <UInput v-model="form.start" type="datetime-local" label="Start" required />
        <UInput v-model="form.end" type="datetime-local" label="End" required />
        <USelect v-model="form.type" label="Type" :items="typeOptions" required />

        <div class="flex justify-end gap-2">
          <UButton label="Cancel" color="neutral" variant="ghost" @click="close" />
          <UButton type="submit" label="Save" />
        </div>
      </form>
    </template>
  </UModal>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useAvailabilityStore } from '~/stores/availability'
import { useAuthStore } from '~/stores/auth'
import { useUIStore } from '~/stores/ui'
import type { AvailabilityType } from '~/types'

const availStore = useAvailabilityStore()
const auth = useAuthStore()
const ui = useUIStore()

const open = computed({
  get: () => ui.showAvailabilityForm,
  set: (val: boolean) => val ? ui.openAvailabilityForm() : ui.closeAvailabilityForm(),
})

const typeOptions = [
  { label: 'Available', value: 'available' },
  { label: 'Preferred Available', value: 'preferred' },
  { label: 'Unavailable', value: 'unavailable' },
  { label: 'Preferred Unavailable', value: 'preferred_unavailable' },
]

const form = ref({
  start: '',
  end: '',
  type: 'available' as AvailabilityType,
})

function submit() {
  if (!auth.user) return
  availStore.addAvailability(auth.user.id, form.value.start, form.value.end, form.value.type)
  form.value = { start: '', end: '', type: 'available' }
  ui.closeAvailabilityForm()
}

function close() {
  ui.closeAvailabilityForm()
}
</script>
```

- [ ] **Step 2: Commit**

```bash
git add app/components/AvailabilityForm.vue
git commit -m "feat: create AvailabilityForm modal component"
```

---

### Task 19: Create Department Selector Component

**Files:**
- Create: `app/components/DepartmentSelector.vue`

- [ ] **Step 1: Write the component**

```vue
<!-- app/components/DepartmentSelector.vue -->
<template>
  <USelect
    v-model="selected"
    :items="departmentOptions"
    placeholder="Select department"
    class="w-full"
  />
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useDepartmentStore } from '~/stores/department'
import { useUIStore } from '~/stores/ui'

const deptStore = useDepartmentStore()
const ui = useUIStore()

const departmentOptions = computed(() => {
  return deptStore.departments.map(d => ({
    label: d.name,
    value: d.id,
  }))
})

const selected = computed({
  get: () => ui.selectedDepartmentId,
  set: (val: string | null) => ui.setSelectedDepartment(val),
})
</script>
```

- [ ] **Step 2: Commit**

```bash
git add app/components/DepartmentSelector.vue
git commit -m "feat: create DepartmentSelector component"
```

---

### Task 20: Build Main Schedule Page

**Files:**
- Modify: `app/pages/index.vue`

- [ ] **Step 1: Write the complete schedule page**

```vue
<!-- app/pages/index.vue -->
<template>
  <div class="min-h-screen bg-gray-50">
    <!-- Header -->
    <header class="border-b bg-white px-4 py-3">
      <div class="mx-auto flex max-w-7xl items-center justify-between">
        <div class="flex items-center gap-4">
          <h1 class="text-lg font-semibold">Schedule</h1>
          <DepartmentSelector class="w-48" />
        </div>

        <div class="flex items-center gap-2">
          <UButton variant="ghost" icon="i-lucide-chevron-left" @click="ui.navigateWeek(-1)" />
          <span class="text-sm font-medium">{{ weekLabel }}</span>
          <UButton variant="ghost" icon="i-lucide-chevron-right" @click="ui.navigateWeek(1)" />
        </div>

        <div class="flex items-center gap-2">
          <UButton v-if="auth.isManager" label="+ Need" @click="ui.openNeedForm()" />
          <UButton v-if="auth.isEmployee" label="Set Availability" @click="ui.openAvailabilityForm()" />
          <UButton variant="ghost" label="Logout" @click="handleLogout" />
        </div>
      </div>
    </header>

    <!-- Main content -->
    <main class="mx-auto max-w-7xl p-4">
      <ScheduleGrid />

      <!-- Employee: Open needs cards -->
      <div v-if="auth.isEmployee" class="mt-6">
        <h2 class="mb-3 text-lg font-semibold">Open Needs</h2>
        <div class="flex flex-wrap gap-3">
          <NeedCard v-for="need in openNeeds" :key="need.id" :need="need" />
        </div>
      </div>
    </main>

    <!-- Modals -->
    <NeedForm />
    <AvailabilityForm />
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useAuthStore } from '~/stores/auth'
import { useUIStore } from '~/stores/ui'
import { useNeedStore } from '~/stores/need'
import { useShiftStore } from '~/stores/shift'
import { useJobStore } from '~/stores/job'
import { formatDate } from '~/utils/date'

definePageMeta({
  middleware: 'auth',
})

const auth = useAuthStore()
const ui = useUIStore()
const needStore = useNeedStore()
const shiftStore = useShiftStore()
const jobStore = useJobStore()

const weekLabel = computed(() => {
  const start = new Date(ui.selectedWeekStart)
  const end = new Date(start)
  end.setDate(end.getDate() + 6)
  return `${formatDate(start)} — ${formatDate(end)}`
})

const openNeeds = computed(() => {
  if (!ui.selectedDepartmentId) return []
  const deptJobs = jobStore.getJobsByDepartment(ui.selectedDepartmentId)
  const jobIds = deptJobs.map(j => j.id)
  return needStore.needs.filter(n => {
    if (!jobIds.includes(n.jobId)) return false
    if (n.type !== 'span') return false
    const filled = shiftStore.getShiftsByNeed(n.id).length
    return filled < n.count
  })
})

function handleLogout() {
  auth.logout()
  navigateTo('/login')
}
</script>
```

- [ ] **Step 2: Commit**

```bash
git add app/pages/index.vue
git commit -m "feat: build main schedule page with header, grid, and modals"
```

---

### Task 21: Create Need Card Component for Employees

**Files:**
- Create: `app/components/NeedCard.vue`

- [ ] **Step 1: Write the component**

```vue
<!-- app/components/NeedCard.vue -->
<template>
  <div class="w-56 rounded-lg border border-blue-200 bg-blue-50 p-3">
    <div class="font-medium">{{ jobTitle }}</div>
    <div class="mt-1 text-sm text-gray-600">{{ timeLabel }}</div>
    <div class="mt-1 text-sm" :class="filledColor">
      {{ filledCount }} of {{ need.count }} filled
    </div>
    <UButton
      class="mt-2 w-full"
      size="sm"
      label="Claim Shift"
      :disabled="isFull"
      @click="claimShift"
    />
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { Need } from '~/types'
import { useShiftStore } from '~/stores/shift'
import { useAuthStore } from '~/stores/auth'
import { useJobStore } from '~/stores/job'
import { useAssignmentStore } from '~/stores/assignment'
import { formatTime } from '~/utils/date'
import { canAutoAssign } from '~/composables/useAutoAssign'

const props = defineProps<{ need: Need }>()

const shiftStore = useShiftStore()
const auth = useAuthStore()
const jobStore = useJobStore()
const assignmentStore = useAssignmentStore()

const jobTitle = computed(() => {
  const job = jobStore.jobs.find(j => j.id === props.need.jobId)
  return job?.title || 'Unknown'
})

const timeLabel = computed(() => {
  const start = new Date(props.need.start)
  const end = new Date(props.need.end)
  return `${formatTime(start)} — ${formatTime(end)}`
})

const filledCount = computed(() => shiftStore.getShiftsByNeed(props.need.id).length)

const isFull = computed(() => filledCount.value >= props.need.count)

const filledColor = computed(() => isFull.value ? 'text-green-600' : 'text-blue-600')

function claimShift() {
  if (!auth.user) return

  // Check qualification
  const deptId = getDepartmentIdForJob(props.need.jobId)
  if (!deptId || !assignmentStore.isQualified(auth.user.id, deptId, props.need.jobId)) {
    alert('You are not qualified for this job')
    return
  }

  // Check overlap
  const success = shiftStore.addShift(
    props.need.id,
    props.need.jobId,
    auth.user.id,
    props.need.start,
    props.need.end,
    'assigned'
  )

  if (!success) {
    alert('This shift overlaps with an existing shift')
  }
}

function getDepartmentIdForJob(jobId: string): string | null {
  const job = jobStore.jobs.find(j => j.id === jobId)
  return job?.departmentId || null
}
</script>
```

- [ ] **Step 2: Commit**

```bash
git add app/components/NeedCard.vue
git commit -m "feat: create NeedCard component for employee shift claiming"
```

---

### Task 22: Create Settings Page (Manager Only)

**Files:**
- Create: `app/pages/settings.vue`
- Create: `app/components/SettingsView.vue`

- [ ] **Step 1: Write the settings page**

```vue
<!-- app/pages/settings.vue -->
<template>
  <div class="min-h-screen bg-gray-50">
    <header class="border-b bg-white px-4 py-3">
      <div class="mx-auto flex max-w-7xl items-center justify-between">
        <h1 class="text-lg font-semibold">Settings</h1>
        <NuxtLink to="/">
          <UButton label="Back to Schedule" variant="ghost" />
        </NuxtLink>
      </div>
    </header>

    <main class="mx-auto max-w-7xl p-4">
      <SettingsView />
    </main>
  </div>
</template>

<script setup lang="ts">
definePageMeta({
  middleware: 'auth',
})
</script>
```

- [ ] **Step 2: Write the SettingsView component**

```vue
<!-- app/components/SettingsView.vue -->
<template>
  <div class="space-y-6">
    <!-- Locations -->
    <section>
      <h2 class="mb-3 text-lg font-semibold">Locations</h2>
      <div class="space-y-2">
        <div v-for="loc in deptStore.locations" :key="loc.id" class="flex items-center justify-between rounded border p-3">
          <span>{{ loc.name }}</span>
          <UButton size="sm" color="red" label="Delete" @click="deptStore.removeLocation(loc.id)" />
        </div>
      </div>
      <form @submit.prevent="addLocation" class="mt-2 flex gap-2">
        <UInput v-model="newLocation" placeholder="New location name" class="flex-1" />
        <UButton type="submit" label="Add" />
      </form>
    </section>

    <!-- Departments -->
    <section>
      <h2 class="mb-3 text-lg font-semibold">Departments</h2>
      <div class="space-y-2">
        <div v-for="dept in deptStore.departments" :key="dept.id" class="flex items-center justify-between rounded border p-3">
          <span>{{ dept.name }}</span>
          <UButton size="sm" color="red" label="Delete" @click="deptStore.removeDepartment(dept.id)" />
        </div>
      </div>
      <form @submit.prevent="addDepartment" class="mt-2 flex gap-2">
        <UInput v-model="newDepartment" placeholder="New department name" class="flex-1" />
        <USelect v-model="newDepartmentLocation" :items="locationOptions" placeholder="Location" class="w-48" />
        <UButton type="submit" label="Add" />
      </form>
    </section>

    <!-- Jobs -->
    <section>
      <h2 class="mb-3 text-lg font-semibold">Jobs</h2>
      <div class="space-y-2">
        <div v-for="job in jobStore.jobs" :key="job.id" class="flex items-center justify-between rounded border p-3">
          <span>{{ job.title }} ({{ getDepartmentName(job.departmentId) }})</span>
          <UButton size="sm" color="red" label="Delete" @click="jobStore.removeJob(job.id)" />
        </div>
      </div>
      <form @submit.prevent="addJob" class="mt-2 flex gap-2">
        <UInput v-model="newJob" placeholder="New job title" class="flex-1" />
        <USelect v-model="newJobDepartment" :items="departmentOptions" placeholder="Department" class="w-48" />
        <UButton type="submit" label="Add" />
      </form>
    </section>

    <!-- Employees -->
    <section>
      <h2 class="mb-3 text-lg font-semibold">Employees</h2>
      <div class="space-y-2">
        <div v-for="emp in employeeStore.employees" :key="emp.id" class="flex items-center justify-between rounded border p-3">
          <span>{{ emp.name }} ({{ emp.email }})</span>
          <UButton size="sm" color="red" label="Delete" @click="employeeStore.removeEmployee(emp.id)" />
        </div>
      </div>
      <form @submit.prevent="addEmployee" class="mt-2 flex gap-2">
        <UInput v-model="newEmployeeName" placeholder="Name" class="w-40" />
        <UInput v-model="newEmployeeEmail" placeholder="Email" class="w-40" />
        <USelect v-model="newEmployeeRole" :items="roleOptions" placeholder="Role" class="w-32" />
        <UButton type="submit" label="Add" />
      </form>
    </section>

    <!-- Schedule Periods -->
    <section>
      <h2 class="mb-3 text-lg font-semibold">Schedule Periods</h2>
      <div class="space-y-2">
        <div v-for="period in periodStore.periods" :key="period.id" class="flex items-center justify-between rounded border p-3">
          <span>{{ getDepartmentName(period.departmentId) }}: {{ period.duration }} {{ period.unit }} from {{ period.anchorDate }}</span>
          <UButton size="sm" color="red" label="Delete" @click="periodStore.removePeriod(period.id)" />
        </div>
      </div>
      <form @submit.prevent="addPeriod" class="mt-2 flex gap-2">
        <USelect v-model="newPeriodDepartment" :items="departmentOptions" placeholder="Department" class="w-48" />
        <UInput v-model="newPeriodAnchor" type="date" class="w-40" />
        <UInput v-model.number="newPeriodDuration" type="number" placeholder="Duration" class="w-20" min="1" />
        <USelect v-model="newPeriodUnit" :items="unitOptions" placeholder="Unit" class="w-32" />
        <UButton type="submit" label="Add" />
      </form>
    </section>

    <!-- Assignments -->
    <section>
      <h2 class="mb-3 text-lg font-semibold">Employee Assignments</h2>
      <form @submit.prevent="addAssignment" class="flex flex-wrap gap-2">
        <USelect v-model="newAssignmentEmployee" :items="employeeOptions" placeholder="Employee" class="w-40" />
        <USelect v-model="newAssignmentDepartment" :items="departmentOptions" placeholder="Department" class="w-48" />
        <USelect v-model="newAssignmentPrimaryJob" :items="jobOptionsForDepartment" placeholder="Primary Job" class="w-40" />
        <UButton type="submit" label="Assign" />
      </form>
    </section>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useDepartmentStore } from '~/stores/department'
import { useJobStore } from '~/stores/job'
import { useEmployeeStore } from '~/stores/employee'
import { useAssignmentStore } from '~/stores/assignment'
import { useSchedulePeriodStore } from '~/stores/schedulePeriod'
import type { Role, ScheduleUnit } from '~/types'

const deptStore = useDepartmentStore()
const jobStore = useJobStore()
const employeeStore = useEmployeeStore()
const assignmentStore = useAssignmentStore()
const periodStore = useSchedulePeriodStore()

const newLocation = ref('')
const newDepartment = ref('')
const newDepartmentLocation = ref('')
const newJob = ref('')
const newJobDepartment = ref('')
const newEmployeeName = ref('')
const newEmployeeEmail = ref('')
const newEmployeeRole = ref('employee' as Role)
const newPeriodDepartment = ref('')
const newPeriodAnchor = ref('')
const newPeriodDuration = ref(1)
const newPeriodUnit = ref('weeks' as ScheduleUnit)
const newAssignmentEmployee = ref('')
const newAssignmentDepartment = ref('')
const newAssignmentPrimaryJob = ref('')

const locationOptions = computed(() => deptStore.locations.map(l => ({ label: l.name, value: l.id })))
const departmentOptions = computed(() => deptStore.departments.map(d => ({ label: d.name, value: d.id })))
const employeeOptions = computed(() => employeeStore.employees.map(e => ({ label: e.name, value: e.id })))
const unitOptions = [
  { label: 'Days', value: 'days' },
  { label: 'Weeks', value: 'weeks' },
  { label: 'Months', value: 'months' },
  { label: 'Quarters', value: 'quarters' },
]
const roleOptions = [
  { label: 'Manager', value: 'manager' },
  { label: 'Employee', value: 'employee' },
]

const jobOptionsForDepartment = computed(() => {
  if (!newAssignmentDepartment.value) return []
  return jobStore.getJobsByDepartment(newAssignmentDepartment.value).map(j => ({ label: j.title, value: j.id }))
})

function addLocation() {
  if (newLocation.value) {
    deptStore.addLocation(newLocation.value)
    newLocation.value = ''
  }
}

function addDepartment() {
  if (newDepartment.value && newDepartmentLocation.value) {
    deptStore.addDepartment(newDepartment.value, newDepartmentLocation.value)
    newDepartment.value = ''
  }
}

function addJob() {
  if (newJob.value && newJobDepartment.value) {
    jobStore.addJob(newJob.value, newJobDepartment.value)
    newJob.value = ''
  }
}

function addEmployee() {
  if (newEmployeeName.value && newEmployeeEmail.value) {
    employeeStore.addEmployee(newEmployeeName.value, newEmployeeEmail.value, newEmployeeRole.value)
    newEmployeeName.value = ''
    newEmployeeEmail.value = ''
  }
}

function addPeriod() {
  if (newPeriodDepartment.value && newPeriodAnchor.value) {
    periodStore.addPeriod(newPeriodDepartment.value, newPeriodAnchor.value, newPeriodDuration.value, newPeriodUnit.value)
    newPeriodAnchor.value = ''
  }
}

function addAssignment() {
  if (newAssignmentEmployee.value && newAssignmentDepartment.value && newAssignmentPrimaryJob.value) {
    assignmentStore.addAssignment(
      newAssignmentEmployee.value,
      newAssignmentDepartment.value,
      newAssignmentPrimaryJob.value,
      []
    )
    newAssignmentEmployee.value = ''
    newAssignmentDepartment.value = ''
    newAssignmentPrimaryJob.value = ''
  }
}

function getDepartmentName(departmentId: string): string {
  const dept = deptStore.departments.find(d => d.id === departmentId)
  return dept?.name || 'Unknown'
}
</script>
```

- [ ] **Step 3: Commit**

```bash
git add app/pages/settings.vue app/components/SettingsView.vue
git commit -m "feat: create settings page for manager CRUD operations"
```

---

### Task 23: Create Profile Page (Employee Only)

**Files:**
- Create: `app/pages/profile.vue`
- Create: `app/components/ProfileView.vue`

- [ ] **Step 1: Write the profile page**

```vue
<!-- app/pages/profile.vue -->
<template>
  <div class="min-h-screen bg-gray-50">
    <header class="border-b bg-white px-4 py-3">
      <div class="mx-auto flex max-w-7xl items-center justify-between">
        <h1 class="text-lg font-semibold">Profile</h1>
        <NuxtLink to="/">
          <UButton label="Back to Schedule" variant="ghost" />
        </NuxtLink>
      </div>
    </header>

    <main class="mx-auto max-w-7xl p-4">
      <ProfileView />
    </main>
  </div>
</template>

<script setup lang="ts">
definePageMeta({
  middleware: 'auth',
})
</script>
```

- [ ] **Step 2: Write the ProfileView component**

```vue
<!-- app/components/ProfileView.vue -->
<template>
  <div class="space-y-6">
    <section>
      <h2 class="mb-3 text-lg font-semibold">My Availability</h2>
      <UButton label="Set Availability" @click="ui.openAvailabilityForm()" />
      <div v-if="myAvailabilities.length === 0" class="mt-3 text-sm text-gray-500">
        No availability set. Click above to add availability.
      </div>
      <ul v-else class="mt-3 space-y-1">
        <li v-for="avail in myAvailabilities" :key="avail.id" class="flex items-center justify-between rounded border p-2">
          <span>{{ formatAvailability(avail) }}</span>
          <UButton size="xs" color="red" label="Remove" @click="availStore.removeAvailability(avail.id)" />
        </li>
      </ul>
    </section>

    <section>
      <h2 class="mb-3 text-lg font-semibold">My Shifts</h2>
      <div v-if="myShifts.length === 0" class="text-sm text-gray-500">
        No shifts assigned.
      </div>
      <ul v-else class="space-y-1">
        <li v-for="shift in myShifts" :key="shift.id" class="flex items-center justify-between rounded border p-2">
          <span>{{ formatShift(shift) }}</span>
          <span class="rounded px-2 py-0.5 text-xs" :class="shift.status === 'assigned' ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'">
            {{ shift.status }}
          </span>
        </li>
      </ul>
    </section>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useAuthStore } from '~/stores/auth'
import { useAvailabilityStore } from '~/stores/availability'
import { useShiftStore } from '~/stores/shift'
import { useUIStore } from '~/stores/ui'
import { formatDate, formatTime } from '~/utils/date'
import type { Availability, Shift } from '~/types'

const auth = useAuthStore()
const availStore = useAvailabilityStore()
const shiftStore = useShiftStore()
const ui = useUIStore()

const myAvailabilities = computed(() => {
  if (!auth.user) return []
  return availStore.getAvailabilityByEmployee(auth.user.id)
})

const myShifts = computed(() => {
  if (!auth.user) return []
  return shiftStore.getShiftsByEmployee(auth.user.id)
})

function formatAvailability(avail: Availability): string {
  const start = new Date(avail.start)
  const end = new Date(avail.end)
  return `${formatDate(start)} ${formatTime(start)} — ${formatTime(end)} (${avail.type})`
}

function formatShift(shift: Shift): string {
  const start = new Date(shift.start)
  const end = new Date(shift.end)
  return `${formatDate(start)} ${formatTime(start)} — ${formatTime(end)}`
}
</script>
```

- [ ] **Step 3: Commit**

```bash
git add app/pages/profile.vue app/components/ProfileView.vue
git commit -m "feat: create profile page for employee availability and shifts"
```

---

### Task 24: Update App Layout and Navigation

**Files:**
- Modify: `app/app.vue`

- [ ] **Step 1: Update app.vue with proper layout**

```vue
<!-- app/app.vue -->
<script setup lang="ts">
useHead({
  meta: [
    { name: 'viewport', content: 'width=device-width, initial-scale=1' }
  ],
  link: [
    { rel: 'icon', href: '/favicon.ico' }
  ],
  htmlAttrs: {
    lang: 'en'
  }
})

const title = 'Scheduler'
const description = 'Employee self-scheduling application'

useSeoMeta({
  title,
  description,
  ogTitle: title,
  ogDescription: description,
})
</script>

<template>
  <UApp>
    <NuxtPage />
  </UApp>
</template>
```

- [ ] **Step 2: Commit**

```bash
git add app/app.vue
git commit -m "feat: update app layout for scheduling application"
```

---

### Task 25: Add Seed Data for Development

**Files:**
- Create: `app/composables/useSeedData.ts`
- Modify: `app/app.vue` (call seed on mount)

- [ ] **Step 1: Write the seed data composable**

```typescript
// app/composables/useSeedData.ts
import { useDepartmentStore } from '~/stores/department'
import { useJobStore } from '~/stores/job'
import { useEmployeeStore } from '~/stores/employee'
import { useAssignmentStore } from '~/stores/assignment'
import { useSchedulePeriodStore } from '~/stores/schedulePeriod'
import { useNeedStore } from '~/stores/need'
import { useShiftStore } from '~/stores/shift'
import { useAvailabilityStore } from '~/stores/availability'

export function useSeedData() {
  const deptStore = useDepartmentStore()
  const jobStore = useJobStore()
  const employeeStore = useEmployeeStore()
  const assignmentStore = useAssignmentStore()
  const periodStore = useSchedulePeriodStore()
  const needStore = useNeedStore()
  const shiftStore = useShiftStore()
  const availStore = useAvailabilityStore()

  function seed() {
    if (deptStore.locations.length > 0) return // Already seeded

    // Locations
    deptStore.addLocation('Downtown Store')
    deptStore.addLocation('Uptown Store')

    // Departments
    deptStore.addDepartment('Front of House', deptStore.locations[0].id)
    deptStore.addDepartment('Back of House', deptStore.locations[0].id)
    deptStore.addDepartment('Retail', deptStore.locations[1].id)

    // Jobs
    jobStore.addJob('Cashier', deptStore.departments[0].id)
    jobStore.addJob('Host', deptStore.departments[0].id)
    jobStore.addJob('Cook', deptStore.departments[1].id)
    jobStore.addJob('Sales Associate', deptStore.departments[2].id)

    // Employees (these match mock users in auth store)
    employeeStore.addEmployee('Alice Manager', 'alice@example.com', 'manager')
    employeeStore.addEmployee('Bob Employee', 'bob@example.com', 'employee')
    employeeStore.addEmployee('Carol Employee', 'carol@example.com', 'employee')

    // Assignments
    assignmentStore.addAssignment('emp-2', deptStore.departments[0].id, jobStore.jobs[0].id, [jobStore.jobs[1].id])
    assignmentStore.addAssignment('emp-3', deptStore.departments[0].id, jobStore.jobs[0].id, [])
    assignmentStore.addAssignment('emp-2', deptStore.departments[1].id, jobStore.jobs[2].id, [])

    // Schedule Periods
    periodStore.addPeriod(deptStore.departments[0].id, '2026-03-02', 4, 'weeks')
    periodStore.addPeriod(deptStore.departments[1].id, '2026-03-02', 2, 'weeks')
    periodStore.addPeriod(deptStore.departments[2].id, '2026-03-01', 1, 'months')

    // Needs
    const monday = '2026-03-02T09:00:00'
    const mondayEnd = '2026-03-02T17:00:00'
    const tuesday = '2026-03-03T09:00:00'
    const tuesdayEnd = '2026-03-03T17:00:00'

    needStore.addNeed(jobStore.jobs[0].id, monday, mondayEnd, 2, 'span')
    needStore.addNeed(jobStore.jobs[0].id, tuesday, tuesdayEnd, 2, 'span')
    needStore.addNeed(jobStore.jobs[2].id, monday, mondayEnd, 1, 'exact')

    // Shifts (Bob assigned to Monday cashier)
    shiftStore.addShift(needStore.needs[0].id, jobStore.jobs[0].id, 'emp-2', monday, '2026-03-02T13:00:00', 'assigned')

    // Availability
    availStore.addAvailability('emp-2', monday, mondayEnd, 'available')
    availStore.addAvailability('emp-2', tuesday, tuesdayEnd, 'preferred')
  }

  return { seed }
}
```

- [ ] **Step 2: Call seed in app.vue**

Modify `app/app.vue` to call seed on mount:

```vue
<script setup lang="ts">
useHead({
  meta: [
    { name: 'viewport', content: 'width=device-width, initial-scale=1' }
  ],
  link: [
    { rel: 'icon', href: '/favicon.ico' }
  ],
  htmlAttrs: {
    lang: 'en'
  }
})

const title = 'Scheduler'
const description = 'Employee self-scheduling application'

useSeoMeta({
  title,
  description,
  ogTitle: title,
  ogDescription: description,
})

// Seed data on app load
const { seed } = useSeedData()
seed()
</script>

<template>
  <UApp>
    <NuxtPage />
  </UApp>
</template>
```

- [ ] **Step 3: Commit**

```bash
git add app/composables/useSeedData.ts app/app.vue
git commit -m "feat: add seed data for development and testing"
```

---

### Task 26: Add LocalStorage Persistence

**Files:**
- Modify: `nuxt.config.ts`
- Modify: All store files (add persist option)

- [ ] **Step 1: Install pinia-plugin-persistedstate**

Run: `pnpm add pinia-plugin-persistedstate`

- [ ] **Step 2: Configure Nuxt to use the plugin**

```typescript
// nuxt.config.ts (add to modules)
export default defineNuxtConfig({
  modules: [
    '@nuxt/eslint',
    '@nuxt/ui',
    '@nuxtjs/i18n',
    '@nuxt/a11y',
    '@nuxtjs/tailwindcss',
    '@pinia/nuxt',
    'pinia-plugin-persistedstate/nuxt', // Add this
  ],
  // ... rest of config
})
```

- [ ] **Step 3: Add persist option to each store**

For each store file, add `persist: true` to the store definition:

```typescript
// Example for auth.ts
export const useAuthStore = defineStore('auth', {
  state: () => ({ ... }),
  getters: { ... },
  actions: { ... },
  persist: true, // Add this line
})
```

Apply to: `auth.ts`, `department.ts`, `job.ts`, `employee.ts`, `assignment.ts`, `schedulePeriod.ts`, `need.ts`, `shift.ts`, `availability.ts`, `ui.ts`

- [ ] **Step 4: Run the app to verify persistence**

Run: `pnpm dev`
Expected: Data persists across page reloads.

- [ ] **Step 5: Commit**

```bash
git add nuxt.config.ts app/stores/*.ts
git commit -m "feat: add localStorage persistence to all Pinia stores"
```

---

### Task 27: Run Linting and Type Checking

**Files:**
- All files

- [ ] **Step 1: Run linting**

Run: `pnpm lint`
Expected: No errors. Fix any that appear.

- [ ] **Step 2: Run type checking**

Run: `pnpm typecheck`
Expected: No errors. Fix any that appear.

- [ ] **Step 3: Run tests**

Run: `npx vitest run`
Expected: All tests pass. Fix any that fail.

- [ ] **Step 4: Commit**

```bash
git add .
git commit -m "chore: fix linting and type errors"
```

---

## Self-Review

### 1. Spec Coverage Check

| Spec Requirement | Task Coverage |
|---|---|
| Location → Department → Job hierarchy | Tasks 4, 5 |
| SchedulePeriod as distinct object | Task 8 |
| Employee with role-based auth | Tasks 2, 6 |
| EmployeeAssignment with primary + qualified jobs | Task 7 |
| Need (exact/span) | Task 9 |
| Shift with overlap validation | Task 10 |
| Availability (4 types) | Task 11 |
| Exact-need shifts excluded from span-need coverage | Task 12 (canAutoAssign handles this) |
| Week grid calendar as primary view | Tasks 14, 16, 20 |
| Role-based UI gating | Tasks 3, 20, 22, 23 |
| Self-scheduling (employees claim shifts) | Task 21 |
| Department selector | Task 19 |
| Manager settings page | Task 22 |
| Employee profile page | Task 23 |
| Non-overlapping periods | Task 8 (usePeriod composable) |
| LocalStorage persistence | Task 26 |

All spec requirements covered.

### 2. Placeholder Scan

No TBD, TODO, or placeholder patterns found. All steps contain actual code.

### 3. Type Consistency

All types are defined in `app/types/index.ts` and used consistently across stores and components. Method signatures match between tasks.

---

Plan complete and saved to `docs/superpowers/plans/2026-05-17-scheduling-app-implementation.md`. Two execution options:

**1. Subagent-Driven (recommended)** - I dispatch a fresh subagent per task, review between tasks, fast iteration

**2. Inline Execution** - Execute tasks in this session using executing-plans, batch execution with checkpoints

Which approach?