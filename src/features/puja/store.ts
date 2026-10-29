import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'

import { zustandStorage } from '@/lib/storage'

export const MALA = 108

type JaapState = {
  mantraId: string
  /** Beads counted on the current mala */
  beads: number
  /** Full count per local day, YYYY-MM-DD */
  days: Record<string, number>
  total: number
  setMantra: (mantraId: string) => void
  /** Count one bead; returns true when it completes a mala */
  count: (day: string) => boolean
  resetMala: () => void
}

export const useJaap = create<JaapState>()(
  persist(
    (set, get) => ({
      mantraId: 'omNamahShivaya',
      beads: 0,
      days: {},
      total: 0,
      setMantra: (mantraId) => set({ mantraId, beads: 0 }),
      count: (day) => {
        const beads = get().beads + 1
        const done = beads >= MALA
        set((state) => ({
          beads: done ? 0 : beads,
          total: state.total + 1,
          days: { ...state.days, [day]: (state.days[day] ?? 0) + 1 },
        }))
        return done
      },
      resetMala: () => set({ beads: 0 }),
    }),
    { name: 'jaap', storage: createJSONStorage(() => zustandStorage) },
  ),
)

/** Days in a row with any jaap, ending today or yesterday */
export function jaapStreak(days: Record<string, number>, today: string) {
  const shift = (day: string, n: number) => {
    const [y = 2000, m = 1, d = 1] = day.split('-').map(Number)
    return new Date(Date.UTC(y, m - 1, d + n)).toISOString().slice(0, 10)
  }
  let cursor = days[today] ? today : shift(today, -1)
  let streak = 0
  while (days[cursor]) {
    streak++
    cursor = shift(cursor, -1)
  }
  return streak
}
