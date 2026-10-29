import { julianDay, sidereal, sunLongitude, sunTimes } from './astro'
import type { City } from './cities'
import { elongation, localMidnight, msFromJd, nextCrossing } from './panchang'

/** Lunar months, Chaitra first; in the amanta reckoning each runs new moon to new moon */
export const MASAS = [
  'chaitra',
  'vaishakha',
  'jyeshtha',
  'ashadha',
  'shravana',
  'bhadrapada',
  'ashwin',
  'kartika',
  'margashirsha',
  'pausha',
  'magha',
  'phalguna',
] as const
export type Masa = (typeof MASAS)[number]

export type LunarMonth = {
  /** Amanta month index, Chaitra = 0 */
  index: number
  /** A month with no sankranti in it repeats the name of the next one */
  adhika: boolean
  start: number
  end: number
}

const sunSidereal = (jd: number) => sidereal(sunLongitude(jd), jd)
const toJd = (ms: number) => julianDay(new Date(ms))

const months = new Map<number, LunarMonth>()

/** The amanta lunar month running at a moment */
export function lunarMonth(ms: number): LunarMonth {
  const jd = toJd(ms)
  let start = nextCrossing(elongation, jd - elongation(jd) / 12.19 - 1, 0, 12.2)
  if (start > jd) start = nextCrossing(elongation, start - 30.6, 0, 12.2)
  const key = Math.round(start)
  const cached = months.get(key)
  if (cached) return cached
  const end = nextCrossing(elongation, start + 27.8, 0, 12.2)
  const atStart = Math.floor(sunSidereal(start) / 30)
  const atEnd = Math.floor(sunSidereal(end) / 30)
  const adhika = atStart === atEnd
  const month = {
    index: adhika ? (atEnd + 1) % 12 : atEnd,
    adhika,
    start: msFromJd(start),
    end: msFromJd(end),
  }
  months.set(key, month)
  return month
}

/** In the purnimanta reckoning (most of North India) the dark half belongs to the next month */
export const purnimantaIndex = (month: LunarMonth, tithi: number) =>
  tithi >= 15 ? (month.index + 1) % 12 : month.index

/** Vikram Samvat year, which turns over at Chaitra Shukla Pratipada */
export function vikramSamvat(ms: number) {
  const year = new Date(ms).getUTCFullYear()
  const month = lunarMonth(ms)
  const springStart = new Date(month.start).getUTCMonth() <= 4
  return year + (springStart && month.index >= 10 && !month.adhika ? 56 : 57)
}

export const tithiAt = (ms: number) => Math.floor(elongation(toJd(ms)) / 12)

/** When in the day a festival's tithi is checked */
export type Moment = 'sunrise' | 'midday' | 'afternoon' | 'sunset' | 'moonrise' | 'midnight'

export type DayTimes = { day: string; sunrise: number; sunset: number; nextSunrise: number }

export function dayTimes(day: string, city: City): DayTimes {
  const midnight = localMidnight(day, city)
  const at = (ms: number) => sunTimes(new Date(ms + 12 * 3_600_000), city.lat, city.lon)
  const today = at(midnight)
  const tomorrow = at(midnight + 86_400_000)
  return {
    day,
    sunrise: today?.rise ?? midnight + 6 * 3_600_000,
    sunset: today?.set ?? midnight + 18 * 3_600_000,
    nextSunrise: tomorrow?.rise ?? midnight + 30 * 3_600_000,
  }
}

export function momentOf(times: DayTimes, moment: Moment) {
  const { sunrise, sunset, nextSunrise } = times
  switch (moment) {
    case 'sunrise':
      return sunrise
    case 'midday':
      return (sunrise + sunset) / 2
    case 'afternoon':
      // Aparahna: the fourth of five parts of the daylight
      return sunrise + ((sunset - sunrise) * 3.5) / 5
    case 'sunset':
      // Pradosh: just after sunset
      return sunset + 45 * 60_000
    case 'moonrise':
      return sunset + 2.5 * 3_600_000
    case 'midnight':
      // Nishita: the middle of the night
      return (sunset + nextSunrise) / 2
  }
}

export const VRATS = [
  'ekadashi',
  'purnima',
  'amavasya',
  'pradosh',
  'sankashti',
  'vinayaka',
  'shivratri',
  'sankranti',
] as const
export type Vrat = (typeof VRATS)[number]

/** Monthly fasts: the tithis (0–29) they keep and when in the day the tithi must run */
const VRAT_RULES: { vrat: Exclude<Vrat, 'sankranti'>; tithis: number[]; at: Moment }[] = [
  { vrat: 'ekadashi', tithis: [10, 25], at: 'sunrise' },
  { vrat: 'purnima', tithis: [14], at: 'sunrise' },
  { vrat: 'amavasya', tithis: [29], at: 'sunrise' },
  { vrat: 'pradosh', tithis: [12, 27], at: 'sunset' },
  { vrat: 'sankashti', tithis: [18], at: 'moonrise' },
  { vrat: 'vinayaka', tithis: [3], at: 'midday' },
  { vrat: 'shivratri', tithis: [28], at: 'midnight' },
]

/** Names of the 24 Ekadashis (shukla, krishna) by amanta month, plus the two of an adhika month */
export const EKADASHI_NAMES: readonly [string, string][] = [
  ['kamada', 'varuthini'],
  ['mohini', 'apara'],
  ['nirjala', 'yogini'],
  ['devshayani', 'kamika'],
  ['shravanaPutrada', 'aja'],
  ['parivartini', 'indira'],
  ['papankusha', 'rama'],
  ['devutthana', 'utpanna'],
  ['mokshada', 'saphala'],
  ['paushaPutrada', 'shattila'],
  ['jaya', 'vijaya'],
  ['amalaki', 'papmochani'],
]
export const ADHIKA_EKADASHI: [string, string] = ['padmini', 'parama']

export const FESTIVALS = [
  'lohri',
  'makarSankranti',
  'vasantPanchami',
  'mahaShivratri',
  'holikaDahan',
  'holi',
  'ugadi',
  'ramNavami',
  'hanumanJayanti',
  'baisakhi',
  'akshayaTritiya',
  'buddhaPurnima',
  'vatSavitri',
  'guruPurnima',
  'hariyaliTeej',
  'nagPanchami',
  'rakshaBandhan',
  'janmashtami',
  'hartalikaTeej',
  'ganeshChaturthi',
  'anantChaturdashi',
  'navratri',
  'durgaAshtami',
  'dussehra',
  'sharadPurnima',
  'karwaChauth',
  'dhanteras',
  'narakChaturdashi',
  'diwali',
  'govardhan',
  'bhaiDooj',
  'chhath',
  'kartikPurnima',
] as const
export type Festival = (typeof FESTIVALS)[number]

type LunarRule = { festival: Festival; masa: number; tithi: number; at: Moment; shift?: number }

/** Festivals by amanta month and tithi (0–29), with the moment the tithi has to cover */
const LUNAR_RULES: LunarRule[] = [
  { festival: 'vasantPanchami', masa: 10, tithi: 4, at: 'midday' },
  { festival: 'mahaShivratri', masa: 10, tithi: 28, at: 'midnight' },
  { festival: 'holi', masa: 11, tithi: 15, at: 'sunrise' },
  { festival: 'holikaDahan', masa: 11, tithi: 15, at: 'sunrise', shift: -1 },
  { festival: 'ugadi', masa: 0, tithi: 0, at: 'sunrise' },
  { festival: 'ramNavami', masa: 0, tithi: 8, at: 'midday' },
  { festival: 'hanumanJayanti', masa: 0, tithi: 14, at: 'sunrise' },
  { festival: 'akshayaTritiya', masa: 1, tithi: 2, at: 'sunrise' },
  { festival: 'buddhaPurnima', masa: 1, tithi: 14, at: 'sunrise' },
  { festival: 'vatSavitri', masa: 1, tithi: 29, at: 'sunrise' },
  { festival: 'guruPurnima', masa: 3, tithi: 14, at: 'sunrise' },
  { festival: 'hariyaliTeej', masa: 4, tithi: 2, at: 'sunrise' },
  { festival: 'nagPanchami', masa: 4, tithi: 4, at: 'sunrise' },
  { festival: 'rakshaBandhan', masa: 4, tithi: 14, at: 'sunrise' },
  { festival: 'janmashtami', masa: 4, tithi: 22, at: 'midnight' },
  { festival: 'hartalikaTeej', masa: 5, tithi: 2, at: 'sunrise' },
  { festival: 'ganeshChaturthi', masa: 5, tithi: 3, at: 'midday' },
  { festival: 'anantChaturdashi', masa: 5, tithi: 13, at: 'sunrise' },
  { festival: 'navratri', masa: 6, tithi: 0, at: 'sunrise' },
  { festival: 'durgaAshtami', masa: 6, tithi: 7, at: 'sunrise' },
  { festival: 'dussehra', masa: 6, tithi: 9, at: 'afternoon' },
  { festival: 'sharadPurnima', masa: 6, tithi: 14, at: 'midnight' },
  { festival: 'karwaChauth', masa: 6, tithi: 18, at: 'moonrise' },
  { festival: 'dhanteras', masa: 6, tithi: 27, at: 'sunset' },
  { festival: 'narakChaturdashi', masa: 6, tithi: 28, at: 'sunrise' },
  { festival: 'diwali', masa: 6, tithi: 29, at: 'sunset' },
  { festival: 'govardhan', masa: 7, tithi: 0, at: 'sunrise' },
  { festival: 'bhaiDooj', masa: 7, tithi: 1, at: 'afternoon' },
  { festival: 'chhath', masa: 7, tithi: 5, at: 'sunset' },
  { festival: 'kartikPurnima', masa: 7, tithi: 14, at: 'sunrise' },
]

/** Festivals on the Sun's entry into a sign (sidereal rashi index), with a day offset */
const SOLAR_RULES: { festival: Festival; rashi: number; shift: number }[] = [
  { festival: 'makarSankranti', rashi: 9, shift: 0 },
  { festival: 'lohri', rashi: 9, shift: -1 },
  { festival: 'baisakhi', rashi: 0, shift: 0 },
]

export type CalendarEvent =
  | { kind: 'vrat'; vrat: Vrat; ekadashi?: string; rashi?: number }
  | { kind: 'festival'; festival: Festival }

export type CalendarDay = {
  day: string
  /** Tithi (0–29) at sunrise */
  tithi: number
  month: LunarMonth
  events: CalendarEvent[]
}

const addDays = (day: string, n: number) => {
  const [y = 2000, m = 1, d = 1] = day.split('-').map(Number)
  return new Date(Date.UTC(y, m - 1, d + n)).toISOString().slice(0, 10)
}

/** Moments in the second half of the day look ahead into the next calendar day */
const LATE = new Set<Moment>(['afternoon', 'sunset', 'moonrise', 'midnight'])

const kshaya = (from: number, to: number, tithi: number) => {
  const span = (to - from + 30) % 30
  const ahead = (tithi - from + 30) % 30
  return span > 1 && ahead > 0 && ahead < span
}

/**
 * Does day `i` keep this tithi? It does when the tithi runs at the day's moment (the first of
 * two days if it runs at both), or when it is a kshaya tithi that starts and ends between two
 * moments: it then falls on the calendar day it mostly runs through.
 */
function keeps(list: number[], i: number, tithi: number, moment: Moment) {
  if (list[i] === tithi) return list[i - 1] !== tithi
  return LATE.has(moment)
    ? kshaya(list[i - 1]!, list[i]!, tithi)
    : kshaya(list[i]!, list[i + 1]!, tithi)
}

/** Vrats and festivals for every day from `from` (inclusive) for `count` days in a city */
export function calendar(from: string, count: number, city: City): CalendarDay[] {
  const days = Array.from({ length: count + 2 }, (_, i) => addDays(from, i - 1))
  const times = days.map((day) => dayTimes(day, city))
  const moments = new Map<Moment, number[]>()
  const tithis = (moment: Moment) => {
    let list = moments.get(moment)
    if (!list) {
      list = times.map((t) => tithiAt(momentOf(t, moment)))
      moments.set(moment, list)
    }
    return list
  }
  const result: CalendarDay[] = []
  for (let i = 1; i <= count; i++) {
    const sunrise = times[i]!.sunrise
    const month = lunarMonth(sunrise)
    const events: CalendarEvent[] = []
    for (const rule of VRAT_RULES) {
      const list = tithis(rule.at)
      const hit = rule.tithis.find((tithi) => keeps(list, i, tithi, rule.at))
      if (hit === undefined) continue
      if (rule.vrat === 'ekadashi') {
        const names = month.adhika ? ADHIKA_EKADASHI : EKADASHI_NAMES[month.index]!
        events.push({ kind: 'vrat', vrat: 'ekadashi', ekadashi: names[hit < 15 ? 0 : 1] })
      } else events.push({ kind: 'vrat', vrat: rule.vrat })
    }
    const startRashi = Math.floor(sunSidereal(toJd(localMidnight(days[i]!, city))) / 30)
    const endRashi = Math.floor(sunSidereal(toJd(localMidnight(days[i + 1]!, city))) / 30)
    if (startRashi !== endRashi) events.push({ kind: 'vrat', vrat: 'sankranti', rashi: endRashi })
    result.push({ day: days[i]!, tithi: tithis('sunrise')[i]!, month, events })
  }
  // Festivals, including those shifted onto a neighbouring day
  const extended = festivalsBetween(addDays(from, -1), count + 3, city)
  for (const { day, festival } of extended) {
    const target = result.find((entry) => entry.day === day)
    target?.events.unshift({ kind: 'festival', festival })
  }
  return result
}

/** Festivals for the days from `from` for `count` days, each found once per year */
export function festivalsBetween(from: string, count: number, city: City) {
  const days = Array.from({ length: count + 2 }, (_, i) => addDays(from, i - 1))
  const times = days.map((day) => dayTimes(day, city))
  const found: { day: string; festival: Festival }[] = []
  const lists = new Map<Moment, number[]>()
  const tithis = (moment: Moment) => {
    let list = lists.get(moment)
    if (!list) {
      list = times.map((t) => tithiAt(momentOf(t, moment)))
      lists.set(moment, list)
    }
    return list
  }
  for (const rule of LUNAR_RULES) {
    const list = tithis(rule.at)
    for (let i = 1; i <= count; i++) {
      if (!keeps(list, i, rule.tithi, rule.at)) continue
      const month = lunarMonth(momentOf(times[i]!, rule.at))
      if (month.adhika || month.index !== rule.masa) continue
      found.push({ day: addDays(days[i]!, rule.shift ?? 0), festival: rule.festival })
    }
  }
  for (let i = 1; i <= count; i++) {
    const a = Math.floor(sunSidereal(toJd(localMidnight(days[i]!, city))) / 30)
    const b = Math.floor(sunSidereal(toJd(localMidnight(days[i + 1]!, city))) / 30)
    if (a === b) continue
    for (const rule of SOLAR_RULES) {
      if (rule.rashi === b)
        found.push({ day: addDays(days[i]!, rule.shift), festival: rule.festival })
    }
  }
  return found
}

/** The next `limit` days with a vrat or festival, from today */
export function upcoming(from: string, city: City, limit = 12, horizon = 60) {
  return calendar(from, horizon, city)
    .filter((entry) => entry.events.length > 0)
    .slice(0, limit)
}

export const CHOGHADIYAS = ['udveg', 'char', 'labh', 'amrit', 'kaal', 'shubh', 'rog'] as const
export type Choghadiya = (typeof CHOGHADIYAS)[number]
export const GOOD_CHOGHADIYA = new Set<Choghadiya>(['amrit', 'shubh', 'labh', 'char'])

/** First day choghadiya by weekday, Sunday first; each next one steps forward, at night by five */
const DAY_START = [0, 3, 6, 2, 5, 1, 4]

/** The 16 choghadiyas of a day: 8 from sunrise to sunset, 8 from sunset to next sunrise */
export function choghadiyas(times: DayTimes, vara: number) {
  const slots: { name: Choghadiya; start: number; end: number; night: boolean }[] = []
  const day = (times.sunset - times.sunrise) / 8
  const night = (times.nextSunrise - times.sunset) / 8
  const first = DAY_START[vara]!
  for (let i = 0; i < 8; i++) {
    const start = times.sunrise + i * day
    slots.push({ name: CHOGHADIYAS[(first + i) % 7]!, start, end: start + day, night: false })
  }
  for (let i = 0; i < 8; i++) {
    const start = times.sunset + i * night
    const name = CHOGHADIYAS[(first + 5 + i * 5) % 7]!
    slots.push({ name, start, end: start + night, night: true })
  }
  return slots
}
