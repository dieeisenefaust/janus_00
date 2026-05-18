import { defineStore } from 'pinia'
import type { SchedulePeriod } from '~/types'

export const useSchedulePeriodStore = defineStore('schedulePeriod', {
  state: () => ({
    periods: [] as SchedulePeriod[],
  }),
  actions: {
    addPeriod(departmentId: string, anchorDate: string, duration: number, unit: SchedulePeriod['unit']) {
      this.periods.push({
        id: crypto.randomUUID(),
        departmentId,
        anchorDate,
        duration,
        unit,
      })
    },
    removePeriod(id: string) {
      this.periods = this.periods.filter(p => p.id !== id)
    },
    updatePeriod(id: string, anchorDate: string, duration: number, unit: SchedulePeriod['unit']) {
      const period = this.periods.find(p => p.id === id)
      if (period) {
        period.anchorDate = anchorDate
        period.duration = duration
        period.unit = unit
      }
    },
    getPeriodForDepartment(departmentId: string) {
      return this.periods.find(p => p.departmentId === departmentId)
    },
  },
  persist: true,
})
