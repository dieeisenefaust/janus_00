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

  it('updates a job title', () => {
    const store = useJobStore()
    store.addJob('Cashier', 'dept-1')
    const jobId = store.jobs[0].id
    store.updateJob(jobId, 'Senior Cashier')
    expect(store.jobs[0].title).toBe('Senior Cashier')
  })
})
