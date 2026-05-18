import { defineStore } from 'pinia'
import type { Availability, AvailabilityType } from '~/types'

export const useAvailabilityStore = defineStore('availability', {
  state: () => ({
    availabilities: [] as Availability[],
  }),
  actions: {
    addAvailability(employeeId: string, start: string, end: string, type: AvailabilityType) {
      this.availabilities.push({
        id: crypto.randomUUID(),
        employeeId,
        start,
        end,
        type,
      })
    },
    removeAvailability(id: string) {
      this.availabilities = this.availabilities.filter(a => a.id !== id)
    },
    updateAvailability(id: string, start: string, end: string, type: AvailabilityType) {
      const avail = this.availabilities.find(a => a.id === id)
      if (avail) {
        avail.start = start
        avail.end = end
        avail.type = type
      }
    },
    getAvailabilityByEmployee(employeeId: string) {
      return this.availabilities.filter(a => a.employeeId === employeeId)
    },
    getAvailabilityByDateRange(start: Date, end: Date) {
      return this.availabilities.filter(a => {
        const availStart = new Date(a.start)
        return availStart >= start && availStart <= end
      })
    },
  },
  persist: true,
})
