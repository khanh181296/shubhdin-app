import type { City } from './cities'

const pad = (n: number) => String(n).padStart(2, '0')

/** Clock time of a moment in a city */
export function formatTime(ms: number, city: City, clock: '12' | '24') {
  const local = new Date(ms + city.offset * 60_000)
  const h = local.getUTCHours()
  const m = local.getUTCMinutes()
  if (clock === '24') return `${pad(h)}:${pad(m)}`
  return `${h % 12 || 12}:${pad(m)} ${h < 12 ? 'AM' : 'PM'}`
}

/** Clock time, with the date added when it is not on `day` */
export function formatEnd(ms: number, day: string, city: City, clock: '12' | '24', locale: string) {
  const time = formatTime(ms, city, clock)
  const local = new Date(ms + city.offset * 60_000)
  if (local.toISOString().slice(0, 10) === day) return time
  const date = local.toLocaleDateString(locale, { day: 'numeric', month: 'short', timeZone: 'UTC' })
  return `${time}, ${date}`
}

/** "in 1 h 20 min" style countdown text parts */
export function formatSpan(ms: number) {
  const minutes = Math.max(1, Math.round(ms / 60_000))
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  return h > 0 ? `${h} h ${m} min` : `${m} min`
}

export const parseDay = (day: string) => {
  const [y = 2000, m = 1, d = 1] = day.split('-').map(Number)
  return new Date(Date.UTC(y, m - 1, d))
}

export const shiftDay = (day: string, n: number) => {
  const date = parseDay(day)
  date.setUTCDate(date.getUTCDate() + n)
  return date.toISOString().slice(0, 10)
}

export const daysBetween = (from: string, to: string) =>
  Math.round((parseDay(to).getTime() - parseDay(from).getTime()) / 86_400_000)

/** A day as "Friday, 30 October 2026" in the app language */
export const formatDay = (day: string, locale: string, options?: Intl.DateTimeFormatOptions) =>
  parseDay(day).toLocaleDateString(locale, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
    ...options,
  })

/** Degrees within a sign as 12°34′ */
export function formatDegree(degree: number) {
  const whole = Math.floor(degree)
  return `${whole}°${pad(Math.floor((degree - whole) * 60))}′`
}

/** Phase of the Moon from the tithi elongation: 0 new, 0.5 full */
export const moonPhase = (elongation: number) => elongation / 360
