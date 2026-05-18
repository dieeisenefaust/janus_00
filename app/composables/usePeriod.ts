import type { ScheduleUnit } from '~/types'

const UNIT_MS: Record<ScheduleUnit, number> = {
  days: 86400000,
  weeks: 604800000,
  months: 2629746000,
  quarters: 7889238000,
}

export function getPeriodForDate(
  date: Date,
  anchor: Date,
  duration: number,
  unit: ScheduleUnit
) {
  const ms = UNIT_MS[unit]
  const durationMs = ms * duration
  const offset = date.getTime() - anchor.getTime()
  const periodIndex = Math.floor(offset / durationMs)
  const start = new Date(anchor.getTime() + periodIndex * durationMs)
  const end = new Date(start.getTime() + durationMs)
  return { periodIndex, start, end }
}

export function getPeriodById(
  periodIndex: number,
  anchor: Date,
  duration: number,
  unit: ScheduleUnit
) {
  const ms = UNIT_MS[unit]
  const durationMs = ms * duration
  const start = new Date(anchor.getTime() + periodIndex * durationMs)
  const end = new Date(start.getTime() + durationMs)
  return { periodIndex, start, end }
}
