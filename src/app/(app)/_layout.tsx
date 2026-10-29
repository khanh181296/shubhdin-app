import { Redirect, Tabs } from 'expo-router'
import { useTranslation } from 'react-i18next'

import { ToranTabBar } from '@/components/navigation/toran-tab-bar'
import { useAppStore } from '@/features/app'

export default function AppLayout() {
  const { t } = useTranslation()
  const onboarded = useAppStore((state) => state.onboarded)

  if (!onboarded) return <Redirect href="/welcome" />

  return (
    <Tabs tabBar={(props) => <ToranTabBar {...props} />} screenOptions={{ headerShown: false }}>
      <Tabs.Screen
        name="index"
        options={{ title: t('tabs.home'), tabBarButtonTestID: 'tab-home' }}
      />
      <Tabs.Screen name="calendar" options={{ title: t('tabs.calendar') }} />
      <Tabs.Screen name="jaap" options={{ title: t('tabs.jaap') }} />
      <Tabs.Screen name="kundli" options={{ title: t('tabs.kundli') }} />
      <Tabs.Screen name="mantra" options={{ title: t('tabs.mantra') }} />
    </Tabs>
  )
}
