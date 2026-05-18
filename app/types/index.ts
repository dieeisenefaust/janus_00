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
