/**
 * Positional astronomy for Jyotish, computed on the device.
 *
 * Sun: Meeus, Astronomical Algorithms ch. 25 (about 0.01°).
 * Moon: Meeus ch. 47, the 35 largest longitude terms (about 0.05°).
 * Planets: JPL/Standish Keplerian elements, valid 1800–2050 (a few arcminutes).
 * Sidereal (nirayana) positions use the Lahiri ayanamsa.
 */

const RAD = Math.PI / 180
const sin = (deg: number) => Math.sin(deg * RAD)
const cos = (deg: number) => Math.cos(deg * RAD)

/** Wrap an angle into 0 ≤ x < 360 */
export const norm = (deg: number) => ((deg % 360) + 360) % 360

/** Julian Day for a moment (UTC) */
export const julianDay = (date: Date) => date.getTime() / 86_400_000 + 2440587.5

/** Julian centuries since J2000.0 */
export const centuries = (jd: number) => (jd - 2451545) / 36525

/** Lahiri (Chitrapaksha) ayanamsa in degrees: 23°51′ at J2000, precessing ~50.29″ a year */
export const ayanamsa = (jd: number) => 23.853 + 1.3969 * centuries(jd)

/** Mean obliquity of the ecliptic */
export const obliquity = (jd: number) => 23.4392911 - 0.0130042 * centuries(jd)

/** Apparent tropical longitude of the Sun */
export function sunLongitude(jd: number) {
  const t = centuries(jd)
  const l0 = 280.46646 + 36000.76983 * t + 0.0003032 * t * t
  const m = 357.52911 + 35999.05029 * t - 0.0001537 * t * t
  const c =
    (1.914602 - 0.004817 * t - 0.000014 * t * t) * sin(m) +
    (0.019993 - 0.000101 * t) * sin(2 * m) +
    0.000289 * sin(3 * m)
  const omega = 125.04 - 1934.136 * t
  return norm(l0 + c - 0.00569 - 0.00478 * sin(omega))
}

/** [D, M, M′, F, coefficient in 1e-6°] — Meeus table 47.A, largest terms */
const MOON_TERMS: [number, number, number, number, number][] = [
  [0, 0, 1, 0, 6288774],
  [2, 0, -1, 0, 1274027],
  [2, 0, 0, 0, 658314],
  [0, 0, 2, 0, 213618],
  [0, 1, 0, 0, -185116],
  [0, 0, 0, 2, -114332],
  [2, 0, -2, 0, 58793],
  [2, -1, -1, 0, 57066],
  [2, 0, 1, 0, 53322],
  [2, -1, 0, 0, 45758],
  [0, 1, -1, 0, -40923],
  [1, 0, 0, 0, -34720],
  [0, 1, 1, 0, -30383],
  [2, 0, 0, -2, 15327],
  [0, 0, 1, 2, -12528],
  [0, 0, 1, -2, 10980],
  [4, 0, -1, 0, 10675],
  [0, 0, 3, 0, 10034],
  [4, 0, -2, 0, 8548],
  [2, 1, -1, 0, -7888],
  [2, 1, 0, 0, -6766],
  [1, 0, -1, 0, -5163],
  [1, 1, 0, 0, 4987],
  [2, -1, 1, 0, 4036],
  [2, 0, 2, 0, 3994],
  [4, 0, 0, 0, 3861],
  [2, 0, -3, 0, 3665],
  [0, 1, -2, 0, -2689],
  [2, 0, -1, 2, -2602],
  [2, -1, -2, 0, 2390],
  [1, 0, 1, 0, -2348],
  [2, -2, 0, 0, 2236],
  [0, 1, 2, 0, -2120],
  [0, 2, 0, 0, -2069],
  [2, -2, -1, 0, 2048],
]

/** Apparent tropical longitude of the Moon */
export function moonLongitude(jd: number) {
  const t = centuries(jd)
  const lp = 218.3164477 + 481267.88123421 * t
  const d = 297.8501921 + 445267.1114034 * t
  const m = 357.5291092 + 35999.0502909 * t
  const mp = 134.9633964 + 477198.8675055 * t
  const f = 93.272095 + 483202.0175233 * t
  const e = 1 - 0.002516 * t
  let sum = 0
  for (const [cd, cm, cmp, cf, coeff] of MOON_TERMS) {
    const factor = Math.abs(cm) === 1 ? e : Math.abs(cm) === 2 ? e * e : 1
    sum += coeff * factor * sin(cd * d + cm * m + cmp * mp + cf * f)
  }
  const a1 = 119.75 + 131.849 * t
  const a2 = 53.09 + 479264.29 * t
  sum += 3958 * sin(a1) + 1962 * sin(lp - f) + 318 * sin(a2)
  const omega = 125.04 - 1934.136 * t
  return norm(lp + sum / 1e6 - 0.00478 * sin(omega))
}

/** Mean lunar node (Rahu); Ketu is opposite */
export const rahuLongitude = (jd: number) => norm(125.04452 - 1934.136261 * centuries(jd))

type Elements = { a: number[]; e: number[]; i: number[]; l: number[]; w: number[]; o: number[] }

/** Keplerian elements and rates per century (JPL, J2000 ecliptic), 1800–2050 */
const ELEMENTS: Record<'mercury' | 'venus' | 'earth' | 'mars' | 'jupiter' | 'saturn', Elements> = {
  mercury: {
    a: [0.38709927, 0.00000037],
    e: [0.20563593, 0.00001906],
    i: [7.00497902, -0.00594749],
    l: [252.2503235, 149472.67411175],
    w: [77.45779628, 0.16047689],
    o: [48.33076593, -0.12534081],
  },
  venus: {
    a: [0.72333566, 0.0000039],
    e: [0.00677672, -0.00004107],
    i: [3.39467605, -0.0007889],
    l: [181.9790995, 58517.81538729],
    w: [131.60246718, 0.00268329],
    o: [76.67984255, -0.27769418],
  },
  earth: {
    a: [1.00000261, 0.00000562],
    e: [0.01671123, -0.00004392],
    i: [-0.00001531, -0.01294668],
    l: [100.46457166, 35999.37244981],
    w: [102.93768193, 0.32327364],
    o: [0, 0],
  },
  mars: {
    a: [1.52371034, 0.00001847],
    e: [0.0933941, 0.00007882],
    i: [1.84969142, -0.00813131],
    l: [-4.55343205, 19140.30268499],
    w: [-23.94362959, 0.44441088],
    o: [49.55953891, -0.29257343],
  },
  jupiter: {
    a: [5.202887, -0.00011607],
    e: [0.04838624, -0.00013253],
    i: [1.30439695, -0.00183714],
    l: [34.39644051, 3034.74612775],
    w: [14.72847983, 0.21252668],
    o: [100.47390909, 0.20469106],
  },
  saturn: {
    a: [9.53667594, -0.0012506],
    e: [0.05386179, -0.00050991],
    i: [2.48599187, 0.00193609],
    l: [49.95424423, 1222.49362201],
    w: [92.59887831, -0.41897216],
    o: [113.66242448, -0.28867794],
  },
}

/** Heliocentric ecliptic position (J2000 frame) of a planet, in AU */
function heliocentric(planet: keyof typeof ELEMENTS, t: number) {
  const el = ELEMENTS[planet]
  const at = (pair: number[]) => pair[0]! + pair[1]! * t
  const a = at(el.a)
  const e = at(el.e)
  const i = at(el.i)
  const l = at(el.l)
  const w = at(el.w)
  const o = at(el.o)
  const omega = w - o
  const m = norm(l - w) * RAD
  let big = m + e * Math.sin(m)
  for (let k = 0; k < 8; k++) big -= (big - e * Math.sin(big) - m) / (1 - e * Math.cos(big))
  const xp = a * (Math.cos(big) - e)
  const yp = a * Math.sqrt(1 - e * e) * Math.sin(big)
  const x =
    (cos(omega) * cos(o) - sin(omega) * sin(o) * cos(i)) * xp +
    (-sin(omega) * cos(o) - cos(omega) * sin(o) * cos(i)) * yp
  const y =
    (cos(omega) * sin(o) + sin(omega) * cos(o) * cos(i)) * xp +
    (-sin(omega) * sin(o) + cos(omega) * cos(o) * cos(i)) * yp
  return { x, y }
}

export type Planet = 'mercury' | 'venus' | 'mars' | 'jupiter' | 'saturn'

/** Geocentric tropical longitude of a planet (of date) */
export function planetLongitude(planet: Planet, jd: number) {
  const t = centuries(jd)
  const p = heliocentric(planet, t)
  const earth = heliocentric('earth', t)
  const lon = Math.atan2(p.y - earth.y, p.x - earth.x) / RAD
  // J2000 frame → equinox of date
  return norm(lon + 1.3969713 * t)
}

/** Ascendant (tropical) for a moment and place; east longitude positive */
export function ascendant(jd: number, latitude: number, longitude: number) {
  const t = centuries(jd)
  const gmst = norm(280.46061837 + 360.98564736629 * (jd - 2451545) + 0.000387933 * t * t)
  const ramc = norm(gmst + longitude)
  const eps = obliquity(jd)
  const asc =
    Math.atan2(cos(ramc), -(sin(ramc) * cos(eps) + Math.tan(latitude * RAD) * sin(eps))) / RAD
  return norm(asc)
}

/** Sidereal (nirayana) longitude from a tropical one */
export const sidereal = (tropical: number, jd: number) => norm(tropical - ayanamsa(jd))

/**
 * Sunrise and sunset (UTC ms) for the civil day that contains `noonUtc`, using the NOAA
 * method with the Sun 0.833° below the horizon. Returns null in polar day or night.
 */
export function sunTimes(noonUtc: Date, latitude: number, longitude: number) {
  const jd = julianDay(noonUtc)
  const t = centuries(jd)
  const lambda = sunLongitude(jd)
  const eps = obliquity(jd)
  const decl = Math.asin(sin(eps) * sin(lambda)) / RAD
  const ra = norm(Math.atan2(cos(eps) * sin(lambda), cos(lambda)) / RAD)
  const l0 = norm(280.46646 + 36000.76983 * t)
  let eq = l0 - 0.0057183 - ra
  if (eq > 180) eq -= 360
  if (eq < -180) eq += 360
  const eqMinutes = eq * 4
  const cosH = (cos(90.833) - sin(latitude) * sin(decl)) / (cos(latitude) * cos(decl))
  if (cosH > 1 || cosH < -1) return null
  const h = Math.acos(cosH) / RAD
  const midnight = Date.UTC(noonUtc.getUTCFullYear(), noonUtc.getUTCMonth(), noonUtc.getUTCDate())
  const rise = midnight + (720 - 4 * (longitude + h) - eqMinutes) * 60_000
  const set = midnight + (720 - 4 * (longitude - h) - eqMinutes) * 60_000
  return { rise, set }
}
