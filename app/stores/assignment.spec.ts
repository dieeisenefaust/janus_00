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

  it('returns false for isQualified when no assignment exists', () => {
    const store = useAssignmentStore()
    expect(store.isQualified('emp-99', 'dept-1', 'job-1')).toBe(false)
  })

  it('removes an assignment', () => {
    const store = useAssignmentStore()
    store.addAssignment('emp-1', 'dept-1', 'job-1', [])
    const id = store.assignments[0].id
    store.removeAssignment(id)
    expect(store.assignments).toHaveLength(0)
  })
})
