import { julianDay, moonLongitude, norm, sidereal, sunLongitude, sunTimes } from './astro'
import type { City } from './cities'

/** 30 tithis: 15 in the bright half (Shukla), 15 in the dark half (Krishna) */
export const TITHIS = [
  'pratipada',
  'dwitiya',
  'tritiya',
  'chaturthi',
  'panchami',
  'shashthi',
  'saptami',
  'ashtami',
  'navami',
  'dashami',
  'ekadashi',
  'dwadashi',
  'trayodashi',
  'chaturdashi',
  'purnima',
  'pratipada',
  'dwitiya',
  'tritiya',
  'chaturthi',
  'panchami',
  'shashthi',
  'saptami',
  'ashtami',
  'navami',
  'dashami',
  'ekadashi',
  'dwadashi',
  'trayodashi',
  'chaturdashi',
  'amavasya',
] as const

export const NAKSHATRAS = [
  'ashwini',
  'bharani',
  'krittika',
  'rohini',
  'mrigashira',
  'ardra',
  'punarvasu',
  'pushya',
  'ashlesha',
  'magha',
  'purvaPhalguni',
  'uttaraPhalguni',
  'hasta',
  'chitra',
  'swati',
  'vishakha',
  'anuradha',
  'jyeshtha',
  'mula',
  'purvaAshadha',
  'uttaraAshadha',
  'shravana',
  'dhanishta',
  'shatabhisha',
  'purvaBhadrapada',
  'uttaraBhadrapada',
  'revati',
] as const

export const YOGAS = [
  'vishkambha',
  'priti',
  'ayushman',
  'saubhagya',
  'shobhana',
  'atiganda',
  'sukarma',
  'dhriti',
  'shula',
  'ganda',
  'vriddhi',
  'dhruva',
  'vyaghata',
  'harshana',
  'vajra',
  'siddhi',
  'vyatipata',
  'variyan',
  'parigha',
  'shiva',
  'siddha',
  'sadhya',
  'shubha',
  'shukla',
  'brahma',
  'indra',
  'vaidhriti',
] as const

/** The 11 karanas: 7 that repeat through the month and 4 fixed ones */
export const KARANAS = [
  'bava',
  'balava',
  'kaulava',
  'taitila',
  'gara',
  'vanija',
  'vishti',
  'shakuni',
  'chatushpada',
  'naga',
  'kimstughna',
] as const

/** Yogas traditionally avoided for new undertakings */
export const INAUSPICIOUS_YOGAS = new Set([
  'vishkambha',
  'atiganda',
  'shula',
  'ganda',
  'vyaghata',
  'vajra',
  'vyatipata',
  'parigha',
  'vaidhriti',
])

export type Tithi = (typeof TITHIS)[number]
export type Nakshatra = (typeof NAKSHATRAS)[number]
export type Yoga = (typeof YOGAS)[number]
export type Karana = (typeof KARANAS)[number]

/** Karana for half-tithi index 0–59: Kimstughna first, then the 7 movable ones, then the 3 fixed */
export function karanaAt(half: number): Karana {
  if (half === 0) return 'kimstughna'
  if (half >= 57) return (['shakuni', 'chatushpada', 'naga'] as const)[half - 57]!
  return KARANAS[(half - 1) % 7]!
}

export const elongation = (jd: number) => norm(moonLongitude(jd) - sunLongitude(jd))
const moonSidereal = (jd: number) => sidereal(moonLongitude(jd), jd)
const yogaSum = (jd: number) => norm(sidereal(sunLongitude(jd), jd) + moonSidereal(jd))

/**
 * When a steadily growing angle next reaches `target` after `jd`, found by stepping forward
 * then halving; the Moon moves about 12° a day relative to the Sun, so a day's step is enough.
 */
export function nextCrossing(
  angle: (jd: number) => number,
  jd: number,
  target: number,
  rate: number,
) {
  const ahead = (x: number) => norm(target - angle(x))
  let lo = jd
  let hi = jd + Math.min(2.2, (ahead(jd) / rate) * 1.5 + 0.05)
  while (ahead(hi) < 180 && ahead(hi) > 0.0001 && hi - jd < 3) hi += 0.25
  for (let i = 0; i < 40; i++) {
    const mid = (lo + hi) / 2
    if (ahead(mid) < 180) lo = mid
    else hi = mid
  }
  return hi
}

export const msFromJd = (jd: number) => (jd - 2440587.5) * 86_400_000

export type Period = { start: number; end: number }

export type Panchang = {
  /** Local date this panchang is for (YYYY-MM-DD) */
  day: string
  sunrise: number | null
  sunset: number | null
  /** 0 Sunday … 6 Saturday */
  vara: number
  tithi: { index: number; name: Tithi; paksha: 'shukla' | 'krishna'; ends: number }
  nakshatra: { index: number; name: Nakshatra; pada: number; ends: number }
  yoga: { index: number; name: Yoga; ends: number }
  karana: { name: Karana; ends: number }
  moonRashi: number
  sunRashi: number
  rahuKaal: Period | null
  yamaganda: Period | null
  gulika: Period | null
  abhijit: Period | null
}

/** 1-based eighth of the daylight for each weekday, Sunday first */
const RAHU = [8, 2, 7, 5, 6, 4, 3]
const YAMAGANDA = [5, 4, 3, 2, 1, 7, 6]
const GULIKA = [7, 6, 5, 4, 3, 2, 1]

/** Local midnight (as UTC ms) of a YYYY-MM-DD day in a city */
export function localMidnight(day: string, city: City) {
  const [y = 2000, m = 1, d = 1] = day.split('-').map(Number)
  return Date.UTC(y, m - 1, d) - city.offset * 60_000
}

/** The local YYYY-MM-DD of a moment in a city */
export function localDay(ms: number, city: City) {
  return new Date(ms + city.offset * 60_000).toISOString().slice(0, 10)
}

/**
 * The Panchang for one local day in one city. Values are those prevailing at sunrise
 * (udaya), as Hindu calendars reckon the day, with the time each one ends.
 */
export function panchang(day: string, city: City): Panchang {
  const midnight = localMidnight(day, city)
  const times = sunTimes(new Date(midnight + 12 * 3_600_000), city.lat, city.lon)
  const sunrise = times?.rise ?? midnight + 6 * 3_600_000
  const jd = julianDay(new Date(sunrise))

  const e = elongation(jd)
  const tithiIndex = Math.floor(e / 12)
  const tithiEnds = msFromJd(nextCrossing(elongation, jd, ((tithiIndex + 1) * 12) % 360, 12.2))
  const half = Math.floor(e / 6)
  const karanaEnds = msFromJd(nextCrossing(elongation, jd, ((half + 1) * 6) % 360, 12.2))

  const moon = moonSidereal(jd)
  const span = 360 / 27
  const nakIndex = Math.floor(moon / span)
  const nakEnds = msFromJd(nextCrossing(moonSidereal, jd, ((nakIndex + 1) * span) % 360, 13.2))

  const ys = yogaSum(jd)
  const yogaIndex = Math.floor(ys / span)
  const yogaEnds = msFromJd(nextCrossing(yogaSum, jd, ((yogaIndex + 1) * span) % 360, 14.2))

  const vara = new Date(midnight + city.offset * 60_000 + 12 * 3_600_000).getUTCDay()
  const slot = (table: number[]): Period | null => {
    if (!times) return null
    const eighth = (times.set - times.rise) / 8
    const start = times.rise + (table[vara]! - 1) * eighth
    return { start, end: start + eighth }
  }
  // Abhijit: the eighth of fifteen daytime muhurtas, around local noon; not observed on Wednesdays
  const abhijit =
    times && vara !== 3
      ? (() => {
          const muhurta = (times.set - times.rise) / 15
          const start = times.rise + 7 * muhurta
          return { start, end: start + muhurta }
        })()
      : null

  return {
    day,
    sunrise: times?.rise ?? null,
    sunset: times?.set ?? null,
    vara,
    tithi: {
      index: tithiIndex,
      name: TITHIS[tithiIndex]!,
      paksha: tithiIndex < 15 ? 'shukla' : 'krishna',
      ends: tithiEnds,
    },
    nakshatra: {
      index: nakIndex,
      name: NAKSHATRAS[nakIndex]!,
      pada: Math.floor((moon % span) / (span / 4)) + 1,
      ends: nakEnds,
    },
    yoga: { index: yogaIndex, name: YOGAS[yogaIndex]!, ends: yogaEnds },
    karana: { name: karanaAt(half), ends: karanaEnds },
    moonRashi: Math.floor(moon / 30),
    sunRashi: Math.floor(sidereal(sunLongitude(jd), jd) / 30),
    rahuKaal: slot(RAHU),
    yamaganda: slot(YAMAGANDA),
    gulika: slot(GULIKA),
    abhijit,
  }
}
