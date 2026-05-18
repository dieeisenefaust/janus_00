// app/stores/employee.ts
import { defineStore } from 'pinia'
import type { Employee, Role } from '~/types'

export const useEmployeeStore = defineStore('employee', {
  state: () => ({
    employees: [] as Employee[],
  }),
  actions: {
    addEmployee(name: string, email: string, role: Role) {
      this.employees.push({ id: crypto.randomUUID(), name, email, role })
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
  persist: true,
})
