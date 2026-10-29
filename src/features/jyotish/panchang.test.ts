import { cityById } from './cities'
import { karanaAt, localDay, panchang } from './panchang'

const delhi = cityById('delhi')
const ist = (ms: number) => new Date(ms + 330 * 60_000).toISOString().slice(11, 16)

describe('panchang', () => {
  it('finds Purnima on the full-moon morning, ending at the full moon', () => {
    // Full moon 2026-10-26 04:12 UTC = 09:42 IST
    const p = panchang('2026-10-26', delhi)
    expect(p.tithi).toMatchObject({ name: 'purnima', paksha: 'shukla' })
    expect(ist(p.tithi.ends)).toMatch(/09:(3\d|4\d|5\d)/)
  })

  it('finds Amavasya on the new-moon morning', () => {
    // New moon 2026-11-09 07:02 UTC = 12:32 IST
    const p = panchang('2026-11-09', delhi)
    expect(p.tithi).toMatchObject({ name: 'amavasya', paksha: 'krishna' })
    expect(ist(p.tithi.ends)).toMatch(/1[12]:\d\d/)
  })

  it('puts Rahu Kaal in the second eighth of a Monday', () => {
    const p = panchang('2026-11-02', delhi)
    expect(p.vara).toBe(1)
    const eighth = (p.sunset! - p.sunrise!) / 8
    expect(p.rahuKaal!.start - p.sunrise!).toBeCloseTo(eighth, -3)
    expect(p.abhijit).not.toBeNull()
  })

  it('skips Abhijit on Wednesdays', () => {
    expect(panchang('2026-11-04', delhi).abhijit).toBeNull()
  })

  it('moves forward a nakshatra about every day and ends each in the future', () => {
    const a = panchang('2026-10-29', delhi)
    const b = panchang('2026-10-30', delhi)
    expect([1, 2]).toContain((b.nakshatra.index - a.nakshatra.index + 27) % 27)
    for (const end of [a.tithi.ends, a.nakshatra.ends, a.yoga.ends, a.karana.ends]) {
      expect(end).toBeGreaterThan(a.sunrise!)
      expect(end - a.sunrise!).toBeLessThan(2 * 86_400_000)
    }
  })

  it('names karanas in their fixed order', () => {
    expect(karanaAt(0)).toBe('kimstughna')
    expect(karanaAt(1)).toBe('bava')
    expect(karanaAt(7)).toBe('vishti')
    expect(karanaAt(8)).toBe('bava')
    expect(karanaAt(57)).toBe('shakuni')
    expect(karanaAt(59)).toBe('naga')
  })

  it('reads local days in the city', () => {
    expect(localDay(Date.UTC(2026, 9, 28, 20, 0), delhi)).toBe('2026-10-29')
  })
})
