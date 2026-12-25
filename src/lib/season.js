const DAY = 24 * 60 * 60 * 1000

/** The moment the next year begins on this device's clock, during the last days of the old one. */
export function newYearAhead(now = new Date()) {
  const midnight = new Date(now.getFullYear() + 1, 0, 1)
  return midnight - now <= 5 * DAY ? midnight : null
}
/** Whether this is the exact start of a year here. */
export const startsYear = (t) => t.getMonth() === 0 && t.getDate() === 1 && t.getHours() === 0 && t.getMinutes() === 0
/** The New Year face can only be earned until it has been midnight everywhere. */
export const canStillEarnNewYear = (year, now = Date.now()) => now < Date.UTC(year, 0, 1, 14)

/** "4:05:09", "5:09", then "9". */
export function countdownText(ms) {
  const s = Math.ceil(ms / 1000)
  if (s <= 10) return String(Math.max(0, s))
  const two = (n) => String(n).padStart(2, '0')
  const [h, m] = [Math.floor(s / 3600), Math.floor(s / 60) % 60]
  if (h >= 48) return `${Math.floor(h / 24)} days`
  return h ? `${h}:${two(m)}:${two(s % 60)}` : `${m}:${two(s % 60)}`
}
