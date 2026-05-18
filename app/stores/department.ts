// app/stores/department.ts
import { defineStore } from 'pinia'
import type { Location, Department } from '~/types'

export const useDepartmentStore = defineStore('department', {
  state: () => ({
    locations: [] as Location[],
    departments: [] as Department[],
  }),
  actions: {
    addLocation(name: string) {
      this.locations.push({ id: crypto.randomUUID(), name })
    },
    addDepartment(name: string, locationId: string) {
      this.departments.push({ id: crypto.randomUUID(), name, locationId })
    },
    removeLocation(id: string) {
      this.locations = this.locations.filter(l => l.id !== id)
      this.departments = this.departments.filter(d => d.locationId !== id)
    },
    removeDepartment(id: string) {
      this.departments = this.departments.filter(d => d.id !== id)
    },
    getDepartmentsByLocation(locationId: string) {
      return this.departments.filter(d => d.locationId === locationId)
    },
  },
  persist: true,
})
