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

  it('removes a period', () => {
    const store = useSchedulePeriodStore()
    store.addPeriod('dept-1', '2026-01-05', 2, 'weeks')
    const id = store.periods[0].id
    store.removePeriod(id)
    expect(store.periods).toHaveLength(0)
  })

  it('updates a period', () => {
    const store = useSchedulePeriodStore()
    store.addPeriod('dept-1', '2026-01-05', 2, 'weeks')
    const id = store.periods[0].id
    store.updatePeriod(id, '2026-02-01', 4, 'weeks')
    expect(store.periods[0].anchorDate).toBe('2026-02-01')
    expect(store.periods[0].duration).toBe(4)
  })
})
