import { useEffect, useState } from 'react'
import { AppState } from 'react-native'

import type { City } from './cities'
import { localDay } from './panchang'

/** The current time, ticking once a minute and again whenever the app comes back */
export function useNow(intervalMs = 60_000) {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), intervalMs)
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') setNow(Date.now())
    })
    return () => {
      clearInterval(id)
      subscription.remove()
    }
  }, [intervalMs])
  return now
}

/** Today's date in the chosen city */
export function useCityDay(city: City) {
  return localDay(useNow(), city)
}
