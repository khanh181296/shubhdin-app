import { Redirect, router, useLocalSearchParams } from 'expo-router'
import { Pencil, Share2, Trash2 } from 'lucide-react-native'
import { useMemo, useState } from 'react'
import { Pressable, View } from 'react-native'

import { BRAND } from '@/brand'
import { dialog } from '@/components/feedback'
import { SubScreen } from '@/components/layout/sub-screen'
import { Icon, Text } from '@/components/ui'
import {
  cityById,
  currentDasha,
  DASHA,
  formatDay,
  formatDegree,
  kundli,
  NAKSHATRAS,
  NorthChart,
  RASHI_LORD,
  RASHIS,
  Section,
  useJyotish,
  useNames,
} from '@/features/jyotish'
import { shareText } from '@/lib/share'
import { cn } from '@/lib/utils'

export default function KundliScreen() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const { t, locale } = useNames()
  const profile = useJyotish((state) => state.profiles.find((p) => p.id === id))
  const [width, setWidth] = useState(0)
  const chart = useMemo(
    () =>
      profile
        ? kundli({ day: profile.day, time: profile.time, city: cityById(profile.cityId) })
        : null,
    [profile],
  )
  if (!profile || !chart) return <Redirect href="/kundli" />

  const moon = chart.grahas.find((p) => p.graha === 'moon')!
  const mars = chart.grahas.find((p) => p.graha === 'mars')!
  const nakshatra = NAKSHATRAS[moon.nakshatra]!
  const running = currentDasha(chart)
  const year = (ms: number) =>
    new Date(ms).toLocaleDateString(locale, { month: 'short', year: 'numeric' })
  const rashiName = (index: number) => t(`rashiShort.${RASHIS[index]}`)

  const share = () =>
    void shareText(
      t('kundli.share', {
        name: profile.name,
        lagna: rashiName(chart.lagna.rashi),
        rashi: rashiName(moon.rashi),
        nakshatra: t(`nakshatra.${nakshatra}`),
        app: BRAND.name,
      }),
    )

  const remove = async () => {
    const ok = await dialog.confirm({
      title: t('kundli.deleteConfirm'),
      confirmLabel: t('common.delete'),
      destructive: true,
    })
    if (!ok) return
    useJyotish.getState().removeProfile(profile.id)
    router.back()
  }

  const summary = [
    {
      label: t('kundli.lagna'),
      value: rashiName(chart.lagna.rashi),
      sub: formatDegree(chart.lagna.degree),
    },
    {
      label: t('kundli.rashi'),
      value: rashiName(moon.rashi),
      sub: t('kundli.lord', { lord: t(`graha.${RASHI_LORD[moon.rashi]}`) }),
    },
    {
      label: t('kundli.nakshatra'),
      value: t(`nakshatra.${nakshatra}`),
      sub: t('today.pada', { pada: moon.pada }),
    },
  ]

  return (
    <SubScreen title={profile.name}>
      <View className="flex-row items-center gap-2">
        <Text tone="muted" className="flex-1" numberOfLines={2}>
          {formatDay(profile.day, locale)} · {profile.time} · {cityById(profile.cityId).name}
        </Text>
        {[
          {
            icon: Pencil,
            label: t('common.edit'),
            onPress: () => router.push({ pathname: '/kundli/new', params: { id: profile.id } }),
          },
          { icon: Share2, label: t('common.share'), onPress: share },
          { icon: Trash2, label: t('common.delete'), onPress: () => void remove() },
        ].map((action) => (
          <Pressable
            key={action.label}
            accessibilityRole="button"
            accessibilityLabel={action.label}
            onPress={action.onPress}
            className="size-10 items-center justify-center rounded-full bg-muted active:scale-90"
          >
            <Icon as={action.icon} size={18} />
          </Pressable>
        ))}
      </View>

      <View className="flex-row gap-2">
        {summary.map((item) => (
          <View key={item.label} className="flex-1 gap-0.5 rounded-2xl bg-secondary p-3">
            <Text
              variant="caption"
              className="uppercase tracking-wider text-secondary-foreground/80"
            >
              {item.label}
            </Text>
            <Text
              className="font-sans-bold text-base text-secondary-foreground"
              numberOfLines={1}
              adjustsFontSizeToFit
            >
              {item.value}
            </Text>
            <Text variant="caption" className="text-secondary-foreground/80" numberOfLines={1}>
              {item.sub}
            </Text>
          </View>
        ))}
      </View>

      <Section title={t('kundli.chart')} hint={t('kundli.chartHint')}>
        <View onLayout={(e) => setWidth(e.nativeEvent.layout.width)} className="items-center">
          {width > 0 && (
            <NorthChart
              chart={chart}
              size={Math.min(width, 420)}
              label={(graha) => t(`grahaShort.${graha}`)}
            />
          )}
        </View>
      </Section>

      <Section title={t('kundli.planets')} hint={t('kundli.retrogradeHint')}>
        <View className="overflow-hidden rounded-2xl border border-border bg-card">
          <View className="flex-row bg-muted px-3 py-2">
            {[
              t('kundli.planet'),
              t('kundli.sign'),
              t('kundli.degree'),
              t('kundli.nakshatra'),
              t('kundli.house'),
            ].map((head, i) => (
              <Text
                key={head}
                variant="caption"
                tone="muted"
                className={cn(
                  i === 0 ? 'flex-[1.4]' : i === 3 ? 'flex-[1.5]' : 'flex-1',
                  i === 4 && 'text-right',
                )}
              >
                {head}
              </Text>
            ))}
          </View>
          {[chart.lagna, ...chart.grahas].map((position, index) => (
            <View
              key={position.graha}
              className={cn(
                'flex-row items-center px-3 py-2.5',
                index > 0 && 'border-t border-border',
              )}
            >
              <Text className="flex-[1.4] font-sans-bold text-sm" numberOfLines={1}>
                {t(`graha.${position.graha}`).split(' (')[0]}
                {position.retrograde && position.graha !== 'rahu' && position.graha !== 'ketu'
                  ? ' ᴿ'
                  : ''}
              </Text>
              <Text className="flex-1 text-sm" numberOfLines={1}>
                {rashiName(position.rashi)}
              </Text>
              <Text className="flex-1 text-sm">{formatDegree(position.degree)}</Text>
              <Text className="flex-[1.5] text-sm" numberOfLines={1}>
                {t(`nakshatra.${NAKSHATRAS[position.nakshatra]}`)} {position.pada}
              </Text>
              <Text className="flex-1 text-right font-sans-semibold text-sm">{position.house}</Text>
            </View>
          ))}
        </View>
      </Section>

      <Section title={t('kundli.dasha')} hint={t('kundli.dashaHint')}>
        {running ? (
          <Text className="font-sans-semibold text-primary">
            {t('kundli.dashaNow', { lord: t(`graha.${running.lord}`), end: year(running.end) })}
          </Text>
        ) : null}
        <View className="overflow-hidden rounded-2xl border border-border bg-card">
          {chart.dashas.slice(0, 9).map((dasha, index) => {
            const now = running?.start === dasha.start
            const years = DASHA.find((d) => d.lord === dasha.lord)!.years
            return (
              <View
                key={dasha.start}
                className={cn(
                  'flex-row items-center gap-3 px-4 py-2.5',
                  index > 0 && 'border-t border-border',
                  now && 'bg-secondary',
                )}
              >
                <View className={cn('size-2.5 rounded-full', now ? 'bg-kumkum' : 'bg-input')} />
                <Text className={cn('flex-1', now ? 'font-sans-bold' : 'font-sans-medium')}>
                  {t(`graha.${dasha.lord}`)}
                </Text>
                <Text variant="caption" tone="muted">
                  {year(dasha.start)} – {year(dasha.end)} · {years}y
                </Text>
              </View>
            )
          })}
        </View>
      </Section>

      <View
        className={cn(
          'gap-1 rounded-2xl p-4',
          chart.manglik ? 'bg-destructive/10' : 'bg-success/10',
        )}
      >
        <Text className="font-sans-bold">{t('kundli.manglik')}</Text>
        <Text className="leading-6">
          {t(chart.manglik ? 'kundli.manglikYes' : 'kundli.manglikNo', { house: mars.house })}
        </Text>
      </View>

      <View className="gap-1 rounded-2xl border border-border bg-card p-4">
        <Text className="font-sans-bold">
          {t('kundli.about')}: {t(`rashi.${RASHIS[moon.rashi]}`)}
        </Text>
        <Text className="leading-6">{t(`rashiAbout.${RASHIS[moon.rashi]}`)}</Text>
        <Text variant="caption" tone="muted" className="mt-1">
          {t(`nakshatra.${nakshatra}`)} ·{' '}
          {t('kundli.lord', { lord: t(`graha.${DASHA[moon.nakshatra % 9]!.lord}`) })} ·{' '}
          {t('kundli.deity', { deity: t(`nakshatraDeity.${nakshatra}`) })}
        </Text>
      </View>

      <Text variant="caption" tone="muted">
        {t('kundli.disclaimer')}
      </Text>
    </SubScreen>
  )
}
