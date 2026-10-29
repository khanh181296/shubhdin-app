import {
  ascendant,
  julianDay,
  moonLongitude,
  norm,
  type Planet,
  planetLongitude,
  rahuLongitude,
  sidereal,
  sunLongitude,
} from './astro'
import type { City } from './cities'
import { NAKSHATRAS } from './panchang'

export const GRAHAS = [
  'sun',
  'moon',
  'mars',
  'mercury',
  'jupiter',
  'venus',
  'saturn',
  'rahu',
  'ketu',
] as const
export type Graha = (typeof GRAHAS)[number]

export const RASHIS = [
  'mesha',
  'vrishabha',
  'mithuna',
  'karka',
  'simha',
  'kanya',
  'tula',
  'vrishchika',
  'dhanu',
  'makara',
  'kumbha',
  'meena',
] as const
export type Rashi = (typeof RASHIS)[number]

/** Lord of each rashi, Mesha first */
export const RASHI_LORD: readonly Graha[] = [
  'mars',
  'venus',
  'mercury',
  'moon',
  'sun',
  'mercury',
  'venus',
  'mars',
  'jupiter',
  'saturn',
  'saturn',
  'jupiter',
]

/** Vimshottari order with each lord's years (120 in all) */
export const DASHA: readonly { lord: Graha; years: number }[] = [
  { lord: 'ketu', years: 7 },
  { lord: 'venus', years: 20 },
  { lord: 'sun', years: 6 },
  { lord: 'moon', years: 10 },
  { lord: 'mars', years: 7 },
  { lord: 'rahu', years: 18 },
  { lord: 'jupiter', years: 16 },
  { lord: 'saturn', years: 19 },
  { lord: 'mercury', years: 17 },
]

export type Position = {
  graha: Graha | 'lagna'
  longitude: number
  rashi: number
  degree: number
  nakshatra: number
  pada: number
  /** Whole-sign house from the lagna, 1–12 */
  house: number
  retrograde: boolean
}

export type Birth = { day: string; time: string; city: City }

export type Kundli = {
  moment: number
  lagna: Position
  grahas: Position[]
  dashas: { lord: Graha; start: number; end: number }[]
  manglik: boolean
}

const YEAR_MS = 365.2425 * 86_400_000
const SPAN = 360 / 27

/** Tropical longitude of a graha at a Julian Day */
function tropical(graha: Graha, jd: number) {
  switch (graha) {
    case 'sun':
      return sunLongitude(jd)
    case 'moon':
      return moonLongitude(jd)
    case 'rahu':
      return rahuLongitude(jd)
    case 'ketu':
      return norm(rahuLongitude(jd) + 180)
    default:
      return planetLongitude(graha as Planet, jd)
  }
}

/** The moment of birth as UTC ms, from local date and clock time in the birth city */
export function birthMoment({ day, time, city }: Birth) {
  const [y = 2000, m = 1, d = 1] = day.split('-').map(Number)
  const [hh = 0, mm = 0] = time.split(':').map(Number)
  return Date.UTC(y, m - 1, d, hh, mm) - city.offset * 60_000
}

function place(
  graha: Position['graha'],
  longitude: number,
  lagnaRashi: number,
  retrograde: boolean,
): Position {
  const rashi = Math.floor(longitude / 30)
  return {
    graha,
    longitude,
    rashi,
    degree: longitude % 30,
    nakshatra: Math.floor(longitude / SPAN),
    pada: Math.floor((longitude % SPAN) / (SPAN / 4)) + 1,
    house: ((rashi - lagnaRashi + 12) % 12) + 1,
    retrograde,
  }
}

/** Vimshottari mahadashas from birth, starting with the balance of the Moon's nakshatra lord */
export function vimshottari(moonSidereal: number, moment: number) {
  const nak = Math.floor(moonSidereal / SPAN)
  const first = nak % 9
  const passed = (moonSidereal % SPAN) / SPAN
  const dashas: { lord: Graha; start: number; end: number }[] = []
  let start = moment - passed * DASHA[first]!.years * YEAR_MS
  for (let i = 0; i < 10; i++) {
    const { lord, years } = DASHA[(first + i) % 9]!
    const end = start + years * YEAR_MS
    dashas.push({ lord, start: Math.max(start, i === 0 ? moment : start), end })
    start = end
  }
  return dashas
}

/** Mars in houses 1, 2, 4, 7, 8 or 12 from the lagna is read as Mangal Dosha */
const MANGLIK_HOUSES = new Set([1, 2, 4, 7, 8, 12])

/** A sidereal (Lahiri) birth chart */
export function kundli(birth: Birth): Kundli {
  const moment = birthMoment(birth)
  const jd = julianDay(new Date(moment))
  const lagnaLon = sidereal(ascendant(jd, birth.city.lat, birth.city.lon), jd)
  const lagnaRashi = Math.floor(lagnaLon / 30)
  const grahas = GRAHAS.map((graha) => {
    const now = sidereal(tropical(graha, jd), jd)
    const later = sidereal(tropical(graha, jd + 1), jd + 1)
    const moving = norm(later - now + 180) - 180
    // The nodes always move backwards; the Sun and Moon never do
    const retrograde =
      graha === 'rahu' || graha === 'ketu'
        ? true
        : graha === 'sun' || graha === 'moon'
          ? false
          : moving < 0
    return place(graha, now, lagnaRashi, retrograde)
  })
  const moon = grahas.find((position) => position.graha === 'moon')!
  const mars = grahas.find((position) => position.graha === 'mars')!
  return {
    moment,
    lagna: place('lagna', lagnaLon, lagnaRashi, false),
    grahas,
    dashas: vimshottari(moon.longitude, moment),
    manglik: MANGLIK_HOUSES.has(mars.house),
  }
}

/** The mahadasha running at `now` */
export const currentDasha = (chart: Kundli, now = Date.now()) =>
  chart.dashas.find((dasha) => dasha.start <= now && now < dasha.end) ?? null

export const nakshatraName = (index: number) => NAKSHATRAS[index]!
