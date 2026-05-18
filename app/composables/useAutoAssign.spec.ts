import { describe, it, expect } from 'vitest'
import { canAutoAssign } from './useAutoAssign'

describe('useAutoAssign', () => {
  it('allows auto-assign when count not reached', () => {
    const need = { count: 2, type: 'span' as const }
    const existingShifts = [{ id: '1' }]
    expect(canAutoAssign(need, existingShifts)).toBe(true)
  })

  it('rejects auto-assign when count reached', () => {
    const need = { count: 1, type: 'span' as const }
    const existingShifts = [{ id: '1' }]
    expect(canAutoAssign(need, existingShifts)).toBe(false)
  })

  it('allows auto-assign for exact needs with no existing shifts', () => {
    const need = { count: 2, type: 'exact' as const }
    const existingShifts: { id: string }[] = []
    expect(canAutoAssign(need, existingShifts)).toBe(true)
  })

  it('rejects auto-assign for exact needs with existing shift', () => {
    const need = { count: 2, type: 'exact' as const }
    const existingShifts = [{ id: '1' }]
    expect(canAutoAssign(need, existingShifts)).toBe(false)
  })

  it('allows auto-assign when no existing shifts', () => {
    const need = { count: 3, type: 'span' as const }
    const existingShifts: { id: string }[] = []
    expect(canAutoAssign(need, existingShifts)).toBe(true)
  })
})
