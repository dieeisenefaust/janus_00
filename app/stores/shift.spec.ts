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
    const result = store.addShift(null, 'job-1', 'emp-1', '2026-03-02T09:00:00', '2026-03-02T17:00:00', 'assigned')
    expect(result).toBe(true)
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

  it('gets shifts by need', () => {
    const store = useShiftStore()
    store.addShift('need-1', 'job-1', 'emp-1', '2026-03-02T09:00:00', '2026-03-02T17:00:00', 'assigned')
    store.addShift('need-2', 'job-1', 'emp-2', '2026-03-02T09:00:00', '2026-03-02T17:00:00', 'assigned')
    const need1Shifts = store.getShiftsByNeed('need-1')
    expect(need1Shifts).toHaveLength(1)
  })

  it('removes a shift', () => {
    const store = useShiftStore()
    store.addShift(null, 'job-1', 'emp-1', '2026-03-02T09:00:00', '2026-03-02T17:00:00', 'assigned')
    const id = store.shifts[0].id
    store.removeShift(id)
    expect(store.shifts).toHaveLength(0)
  })

  it('updates a shift', () => {
    const store = useShiftStore()
    store.addShift(null, 'job-1', 'emp-1', '2026-03-02T09:00:00', '2026-03-02T17:00:00', 'pending')
    const id = store.shifts[0].id
    store.updateShift(id, { status: 'assigned' })
    expect(store.shifts[0].status).toBe('assigned')
  })

  it('gets shifts by date range', () => {
    const store = useShiftStore()
    store.addShift(null, 'job-1', 'emp-1', '2026-03-02T09:00:00', '2026-03-02T17:00:00', 'assigned')
    store.addShift(null, 'job-1', 'emp-1', '2026-03-09T09:00:00', '2026-03-09T17:00:00', 'assigned')
    const start = new Date('2026-03-01')
    const end = new Date('2026-03-03')
    const shiftsInRange = store.getShiftsByDateRange(start, end)
    expect(shiftsInRange).toHaveLength(1)
  })

  it('allows overlapping pending shifts', () => {
    const store = useShiftStore()
    store.addShift(null, 'job-1', 'emp-1', '2026-03-02T09:00:00', '2026-03-02T13:00:00', 'pending')
    const result = store.addShift(null, 'job-1', 'emp-1', '2026-03-02T11:00:00', '2026-03-02T15:00:00', 'pending')
    expect(result).toBe(true)
    expect(store.shifts).toHaveLength(2)
  })
})
