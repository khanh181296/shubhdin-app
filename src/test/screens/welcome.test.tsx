import { act, fireEvent, screen } from '@testing-library/react-native'

import WelcomeScreen from '@/app/welcome'
import { BRAND } from '@/brand'
import { useAppStore } from '@/features/app'

import { renderScreen } from '../render'

describe('WelcomeScreen', () => {
  beforeEach(() => useAppStore.setState({ onboarded: false }))

  it('greets with the app name and marks the user onboarded', async () => {
    await renderScreen(<WelcomeScreen />)
    expect(screen.getByText(`Namaste, welcome to ${BRAND.name}`)).toBeTruthy()
    await act(async () => {
      await fireEvent.press(screen.getByTestId('welcome-next'))
    })
    expect(useAppStore.getState().onboarded).toBe(true)
  })
})
