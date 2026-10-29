import { BottomSheetModalProvider } from '@gorhom/bottom-sheet'
import { act, fireEvent, screen } from '@testing-library/react-native'

import CalendarScreen from '@/app/(app)/calendar'
import TodayScreen from '@/app/(app)/index'
import JaapScreen from '@/app/(app)/jaap'
import KundliListScreen from '@/app/(app)/kundli'
import MantraScreen from '@/app/(app)/mantra'
import CityScreen from '@/app/city'
import KundliScreen from '@/app/kundli/[id]'
import KundliFormScreen from '@/app/kundli/new'
import MantraDetailScreen from '@/app/mantra/[id]'
import SettingsScreen from '@/app/settings'
import { appReminders } from '@/features/app'
import { useJyotish } from '@/features/jyotish'
import { jaapStreak, MALA, useJaap } from '@/features/puja'

import { renderScreen } from '../render'

const params: { current: Record<string, string> } = { current: {} }

jest.mock('expo-router', () => ({
  router: { push: jest.fn(), navigate: jest.fn(), back: jest.fn(), replace: jest.fn() },
  useLocalSearchParams: () => params.current,
  Redirect: () => null,
  useFocusEffect: jest.fn(),
}))
jest.mock('expo-keep-awake', () => ({ useKeepAwake: jest.fn() }))

const NOON_29_OCT = Date.UTC(2026, 9, 29, 6, 30)

describe('Shubh Din screens', () => {
  beforeAll(() => {
    jest.useFakeTimers({ now: NOON_29_OCT, doNotFake: ['nextTick', 'setImmediate'] })
  })
  afterAll(() => jest.useRealTimers())
  beforeEach(() => {
    params.current = {}
    useJyotish.setState({ cityId: 'delhi', clock: '12', tradition: 'purnimanta', profiles: [] })
    useJaap.setState({ mantraId: 'omNamahShivaya', beads: 0, days: {}, total: 0 })
  })

  it('shows today’s Panchang with muhurats, choghadiya and what is coming', async () => {
    await renderScreen(<TodayScreen />)
    expect(screen.getByTestId('tithi').props.children).toBe('Krishna Chaturthi')
    expect(screen.getByText('Rohini')).toBeTruthy()
    expect(screen.getByText('Rahu Kaal')).toBeTruthy()
    expect(screen.getByText('Choghadiya')).toBeTruthy()
    expect(screen.getAllByText(/Karwa Chauth/).length).toBeGreaterThan(0)
    await act(async () => {
      await fireEvent.press(screen.getByText('Night'))
    })
    expect(screen.getAllByText(/Shubh|Amrit|Char|Labh/).length).toBeGreaterThan(0)
    await act(async () => {
      await fireEvent.press(screen.getByLabelText('›'))
    })
    expect(screen.getByText('Back to today')).toBeTruthy()
  })

  it('opens a day passed from the calendar', async () => {
    params.current = { day: '2026-11-08' }
    await renderScreen(<TodayScreen />)
    expect(screen.getByTestId('tithi').props.children).toBe('Krishna Chaturdashi')
  })

  it('marks festivals on the month grid and explains the picked day', async () => {
    await renderScreen(<CalendarScreen />)
    expect(screen.getByText('October 2026')).toBeTruthy()
    expect(screen.getAllByText('Karwa Chauth').length).toBeGreaterThan(0)
    await act(async () => {
      await fireEvent.press(screen.getByLabelText('›'))
    })
    expect(screen.getByText('November 2026')).toBeTruthy()
    expect(screen.getAllByText(/Diwali/).length).toBeGreaterThan(0)
  })

  it('counts a mala of 108', async () => {
    await renderScreen(<JaapScreen />)
    for (let i = 0; i < MALA + 2; i++) {
      await act(async () => {
        await fireEvent.press(screen.getByTestId('mala'))
      })
    }
    expect(useJaap.getState().beads).toBe(2)
    expect(useJaap.getState().total).toBe(110)
    expect(screen.getByText('1 mala today')).toBeTruthy()
  })

  it('lists mantras by deity and opens the Hanuman Chalisa', async () => {
    await renderScreen(<MantraScreen />)
    await act(async () => {
      await fireEvent.press(screen.getAllByText('Hanuman')[0]!)
    })
    expect(screen.getByText('Hanuman Chalisa')).toBeTruthy()
    params.current = { id: 'hanumanChalisa' }
    await renderScreen(<MantraDetailScreen />)
    expect(screen.getByText('चौपाई')).toBeTruthy()
    expect(screen.getByText(/Goswami Tulsidas/)).toBeTruthy()
  })

  it('makes a kundli and draws the chart, grahas and dasha', async () => {
    await renderScreen(
      <BottomSheetModalProvider>
        <KundliFormScreen />
      </BottomSheetModalProvider>,
    )
    await act(async () => {
      await fireEvent.press(screen.getByTestId('kundli-save'))
    })
    const [profile] = useJyotish.getState().profiles
    expect(profile).toMatchObject({ time: '06:00', cityId: 'delhi' })

    await renderScreen(<KundliListScreen />)
    expect(screen.getByText(/Lagna:/)).toBeTruthy()
    params.current = { id: profile!.id }
    await renderScreen(<KundliScreen />)
    expect(screen.getByText('Lagna chart')).toBeTruthy()
    expect(screen.getByText('Vimshottari dasha')).toBeTruthy()
    expect(screen.getByText('Mangal dosha')).toBeTruthy()
  })

  it('picks a city and the settings show it', async () => {
    await renderScreen(<CityScreen />)
    await act(async () => {
      await fireEvent.press(screen.getByText('Mumbai'))
    })
    expect(useJyotish.getState().cityId).toBe('mumbai')
    await renderScreen(
      <BottomSheetModalProvider>
        <SettingsScreen />
      </BottomSheetModalProvider>,
    )
    expect(screen.getByText('Mumbai')).toBeTruthy()
    await act(async () => {
      await fireEvent.press(screen.getByText('24-hour'))
    })
    expect(useJyotish.getState().clock).toBe('24')
  })

  it('writes a week of morning Panchang reminders and vrat eves', () => {
    const reminders = appReminders(new Date(NOON_29_OCT))
    expect(reminders.filter((r) => r.id.startsWith('morning-'))).toHaveLength(6)
    expect(reminders.some((r) => r.id.startsWith('eve-'))).toBe(true)
    expect(reminders[0]!.body).toMatch(/Sunrise .* Rahu Kaal/)
  })

  it('counts a jaap streak back from today', () => {
    expect(jaapStreak({ '2026-10-29': 3, '2026-10-28': 1, '2026-10-26': 4 }, '2026-10-29')).toBe(2)
    expect(jaapStreak({ '2026-10-28': 1 }, '2026-10-29')).toBe(1)
    expect(jaapStreak({}, '2026-10-29')).toBe(0)
  })
})
