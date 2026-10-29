import {
  calendar,
  choghadiyas,
  dayTimes,
  festivalsBetween,
  lunarMonth,
  MASAS,
  purnimantaIndex,
  vikramSamvat,
} from './calendar'
import { cityById } from './cities'

const delhi = cityById('delhi')
const at = (iso: string) => Date.parse(iso)

describe('lunar months', () => {
  it('names amanta months by the sign the Sun enters', () => {
    expect(MASAS[lunarMonth(at('2026-11-08T12:00:00Z')).index]).toBe('ashwin')
    expect(MASAS[lunarMonth(at('2026-11-12T12:00:00Z')).index]).toBe('kartika')
    expect(MASAS[lunarMonth(at('2026-04-01T12:00:00Z')).index]).toBe('chaitra')
  })

  it('finds the adhika Jyeshtha of 2026', () => {
    const month = lunarMonth(at('2026-06-01T12:00:00Z'))
    expect(month).toMatchObject({ index: 2, adhika: true })
    expect(lunarMonth(at('2026-06-25T12:00:00Z'))).toMatchObject({ index: 2, adhika: false })
  })

  it('moves the dark half to the next month in purnimanta', () => {
    const month = lunarMonth(at('2026-11-05T12:00:00Z'))
    expect(MASAS[purnimantaIndex(month, 20)]).toBe('kartika')
    expect(MASAS[purnimantaIndex(month, 5)]).toBe('ashwin')
  })

  it('counts Vikram Samvat from Chaitra', () => {
    expect(vikramSamvat(at('2026-10-30T06:00:00Z'))).toBe(2083)
    expect(vikramSamvat(at('2026-02-01T06:00:00Z'))).toBe(2082)
  })
})

describe('festivals', () => {
  const year = festivalsBetween('2026-01-01', 365, delhi)
  const on = (festival: string) =>
    year.filter((entry) => entry.festival === festival).map((entry) => entry.day)

  it.each([
    ['makarSankranti', '2026-01-14'],
    ['mahaShivratri', '2026-02-15'],
    ['holi', '2026-03-04'],
    ['rakshaBandhan', '2026-08-28'],
    ['janmashtami', '2026-09-04'],
    ['ganeshChaturthi', '2026-09-14'],
    ['navratri', '2026-10-11'],
    ['dussehra', '2026-10-20'],
    ['diwali', '2026-11-08'],
  ])('%s falls on %s', (festival, day) => {
    expect(on(festival)).toEqual([day])
  })
})

describe('vrat calendar', () => {
  it('marks two Ekadashis a month with their names', () => {
    const month = calendar('2026-11-01', 30, delhi)
    const ekadashis = month.flatMap((day) =>
      day.events.filter((event) => event.kind === 'vrat' && event.vrat === 'ekadashi'),
    )
    expect(ekadashis).toHaveLength(2)
    expect(ekadashis.map((event) => (event.kind === 'vrat' ? event.ekadashi : ''))).toContain(
      'devutthana',
    )
  })

  it('finds Purnima and the Sun entering Vrishchika in November 2026', () => {
    const month = calendar('2026-11-01', 30, delhi)
    const kinds = month.flatMap((day) =>
      day.events.map((event) => (event.kind === 'vrat' ? event.vrat : '')),
    )
    expect(kinds).toContain('purnima')
    expect(kinds).toContain('amavasya')
    expect(kinds).toContain('sankranti')
    expect(kinds.filter((kind) => kind === 'pradosh')).toHaveLength(2)
  })
})

describe('choghadiya', () => {
  it('starts Sunday with Udveg by day and Shubh by night', () => {
    const slots = choghadiyas(dayTimes('2026-11-01', delhi), 0)
    expect(slots).toHaveLength(16)
    expect(slots[0]!.name).toBe('udveg')
    expect(slots[7]!.name).toBe('udveg')
    expect(slots[8]!.name).toBe('shubh')
    expect(slots[9]!.name).toBe('amrit')
  })

  it('starts Tuesday night with Kaal', () => {
    expect(choghadiyas(dayTimes('2026-11-03', delhi), 2)[8]!.name).toBe('kaal')
  })
})
