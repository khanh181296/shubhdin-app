import { LinearGradient } from 'expo-linear-gradient'
import { router, useLocalSearchParams } from 'expo-router'
import { ChevronLeft, ChevronRight, MapPin, Settings, Sunrise, Sunset } from 'lucide-react-native'
import { useMemo, useState } from 'react'
import { Pressable, ScrollView, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'

import { Icon, SegmentedControl, Text } from '@/components/ui'
import {
  choghadiyas,
  dayTimes,
  elongation,
  formatDay,
  formatEnd,
  formatSpan,
  formatTime,
  GOOD_CHOGHADIYA,
  INAUSPICIOUS_YOGAS,
  julianDay,
  lunarMonth,
  panchang,
  type Period,
  purnimantaIndex,
  shiftDay,
  upcoming,
  useNames,
  usePlace,
  vikramSamvat,
} from '@/features/jyotish'
import { EventRow, Limb, MoonDisc, Rangoli, Section, useCityDay, useNow } from '@/features/jyotish'
import { DAY_DEITY, dayMantra } from '@/features/puja'
import { useThemeColors } from '@/lib/theme'
import { cn } from '@/lib/utils'

export default function TodayScreen() {
  const { t, tithi, rashi, masa, locale } = useNames()
  const { city, clock, tradition } = usePlace()
  const { colors } = useThemeColors()
  const today = useCityDay(city)
  const params = useLocalSearchParams<{ day?: string }>()
  const param = params.day && /^\d{4}-\d{2}-\d{2}$/.test(params.day) ? params.day : undefined
  // A day picked with the arrows holds until today changes or another day is opened
  const [picked, setPicked] = useState<{ day: string; param?: string; today: string } | null>(null)
  const day =
    picked && picked.param === param && picked.today === today ? picked.day : (param ?? today)
  const setDay = (next: string) => setPicked({ day: next, param, today })
  const [half, setHalf] = useState<'day' | 'night'>('day')
  const now = useNow()

  const p = useMemo(() => panchang(day, city), [day, city])
  const times = useMemo(() => dayTimes(day, city), [day, city])
  const slots = useMemo(() => choghadiyas(times, p.vara), [times, p.vara])
  const next = useMemo(() => upcoming(today, city, 4, 45), [today, city])

  const sunrise = p.sunrise ?? times.sunrise
  const month = lunarMonth(sunrise)
  const monthIndex =
    tradition === 'purnimanta' ? purnimantaIndex(month, p.tithi.index) : month.index
  const monthName = month.adhika ? t('today.adhika', { masa: masa(monthIndex) }) : masa(monthIndex)
  const phase = elongation(julianDay(new Date(sunrise))) / 360
  const isToday = day === today
  const time = (ms: number) => formatTime(ms, city, clock)
  const end = (ms: number) => t('common.until', { time: formatEnd(ms, day, city, clock, locale) })
  const deity = DAY_DEITY[p.vara]!
  const mantra = dayMantra(p.vara)

  const status = (period: Period) => {
    if (!isToday) return undefined
    if (now >= period.end) return t('today.over')
    if (now >= period.start) return t('today.running')
    return t('today.startsIn', { time: formatSpan(period.start - now) })
  }

  const muhurats: {
    key: string
    label: string
    hint?: string
    period: Period | null
    good: boolean
  }[] = [
    {
      key: 'abhijit',
      label: t('today.abhijit'),
      hint: t('today.abhijitHint'),
      period: p.abhijit,
      good: true,
    },
    {
      key: 'rahu',
      label: t('today.rahuKaal'),
      hint: t('today.rahuKaalHint'),
      period: p.rahuKaal,
      good: false,
    },
    { key: 'yama', label: t('today.yamaganda'), period: p.yamaganda, good: false },
    { key: 'gulika', label: t('today.gulika'), period: p.gulika, good: false },
  ]

  return (
    <SafeAreaView edges={['top', 'left', 'right']} className="flex-1 bg-background">
      <View className="flex-row items-center gap-2 px-4 pb-1 pt-2">
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('city.title')}
          testID="city-chip"
          onPress={() => router.push('/city')}
          className="flex-1 flex-row items-center gap-1.5 self-start active:opacity-70"
        >
          <Icon as={MapPin} size={18} color="primary" />
          <Text className="font-sans-bold text-base" numberOfLines={1}>
            {city.name}
          </Text>
          <Text variant="caption" tone="muted" numberOfLines={1} className="shrink">
            {city.state}
          </Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('settings.title')}
          onPress={() => router.push('/settings')}
          className="size-10 items-center justify-center rounded-full bg-muted active:scale-90"
        >
          <Icon as={Settings} size={20} />
        </Pressable>
      </View>

      <ScrollView contentContainerClassName="gap-5 px-4 pb-10 pt-2">
        <View className="flex-row items-center gap-2">
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="‹"
            onPress={() => setDay(shiftDay(day, -1))}
            className="size-10 items-center justify-center rounded-full border border-border active:scale-90"
          >
            <Icon as={ChevronLeft} size={20} />
          </Pressable>
          <View className="flex-1 items-center">
            <Text className="font-sans-bold text-base" numberOfLines={1}>
              {formatDay(day, locale)}
            </Text>
            {isToday ? (
              <Text variant="caption" tone="primary">
                {t('today.today')}
              </Text>
            ) : (
              <Pressable accessibilityRole="button" onPress={() => setDay(today)} hitSlop={8}>
                <Text variant="caption" tone="primary" className="underline">
                  {t('today.goToday')}
                </Text>
              </Pressable>
            )}
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="›"
            onPress={() => setDay(shiftDay(day, 1))}
            className="size-10 items-center justify-center rounded-full border border-border active:scale-90"
          >
            <Icon as={ChevronRight} size={20} />
          </Pressable>
        </View>

        <LinearGradient
          colors={[colors.kumkum, colors.primary, colors.saffron]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={{ borderRadius: 28, overflow: 'hidden' }}
        >
          <View className="absolute -right-10 -top-10">
            <Rangoli size={190} opacity={0.22} />
          </View>
          <View className="gap-3 p-5">
            <View className="flex-row items-center gap-4">
              <MoonDisc phase={phase} size={64} />
              <View className="flex-1">
                <Text className="font-sans-semibold text-sm text-white/80">
                  {t('today.masaPaksha', {
                    masa: monthName,
                    paksha: t(`paksha.${p.tithi.paksha}`),
                  })}
                </Text>
                <Text testID="tithi" className="font-display text-3xl leading-[44px] text-white">
                  {tithi(p.tithi.index)}
                </Text>
                <Text className="font-sans-medium text-sm text-white/85">{end(p.tithi.ends)}</Text>
              </View>
            </View>
            <View className="h-px bg-white/25" />
            <View className="flex-row items-center justify-between">
              <View className="flex-row items-center gap-1.5">
                <Sunrise size={18} color="#fff" />
                <Text className="font-sans-semibold text-white">
                  {p.sunrise ? time(p.sunrise) : '—'}
                </Text>
              </View>
              <Text className="font-sans-medium text-xs text-white/80">
                {t('today.samvat', { year: vikramSamvat(sunrise) })}
              </Text>
              <View className="flex-row items-center gap-1.5">
                <Sunset size={18} color="#fff" />
                <Text className="font-sans-semibold text-white">
                  {p.sunset ? time(p.sunset) : '—'}
                </Text>
              </View>
            </View>
          </View>
        </LinearGradient>
        {!p.sunrise && (
          <Text tone="muted" className="text-center">
            {t('today.polar')}
          </Text>
        )}

        <View className="gap-2.5">
          <View className="flex-row gap-2.5">
            <Limb
              label={t('today.nakshatra')}
              value={t(`nakshatra.${p.nakshatra.name}`)}
              detail={`${t('today.pada', { pada: p.nakshatra.pada })} · ${end(p.nakshatra.ends)}`}
            />
            <Limb
              label={t('today.yoga')}
              value={t(`yoga.${p.yoga.name}`)}
              detail={end(p.yoga.ends)}
              tone={INAUSPICIOUS_YOGAS.has(p.yoga.name) ? 'bad' : 'good'}
            />
          </View>
          <View className="flex-row gap-2.5">
            <Limb
              label={t('today.karana')}
              value={t(`karana.${p.karana.name}`)}
              detail={end(p.karana.ends)}
              tone={p.karana.name === 'vishti' ? 'bad' : undefined}
            />
            <Limb
              label={t('today.vara')}
              value={t(`vara.${p.vara}`)}
              detail={`${t('today.moonSign')}: ${rashi(p.moonRashi)}`}
            />
          </View>
        </View>

        <Section title={t('today.muhurat')} hint={t('today.muhuratHint')}>
          <View className="overflow-hidden rounded-2xl border border-border bg-card">
            {muhurats.map((item, index) => {
              const running =
                isToday && item.period && now >= item.period.start && now < item.period.end
              const state = item.period ? status(item.period) : undefined
              return (
                <View
                  key={item.key}
                  className={cn(
                    'flex-row items-center gap-3 px-4 py-3',
                    index > 0 && 'border-t border-border',
                    running && (item.good ? 'bg-success/10' : 'bg-destructive/10'),
                  )}
                >
                  <View
                    className={cn(
                      'h-9 w-1.5 rounded-full',
                      item.good ? 'bg-success' : 'bg-destructive',
                    )}
                  />
                  <View className="flex-1">
                    <Text className="font-sans-bold">{item.label}</Text>
                    {item.hint ? (
                      <Text variant="caption" tone="muted">
                        {item.period ? item.hint : t('today.noAbhijit')}
                      </Text>
                    ) : null}
                  </View>
                  <View className="items-end">
                    <Text className="font-sans-semibold">
                      {item.period ? `${time(item.period.start)} – ${time(item.period.end)}` : '—'}
                    </Text>
                    {state ? (
                      <Text
                        variant="caption"
                        className={
                          running
                            ? item.good
                              ? 'text-success'
                              : 'text-destructive'
                            : 'text-muted-foreground'
                        }
                      >
                        {state}
                      </Text>
                    ) : null}
                  </View>
                </View>
              )
            })}
          </View>
        </Section>

        <Section title={t('today.choghadiya')}>
          <SegmentedControl
            value={half}
            onChange={setHalf}
            options={[
              { value: 'day', label: t('today.day') },
              { value: 'night', label: t('today.night') },
            ]}
          />
          <View className="flex-row flex-wrap justify-between gap-y-2">
            {slots
              .filter((slot) => slot.night === (half === 'night'))
              .map((slot) => {
                const good = GOOD_CHOGHADIYA.has(slot.name)
                const running = isToday && now >= slot.start && now < slot.end
                return (
                  <View
                    key={slot.start}
                    className={cn(
                      'w-[49%] gap-0.5 rounded-xl border px-3 py-2',
                      running ? 'border-primary bg-secondary' : 'border-border bg-card',
                    )}
                  >
                    <View className="flex-row items-center gap-1.5">
                      <View
                        className={cn(
                          'size-2 rounded-full',
                          good ? 'bg-success' : 'bg-destructive',
                        )}
                      />
                      <Text className="font-sans-bold">{t(`choghadiya.${slot.name}`)}</Text>
                      {running ? (
                        <Text variant="caption" tone="primary">
                          · {t('today.now')}
                        </Text>
                      ) : null}
                    </View>
                    <Text variant="caption" tone="muted">
                      {time(slot.start)} – {time(slot.end)}
                    </Text>
                  </View>
                )
              })}
          </View>
        </Section>

        <Pressable
          accessibilityRole="button"
          onPress={() => router.push({ pathname: '/mantra/[id]', params: { id: mantra.id } })}
          className="flex-row items-center gap-4 rounded-3xl bg-secondary p-4 active:opacity-80"
        >
          <Rangoli size={64} />
          <View className="flex-1 gap-0.5">
            <Text variant="caption" className="uppercase tracking-wider text-secondary-foreground">
              {t('today.deity')}
            </Text>
            <Text className="font-display text-2xl leading-9 text-secondary-foreground">
              {t(`deity.${deity}`)}
            </Text>
            <Text className="font-display text-base text-secondary-foreground" numberOfLines={1}>
              {mantra.lines[0]}
            </Text>
          </View>
          <View className="rounded-full bg-primary px-3 py-1.5">
            <Text className="font-sans-bold text-sm text-primary-foreground">
              {t('today.chant')}
            </Text>
          </View>
        </Pressable>

        {next.length > 0 && (
          <Section
            title={t('today.upcoming')}
            action={t('today.seeCalendar')}
            onAction={() => router.navigate('/calendar')}
          >
            {next.map((entry) => (
              <EventRow key={entry.day} entry={entry} today={today} />
            ))}
          </Section>
        )}
      </ScrollView>
    </SafeAreaView>
  )
}
