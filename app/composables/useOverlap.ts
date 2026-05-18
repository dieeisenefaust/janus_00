interface TimeRange {
  start: string
  end: string
}

export function hasOverlap(existing: TimeRange[], newRange: TimeRange): boolean {
  const newStart = new Date(newRange.start).getTime()
  const newEnd = new Date(newRange.end).getTime()

  return existing.some(range => {
    const existingStart = new Date(range.start).getTime()
    const existingEnd = new Date(range.end).getTime()
    return newStart < existingEnd && newEnd > existingStart
  })
}
