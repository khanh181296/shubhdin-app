import {
  ascendant,
  julianDay,
  moonLongitude,
  norm,
  planetLongitude,
  sidereal,
  sunLongitude,
  sunTimes,
} from './astro'

const at = (iso: string) => julianDay(new Date(iso))
const elongation = (iso: string) => norm(moonLongitude(at(iso)) - sunLongitude(at(iso)))

describe('astronomy', () => {
  it('puts the Sun at the equinox and solstice', () => {
    const equinox = sunLongitude(at('2026-03-20T14:46:00Z'))
    expect(Math.min(equinox, 360 - equinox)).toBeLessThan(0.05)
    expect(Math.abs(sunLongitude(at('2026-06-21T08:24:00Z')) - 90)).toBeLessThan(0.05)
  })

  it('matches the Meeus Moon example and real full and new moons', () => {
    // Meeus example 47.a: 1992 April 12, 0h TD → λ = 133.162°
    expect(Math.abs(moonLongitude(2448724.5) - 133.162)).toBeLessThan(0.1)
    // Full moon 2026-10-26 04:12 UTC, new moon 2026-11-09 07:02 UTC
    expect(Math.abs(elongation('2026-10-26T04:12:00Z') - 180)).toBeLessThan(0.5)
    const nm = elongation('2026-11-09T07:02:00Z')
    expect(Math.min(nm, 360 - nm)).toBeLessThan(0.5)
  })

  it('places the slow planets within a degree of the ephemeris', () => {
    // 2000-01-01 0h UT, geocentric tropical: Jupiter ≈ 25.2°, Saturn ≈ 40.4°
    expect(Math.abs(planetLongitude('jupiter', at('2000-01-01T00:00:00Z')) - 25.2)).toBeLessThan(1)
    expect(Math.abs(planetLongitude('saturn', at('2000-01-01T00:00:00Z')) - 40.4)).toBeLessThan(1)
  })

  it('gives Delhi sunrise and sunset close to the almanac', () => {
    // New Delhi, 2026-06-21: sunrise about 05:24, sunset about 19:22 IST
    const times = sunTimes(new Date('2026-06-21T06:30:00Z'), 28.6139, 77.209)!
    const ist = (ms: number) => new Date(ms + 330 * 60_000).toISOString().slice(11, 16)
    expect(ist(times.rise)).toMatch(/05:2[0-8]/)
    expect(ist(times.set)).toMatch(/19:(1[6-9]|2[0-6])/)
  })

  it('has the Sun on the ascendant at sunrise', () => {
    const times = sunTimes(new Date('2026-06-21T06:30:00Z'), 28.6139, 77.209)!
    const jd = julianDay(new Date(times.rise))
    const gap = Math.abs(norm(ascendant(jd, 28.6139, 77.209) - sunLongitude(jd) + 180) - 180)
    expect(gap).toBeLessThan(2)
  })

  it('turns tropical into sidereal and gives an ascendant in range', () => {
    expect(sidereal(30, at('2000-01-01T12:00:00Z'))).toBeCloseTo(6.147, 1)
    const asc = ascendant(at('2026-10-29T00:30:00Z'), 28.6, 77.2)
    expect(asc).toBeGreaterThanOrEqual(0)
    expect(asc).toBeLessThan(360)
  })
})
