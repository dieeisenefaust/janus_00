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

  it('gets availability by date range', () => {
    const store = useAvailabilityStore()
    store.addAvailability('emp-1', '2026-03-02T09:00:00', '2026-03-02T17:00:00', 'available')
    store.addAvailability('emp-1', '2026-03-09T09:00:00', '2026-03-09T17:00:00', 'available')
    const start = new Date('2026-03-01')
    const end = new Date('2026-03-03')
    const availInRange = store.getAvailabilityByDateRange(start, end)
    expect(availInRange).toHaveLength(1)
  })

  it('removes availability', () => {
    const store = useAvailabilityStore()
    store.addAvailability('emp-1', '2026-03-02T09:00:00', '2026-03-02T17:00:00', 'available')
    const id = store.availabilities[0].id
    store.removeAvailability(id)
    expect(store.availabilities).toHaveLength(0)
  })

  it('updates availability', () => {
    const store = useAvailabilityStore()
    store.addAvailability('emp-1', '2026-03-02T09:00:00', '2026-03-02T17:00:00', 'available')
    const id = store.availabilities[0].id
    store.updateAvailability(id, '2026-03-02T10:00:00', '2026-03-02T16:00:00', 'unavailable')
    expect(store.availabilities[0].start).toBe('2026-03-02T10:00:00')
    expect(store.availabilities[0].type).toBe('unavailable')
  })
})
