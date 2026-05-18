import { defineStore } from 'pinia'

export const useUIStore = defineStore('ui', {
  state: () => ({
    selectedDepartmentId: null as string | null,
    selectedWeekStart: new Date().toISOString().split('T')[0],
    showNeedForm: false,
    showShiftForm: false,
    showAvailabilityForm: false,
    editingNeedId: null as string | null,
    editingShiftId: null as string | null,
  }),
  actions: {
    setSelectedDepartment(id: string | null) {
      this.selectedDepartmentId = id
    },
    setSelectedWeekStart(date: string) {
      this.selectedWeekStart = date
    },
    navigateWeek(direction: -1 | 1) {
      const current = new Date(this.selectedWeekStart as string)
      current.setDate(current.getDate() + direction * 7)
      this.selectedWeekStart = current.toISOString().split('T')[0]
    },
    openNeedForm(needId?: string) {
      this.showNeedForm = true
      this.editingNeedId = needId || null
    },
    closeNeedForm() {
      this.showNeedForm = false
      this.editingNeedId = null
    },
    openShiftForm(shiftId?: string) {
      this.showShiftForm = true
      this.editingShiftId = shiftId || null
    },
    closeShiftForm() {
      this.showShiftForm = false
      this.editingShiftId = null
    },
    openAvailabilityForm() {
      this.showAvailabilityForm = true
    },
    closeAvailabilityForm() {
      this.showAvailabilityForm = false
    },
  },
  persist: true,
})
