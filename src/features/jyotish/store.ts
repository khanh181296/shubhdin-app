import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'

import { zustandStorage } from '@/lib/storage'

import { DEFAULT_CITY } from './cities'

export type Profile = { id: string; name: string; day: string; time: string; cityId: string }

type JyotishState = {
  cityId: string
  /** Month names: purnimanta (most of North India) or amanta (South and West) */
  tradition: 'purnimanta' | 'amanta'
  clock: '12' | '24'
  profiles: Profile[]
  setCity: (cityId: string) => void
  setTradition: (tradition: JyotishState['tradition']) => void
  setClock: (clock: JyotishState['clock']) => void
  saveProfile: (profile: Omit<Profile, 'id'> & { id?: string }) => string
  removeProfile: (id: string) => void
}

export const useJyotish = create<JyotishState>()(
  persist(
    (set) => ({
      cityId: DEFAULT_CITY.id,
      tradition: 'purnimanta',
      clock: '12',
      profiles: [],
      setCity: (cityId) => set({ cityId }),
      setTradition: (tradition) => set({ tradition }),
      setClock: (clock) => set({ clock }),
      saveProfile: ({ id, ...profile }) => {
        const key = id ?? `p${Date.now().toString(36)}`
        set((state) => ({
          profiles: id
            ? state.profiles.map((item) => (item.id === id ? { ...profile, id } : item))
            : [{ ...profile, id: key }, ...state.profiles],
        }))
        return key
      },
      removeProfile: (id) =>
        set((state) => ({ profiles: state.profiles.filter((item) => item.id !== id) })),
    }),
    { name: 'jyotish', storage: createJSONStorage(() => zustandStorage) },
  ),
)

/** The city just picked for a birth place, handed from the city screen back to the form */
export const useCityPick = create<{
  cityId: string | null
  set: (cityId: string | null) => void
}>()((set) => ({ cityId: null, set: (cityId) => set({ cityId }) }))
