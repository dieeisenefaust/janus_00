import { describe, it, expect } from 'vitest'
import { hasOverlap } from './useOverlap'

describe('useOverlap', () => {
  it('detects overlapping shifts', () => {
    const existing = [{ start: '2026-03-02T09:00:00', end: '2026-03-02T13:00:00' }]
    const newShift = { start: '2026-03-02T11:00:00', end: '2026-03-02T15:00:00' }
    expect(hasOverlap(existing, newShift)).toBe(true)
  })

  it('detects non-overlapping shifts (adjacent)', () => {
    const existing = [{ start: '2026-03-02T09:00:00', end: '2026-03-02T13:00:00' }]
    const newShift = { start: '2026-03-02T13:00:00', end: '2026-03-02T17:00:00' }
    expect(hasOverlap(existing, newShift)).toBe(false)
  })

  it('detects fully contained overlap', () => {
    const existing = [{ start: '2026-03-02T09:00:00', end: '2026-03-02T17:00:00' }]
    const newShift = { start: '2026-03-02T10:00:00', end: '2026-03-02T14:00:00' }
    expect(hasOverlap(existing, newShift)).toBe(true)
  })

  it('returns false for empty existing array', () => {
    const newShift = { start: '2026-03-02T09:00:00', end: '2026-03-02T17:00:00' }
    expect(hasOverlap([], newShift)).toBe(false)
  })
})
