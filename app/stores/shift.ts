import { defineStore } from 'pinia'
import type { Shift, ShiftStatus } from '~/types'
import { hasOverlap } from '~/composables/useOverlap'

export const useShiftStore = defineStore('shift', {
  state: () => ({
    shifts: [] as Shift[],
  }),
  actions: {
    addShift(needId: string | null, jobId: string, employeeId: string, start: string, end: string, status: ShiftStatus): boolean {
      const employeeShifts = this.shifts.filter(s => s.employeeId === employeeId && s.status === 'assigned')
      if (hasOverlap(employeeShifts, { start, end })) {
        return false
      }

      this.shifts.push({
        id: crypto.randomUUID(),
        needId,
        jobId,
        employeeId,
        start,
        end,
        status,
      })
      return true
    },
    removeShift(id: string) {
      this.shifts = this.shifts.filter(s => s.id !== id)
    },
    updateShift(id: string, updates: Partial<Shift>) {
      const shift = this.shifts.find(s => s.id === id)
      if (shift) Object.assign(shift, updates)
    },
    getShiftsByEmployee(employeeId: string) {
      return this.shifts.filter(s => s.employeeId === employeeId)
    },
    getShiftsByNeed(needId: string) {
      return this.shifts.filter(s => s.needId === needId && s.status === 'assigned')
    },
    getShiftsByDateRange(start: Date, end: Date) {
      return this.shifts.filter(s => {
        const shiftStart = new Date(s.start)
        return shiftStart >= start && shiftStart <= end
      })
    },
  },
  persist: true,
})
