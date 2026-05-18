import { computed, type Ref } from 'vue'
import type { Need, Shift, Availability, Job } from '~/types'

export interface GridCell {
  date: Date
  hour: number
  needs: Need[]
  shifts: Shift[]
  availabilities: Availability[]
}

export function useWeekGrid(
  weekStart: Ref<string | undefined>,
  needs: Ref<Need[]>,
  shifts: Ref<Shift[]>,
  availabilities: Ref<Availability[]>,
  jobs: Ref<Job[]>
) {
  const weekDays = computed(() => {
    const startStr = weekStart.value
    if (!startStr) return []
    const start = new Date(startStr)
    const days = []
    for (let i = 0; i < 7; i++) {
      const day = new Date(start)
      day.setDate(day.getDate() + i)
      days.push(day)
    }
    return days
  })

  const hours = Array.from({ length: 12 }, (_, i) => i + 8) // 8am to 7pm

  const grid = computed(() => {
    const result: GridCell[][] = []
    for (const day of weekDays.value) {
      const dayCells: GridCell[] = []
      for (const hour of hours) {
        const cellStart = new Date(day)
        cellStart.setHours(hour, 0, 0, 0)
        const cellEnd = new Date(day)
        cellEnd.setHours(hour + 1, 0, 0, 0)

        const cellNeeds = needs.value.filter(n => {
          const nStart = new Date(n.start)
          return nStart >= cellStart && nStart < cellEnd
        })
        const cellShifts = shifts.value.filter(s => {
          const sStart = new Date(s.start)
          return sStart >= cellStart && sStart < cellEnd
        })
        const cellAvailabilities = availabilities.value.filter(a => {
          const aStart = new Date(a.start)
          return aStart >= cellStart && aStart < cellEnd
        })

        dayCells.push({
          date: day,
          hour,
          needs: cellNeeds,
          shifts: cellShifts,
          availabilities: cellAvailabilities,
        })
      }
      result.push(dayCells)
    }
    return result
  })

  return { weekDays, hours, grid }
}
