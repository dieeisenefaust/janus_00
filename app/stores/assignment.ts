// app/stores/assignment.ts
import { defineStore } from 'pinia'
import type { EmployeeAssignment } from '~/types'

export const useAssignmentStore = defineStore('assignment', {
  state: () => ({
    assignments: [] as EmployeeAssignment[],
  }),
  actions: {
    addAssignment(employeeId: string, departmentId: string, primaryJobId: string, qualifiedJobIds: string[]) {
      this.assignments.push({
        id: crypto.randomUUID(),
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
  persist: true,
})
