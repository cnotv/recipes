export type DurationLabels = { hours: string; minutes: string }

/** "1 h 30 min", "2 h" or "45 min"; the units come from the page language. */
export const formatDuration = (totalMinutes: number, labels: DurationLabels): string => {
  const rounded = Math.max(0, Math.round(totalMinutes))
  const hours = Math.floor(rounded / 60)
  const minutes = rounded % 60
  return [hours > 0 ? `${hours} ${labels.hours}` : '', minutes > 0 || hours === 0 ? `${minutes} ${labels.minutes}` : '']
    .filter(Boolean)
    .join(' ')
}
