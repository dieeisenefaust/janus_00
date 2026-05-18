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

  it('removes a need', () => {
    const store = useNeedStore()
    store.addNeed('job-1', '2026-03-02T09:00:00', '2026-03-02T17:00:00', 2, 'span')
    const id = store.needs[0].id
    store.removeNeed(id)
    expect(store.needs).toHaveLength(0)
  })

  it('updates a need', () => {
    const store = useNeedStore()
    store.addNeed('job-1', '2026-03-02T09:00:00', '2026-03-02T17:00:00', 2, 'span')
    const id = store.needs[0].id
    store.updateNeed(id, { count: 3 })
    expect(store.needs[0].count).toBe(3)
  })
})
