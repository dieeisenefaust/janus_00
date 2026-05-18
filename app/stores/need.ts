import { defineStore } from 'pinia'
import type { Need, NeedType } from '~/types'

export const useNeedStore = defineStore('need', {
  state: () => ({
    needs: [] as Need[],
  }),
  actions: {
    addNeed(jobId: string, start: string, end: string, count: number, type: NeedType) {
      this.needs.push({
        id: crypto.randomUUID(),
        jobId,
        start,
        end,
        count,
        type,
      })
    },
    removeNeed(id: string) {
      this.needs = this.needs.filter(n => n.id !== id)
    },
    updateNeed(id: string, updates: Partial<Need>) {
      const need = this.needs.find(n => n.id === id)
      if (need) Object.assign(need, updates)
    },
    getNeedsByJob(jobId: string) {
      return this.needs.filter(n => n.jobId === jobId)
    },
    getNeedsByDateRange(start: Date, end: Date) {
      return this.needs.filter(n => {
        const needStart = new Date(n.start)
        return needStart >= start && needStart <= end
      })
    },
  },
  persist: true,
})
