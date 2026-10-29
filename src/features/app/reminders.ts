import { BRAND } from '@/brand'
import {
  calendar,
  cityById,
  formatTime,
  localDay,
  NAKSHATRAS,
  panchang,
  RASHIS,
  TITHIS,
  useJyotish,
} from '@/features/jyotish'
import { i18n } from '@/lib/i18n'
import type { Reminder } from '@/lib/reminders'

const t = i18n.t.bind(i18n) as unknown as (key: string, options?: Record<string, unknown>) => string

const at = (base: Date, dayOffset: number, hours: number, minutes: number) => {
  const date = new Date(base)
  date.setDate(base.getDate() + dayOffset)
  date.setHours(hours, minutes, 0, 0)
  return date
}

/**
 * The next week of reminders in the app language: each morning the day's tithi, nakshatra,
 * sunrise and Rahu Kaal, and at 19:00 the evening before a vrat or festival.
 */
export function appReminders(now = new Date()): Reminder[] {
  const { cityId, clock } = useJyotish.getState()
  const city = cityById(cityId)
  const [hours = 6, minutes = 30] = (BRAND.reminderTimes[0] ?? '06:30').split(':').map(Number)
  const reminders: Reminder[] = []
  for (let offset = 0; offset < 7; offset++) {
    const date = at(now, offset, hours, minutes)
    if (date <= now) continue
    const day = localDay(date.getTime(), city)
    const p = panchang(day, city)
    const tithi = `${t(`paksha.${p.tithi.paksha}`)} ${t(`tithi.${TITHIS[p.tithi.index]}`)}`
    reminders.push({
      id: `morning-${day}`,
      date,
      title: t('reminders.morning', {
        tithi,
        nakshatra: t(`nakshatra.${NAKSHATRAS[p.nakshatra.index]}`),
      }),
      body: t('reminders.morningBody', {
        sunrise: p.sunrise ? formatTime(p.sunrise, city, clock) : '—',
        rahu: p.rahuKaal
          ? `${formatTime(p.rahuKaal.start, city, clock)}–${formatTime(p.rahuKaal.end, city, clock)}`
          : '—',
      }),
      url: '/',
    })
  }
  const first = localDay(now.getTime(), city)
  calendar(first, 8, city).forEach((entry, index) => {
    if (entry.events.length === 0 || index === 0) return
    const date = at(now, index - 1, 19, 0)
    if (date <= now) return
    const names = entry.events.map((item) => {
      if (item.kind === 'festival') return t(`festival.${item.festival}`)
      if (item.vrat === 'ekadashi' && item.ekadashi) return t(`ekadashi.${item.ekadashi}`)
      if (item.vrat === 'sankranti')
        return t('vrat.sankranti', { rashi: t(`rashiShort.${RASHIS[item.rashi ?? 0]}`) })
      return t(`vrat.${item.vrat}`)
    })
    reminders.push({
      id: `eve-${entry.day}`,
      date,
      title: t('reminders.eve', { name: names.join(' · ') }),
      body: t('reminders.eveBody'),
      url: `/?day=${entry.day}`,
    })
  })
  return reminders
}
