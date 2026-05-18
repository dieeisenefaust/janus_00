import type { Need, Shift } from '~/types'

export function canAutoAssign(need: Pick<Need, 'count' | 'type'>, existingShifts: Pick<Shift, 'id'>[]): boolean {
  if (need.type === 'span') {
    return existingShifts.length < need.count
  }
  return existingShifts.length < 1
}
