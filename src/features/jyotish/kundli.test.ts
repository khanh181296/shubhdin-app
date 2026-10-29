import { cityById } from './cities'
import { birthMoment, currentDasha, DASHA, kundli, vimshottari } from './kundli'

const delhi = cityById('delhi')

describe('kundli', () => {
  it('turns local birth time into UTC', () => {
    expect(
      new Date(birthMoment({ day: '1990-01-15', time: '06:30', city: delhi })).toISOString(),
    ).toBe('1990-01-15T01:00:00.000Z')
  })

  it('places all nine grahas and the lagna with whole-sign houses', () => {
    const chart = kundli({ day: '1990-01-15', time: '06:30', city: delhi })
    expect(chart.grahas).toHaveLength(9)
    for (const position of [chart.lagna, ...chart.grahas]) {
      expect(position.rashi).toBeGreaterThanOrEqual(0)
      expect(position.rashi).toBeLessThan(12)
      expect(position.house).toBeGreaterThanOrEqual(1)
      expect(position.house).toBeLessThanOrEqual(12)
      expect(position.pada).toBeGreaterThanOrEqual(1)
      expect(position.pada).toBeLessThanOrEqual(4)
    }
    expect(chart.lagna.house).toBe(1)
    // Sidereal Sun in mid-January sits in Makara (Capricorn), index 9
    expect(chart.grahas.find((p) => p.graha === 'sun')!.rashi).toBe(9)
    // Rahu and Ketu are always opposite and retrograde
    const rahu = chart.grahas.find((p) => p.graha === 'rahu')!
    const ketu = chart.grahas.find((p) => p.graha === 'ketu')!
    expect(Math.abs(((ketu.longitude - rahu.longitude + 360) % 360) - 180)).toBeLessThan(0.001)
    expect(rahu.retrograde && ketu.retrograde).toBe(true)
    // Just before sunrise the Sun is still rising, a sign at most ahead of the lagna
    expect([1, 2]).toContain(chart.grahas.find((p) => p.graha === 'sun')!.house)
  })

  it('runs Vimshottari dashas from the nakshatra lord in order', () => {
    // Moon at 0° Ashwini: a full 7 years of Ketu, then Venus 20
    const dashas = vimshottari(0, 0)
    expect(dashas[0]).toMatchObject({ lord: 'ketu' })
    expect(dashas[1]!.lord).toBe('venus')
    expect(Math.round((dashas[0]!.end - dashas[0]!.start) / (365.2425 * 86_400_000))).toBe(7)
    expect(DASHA.reduce((sum, d) => sum + d.years, 0)).toBe(120)
    // Halfway through Bharani (Venus) leaves 10 of Venus's 20 years
    const half = vimshottari(13.333 + 6.667, 0)
    expect(half[0]!.lord).toBe('venus')
    expect(Math.round((half[0]!.end - half[0]!.start) / (365.2425 * 86_400_000))).toBe(10)
  })

  it('finds the running mahadasha', () => {
    const chart = kundli({ day: '1990-01-15', time: '06:30', city: delhi })
    expect(currentDasha(chart, Date.UTC(2026, 9, 29))).not.toBeNull()
  })
})
