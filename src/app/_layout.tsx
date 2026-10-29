import '@/global.css'
import '@/lib/theme/interop'
import '@/lib/i18n'

import {
  Mukta_400Regular,
  Mukta_500Medium,
  Mukta_600SemiBold,
  Mukta_700Bold,
  Mukta_800ExtraBold,
  useFonts,
} from '@expo-google-fonts/mukta'
import { TiroDevanagariHindi_400Regular } from '@expo-google-fonts/tiro-devanagari-hindi'
import { type Href, router, Stack, useNavigationContainerRef, usePathname } from 'expo-router'
import * as SplashScreen from 'expo-splash-screen'
import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'

import { ErrorFallback } from '@/components/error-fallback'
import { appReminders, useAppStore } from '@/features/app'
import { useJyotish } from '@/features/jyotish'
import { usePremium } from '@/features/premium'
import { initAds, setAdsEnabled } from '@/lib/ads'
import { analytics } from '@/lib/analytics'
import { setupQueryManagers } from '@/lib/api'
import { initFirebase, startPushNotifications } from '@/lib/firebase'
import { initMonitoring, navigationIntegration, wrapRoot } from '@/lib/monitoring'
import { useOtaUpdates } from '@/lib/ota'
import { onReminderOpened, scheduleReminders } from '@/lib/reminders'
import { initSound } from '@/lib/sound'
import { loadColorSchemePreference } from '@/lib/theme'
import { AppProviders } from '@/providers/app-providers'

export const ErrorBoundary = ErrorFallback

export const unstable_settings = { initialRouteName: '(app)' }

initMonitoring()
initFirebase()
void SplashScreen.preventAutoHideAsync()
loadColorSchemePreference()
setupQueryManagers()

function RootLayout() {
  const navigationRef = useNavigationContainerRef()
  const pathname = usePathname()
  const { i18n } = useTranslation()
  const remindersEnabled = useAppStore((state) => state.remindersEnabled)
  const plus = usePremium((state) => state.plus)
  const cityId = useJyotish((state) => state.cityId)
  const clock = useJyotish((state) => state.clock)
  const [fontsLoaded, fontError] = useFonts({
    Mukta_400Regular,
    Mukta_500Medium,
    Mukta_600SemiBold,
    Mukta_700Bold,
    Mukta_800ExtraBold,
    TiroDevanagariHindi_400Regular,
  })
  useOtaUpdates()

  useEffect(() => {
    navigationIntegration.registerNavigationContainer(navigationRef)
  }, [navigationRef])

  useEffect(() => {
    analytics.screen(pathname)
  }, [pathname])

  useEffect(() => {
    if (!fontsLoaded && !fontError) return
    void SplashScreen.hideAsync()
    // Consent form (where required) and the iOS tracking prompt, once the UI is visible
    void initAds()
    void initSound()
  }, [fontsLoaded, fontError])

  useEffect(() => {
    setAdsEnabled(!plus)
  }, [plus])

  // Roll the reminders forward on every start; text follows the language, city and clock
  useEffect(() => {
    if (remindersEnabled) void scheduleReminders(appReminders())
  }, [remindersEnabled, i18n.language, cityId, clock])

  // A tapped reminder or push opens the screen it points to
  useEffect(() => onReminderOpened((url) => router.push(url as Href)), [])
  useEffect(
    () => startPushNotifications(i18n.language, (url) => router.push(url as Href)),
    [i18n.language],
  )

  if (!fontsLoaded && !fontError) return null

  return (
    <AppProviders>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(app)" />
        <Stack.Screen name="settings" />
        <Stack.Screen name="city" options={{ presentation: 'modal' }} />
        <Stack.Screen name="kundli/new" />
        <Stack.Screen name="kundli/[id]" />
        <Stack.Screen name="mantra/[id]" />
        <Stack.Screen name="about" />
        <Stack.Screen name="licenses" />
        <Stack.Screen name="feedback" />
        <Stack.Screen name="legal/[doc]" />
        <Stack.Screen name="welcome" options={{ gestureEnabled: false }} />
        <Stack.Screen name="premium" options={{ presentation: 'modal' }} />
      </Stack>
    </AppProviders>
  )
}

export default wrapRoot(RootLayout)
