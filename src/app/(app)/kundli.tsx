import { router } from 'expo-router'
import { ChevronRight, Plus } from 'lucide-react-native'
import { useMemo } from 'react'
import { Pressable, ScrollView, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'

import { Button, Icon, Text } from '@/components/ui'
import {
  cityById,
  formatDay,
  kundli,
  Rangoli,
  RASHIS,
  useJyotish,
  useNames,
} from '@/features/jyotish'

export default function KundliListScreen() {
  const { t, locale } = useNames()
  const profiles = useJyotish((state) => state.profiles)
  const charts = useMemo(
    () =>
      profiles.map((profile) => ({
        profile,
        chart: kundli({ day: profile.day, time: profile.time, city: cityById(profile.cityId) }),
      })),
    [profiles],
  )

  return (
    <SafeAreaView edges={['top', 'left', 'right']} className="flex-1 bg-background">
      <ScrollView contentContainerClassName="gap-4 px-4 pb-10 pt-3">
        <View className="flex-row items-center justify-between">
          <Text variant="h1">{t('kundli.title')}</Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t('kundli.add')}
            testID="kundli-add"
            onPress={() => router.push('/kundli/new')}
            className="size-10 items-center justify-center rounded-full bg-primary active:scale-90"
          >
            <Icon as={Plus} size={20} color="primary-foreground" />
          </Pressable>
        </View>
        <Text tone="muted">{t('kundli.hint')}</Text>

        {charts.length === 0 ? (
          <View className="items-center gap-4 rounded-3xl border border-dashed border-input bg-card px-6 py-10">
            <Rangoli size={110} />
            <Text className="text-center" tone="muted">
              {t('kundli.empty')}
            </Text>
            <Button label={t('kundli.make')} onPress={() => router.push('/kundli/new')} />
          </View>
        ) : (
          charts.map(({ profile, chart }) => {
            const moon = chart.grahas.find((p) => p.graha === 'moon')!
            return (
              <Pressable
                key={profile.id}
                accessibilityRole="button"
                onPress={() =>
                  router.push({ pathname: '/kundli/[id]', params: { id: profile.id } })
                }
                className="flex-row items-center gap-3 rounded-2xl border border-border bg-card p-4 active:opacity-80"
              >
                <View className="size-12 items-center justify-center rounded-full bg-kumkum">
                  <Text className="font-display text-xl text-white">
                    {profile.name.trim().charAt(0).toUpperCase() || '॰'}
                  </Text>
                </View>
                <View className="flex-1">
                  <Text className="font-sans-bold text-base" numberOfLines={1}>
                    {profile.name}
                  </Text>
                  <Text variant="caption" tone="muted" numberOfLines={1}>
                    {formatDay(profile.day, locale, { weekday: undefined, month: 'short' })} ·{' '}
                    {profile.time} · {cityById(profile.cityId).name}
                  </Text>
                  <Text variant="caption" tone="primary" numberOfLines={1}>
                    {t('kundli.lagna')}: {t(`rashiShort.${RASHIS[chart.lagna.rashi]}`)} ·{' '}
                    {t('kundli.rashi')}: {t(`rashiShort.${RASHIS[moon.rashi]}`)}
                  </Text>
                </View>
                <Icon as={ChevronRight} size={18} color="muted-foreground" />
              </Pressable>
            )
          })
        )}
        <Text variant="caption" tone="muted" className="px-1">
          {t('kundli.disclaimer')}
        </Text>
      </ScrollView>
    </SafeAreaView>
  )
}
