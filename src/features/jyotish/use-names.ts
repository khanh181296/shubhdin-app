import { useTranslation } from 'react-i18next'

import type { CalendarEvent } from './calendar'
import { MASAS } from './calendar'
import { cityById } from './cities'
import { RASHIS } from './kundli'
import { TITHIS } from './panchang'
import { useJyotish } from './store'

/** Translation keys built from data (tithi, rashi, festival…) can't be typed statically */
type Translate = (key: string, options?: Record<string, unknown>) => string

/** Names of Panchang elements in the app language */
export function useNames() {
  const { t: typed, i18n } = useTranslation()
  const t = typed as unknown as Translate
  const tithi = (index: number) =>
    `${t(`paksha.${index < 15 ? 'shukla' : 'krishna'}`)} ${t(`tithi.${TITHIS[index]}`)}`
  const rashi = (index: number) => t(`rashi.${RASHIS[index]}`)
  const event = (item: CalendarEvent) => {
    if (item.kind === 'festival') return t(`festival.${item.festival}`)
    if (item.vrat === 'ekadashi' && item.ekadashi) return t(`ekadashi.${item.ekadashi}`)
    if (item.vrat === 'sankranti')
      return t('vrat.sankranti', { rashi: t(`rashiShort.${RASHIS[item.rashi ?? 0]}`) })
    return t(`vrat.${item.vrat}`)
  }
  const about = (item: CalendarEvent) =>
    item.kind === 'festival' ? t(`festivalAbout.${item.festival}`) : t(`vratAbout.${item.vrat}`)
  return {
    t,
    locale: i18n.language === 'hi' ? 'hi-IN' : 'en-IN',
    tithi,
    rashi,
    masa: (index: number) => t(`masa.${MASAS[index]}`),
    event,
    about,
  }
}

/** The chosen city and display preferences */
export function usePlace() {
  const cityId = useJyotish((state) => state.cityId)
  const clock = useJyotish((state) => state.clock)
  const tradition = useJyotish((state) => state.tradition)
  return { city: cityById(cityId), clock, tradition }
}
