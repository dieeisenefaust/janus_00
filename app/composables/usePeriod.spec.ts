import { describe, it, expect } from 'vitest'
import { getPeriodForDate, getPeriodById } from './usePeriod'

describe('usePeriod', () => {
  it('calculates period for weekly schedule', () => {
    const anchor = new Date('2026-01-05')
    const result = getPeriodForDate(new Date('2026-01-12'), anchor, 2, 'weeks')
    expect(result.periodIndex).toBe(0)
  })

  it('calculates period index for second period', () => {
    const anchor = new Date('2026-01-05')
    const result = getPeriodForDate(new Date('2026-01-26'), anchor, 2, 'weeks')
    expect(result.periodIndex).toBe(1)
  })

  it('returns period start and end dates', () => {
    const anchor = new Date('2026-01-05')
    const result = getPeriodForDate(new Date('2026-01-12'), anchor, 2, 'weeks')
    expect(result.start).toEqual(new Date('2026-01-05'))
    expect(result.end).toEqual(new Date('2026-01-19'))
  })

  it('handles date before anchor (negative offset)', () => {
    const anchor = new Date('2026-01-05')
    const result = getPeriodForDate(new Date('2025-12-29'), anchor, 2, 'weeks')
    expect(result.periodIndex).toBe(-1)
  })

  it('handles date exactly on anchor', () => {
    const anchor = new Date('2026-01-05')
    const result = getPeriodForDate(anchor, anchor, 2, 'weeks')
    expect(result.periodIndex).toBe(0)
    expect(result.start).toEqual(anchor)
  })

  it('calculates period for daily schedule', () => {
    const anchor = new Date('2026-01-05')
    const result = getPeriodForDate(new Date('2026-01-07'), anchor, 3, 'days')
    expect(result.periodIndex).toBe(0)
  })

  it('getPeriodById returns correct dates for index 0', () => {
    const anchor = new Date('2026-01-05')
    const result = getPeriodById(0, anchor, 2, 'weeks')
    expect(result.periodIndex).toBe(0)
    expect(result.start).toEqual(new Date('2026-01-05'))
    expect(result.end).toEqual(new Date('2026-01-19'))
  })

  it('getPeriodById returns correct dates for index 1', () => {
    const anchor = new Date('2026-01-05')
    const result = getPeriodById(1, anchor, 2, 'weeks')
    expect(result.periodIndex).toBe(1)
    expect(result.start).toEqual(new Date('2026-01-19'))
    expect(result.end).toEqual(new Date('2026-02-02'))
  })
})
