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

  it('updates an employee', () => {
    const store = useEmployeeStore()
    store.addEmployee('John Doe', 'john@example.com', 'employee')
    const id = store.employees[0].id
    store.updateEmployee(id, 'Jane Doe', 'jane@example.com', 'manager')
    expect(store.employees[0].name).toBe('Jane Doe')
    expect(store.employees[0].email).toBe('jane@example.com')
    expect(store.employees[0].role).toBe('manager')
  })
})
