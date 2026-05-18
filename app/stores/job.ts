// app/stores/job.ts
import { defineStore } from 'pinia'
import type { Job } from '~/types'

export const useJobStore = defineStore('job', {
  state: () => ({
    jobs: [] as Job[],
  }),
  actions: {
    addJob(title: string, departmentId: string) {
      this.jobs.push({ id: crypto.randomUUID(), title, departmentId })
    },
    removeJob(id: string) {
      this.jobs = this.jobs.filter(j => j.id !== id)
    },
    updateJob(id: string, title: string) {
      const job = this.jobs.find(j => j.id === id)
      if (job) job.title = title
    },
    getJobsByDepartment(departmentId: string) {
      return this.jobs.filter(j => j.departmentId === departmentId)
    },
  },
  persist: true,
})
