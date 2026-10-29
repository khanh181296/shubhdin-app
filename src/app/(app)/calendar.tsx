import { router } from 'expo-router'
import { ChevronLeft, ChevronRight } from 'lucide-react-native'
import { useMemo, useState } from 'react'
import { Pressable, ScrollView, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'

import { Icon, Text } from '@/components/ui'
import {
  calendar,
  type CalendarDay,
  formatDay,
  parseDay,
  useNames,
  usePlace,
} from '@/features/jyotish'
import { EventRow, Section, Toran, useCityDay } from '@/features/jyotish'
import { cn } from '@/lib/utils'

const firstOfMonth = (day: string) => `${day.slice(0, 7)}-01`

function monthDays(first: string) {
  const date = parseDay(first)
  const next = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 1))
  return Math.round((next.getTime() - date.getTime()) / 86_400_000)
}

/** Dot colour for the strongest kind of day */
function marker(entry: CalendarDay) {
  if (entry.events.some((item) => item.kind === 'festival')) return 'bg-kumkum'
  if (entry.events.some((item) => item.kind === 'vrat' && item.vrat === 'ekadashi'))
    return 'bg-leaf'
  if (entry.events.length > 0) return 'bg-marigold'
  return null
}

export default function CalendarScreen() {
  const { t, event, about, tithi, locale } = useNames()
  const { city } = usePlace()
  const today = useCityDay(city)
  const [view, setView] = useState<{ first: string; selected: string; today: string } | null>(null)
  const current =
    view && view.today === today ? view : { first: firstOfMonth(today), selected: today, today }
  const { first, selected } = current
  const setSelected = (day: string) => setView({ ...current, selected: day })
  const [width, setWidth] = useState(0)

  const count = monthDays(first)
  const days = useMemo(() => calendar(first, count, city), [first, count, city])
  const lead = parseDay(first).getUTCDay()
  const picked = days.find((entry) => entry.day === selected)
  const withEvents = days.filter((entry) => entry.events.length > 0)

  const move = (step: number) => {
    const date = parseDay(first)
    const next = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + step, 1))
    const key = next.toISOString().slice(0, 10)
    setView({ first: key, selected: key.slice(0, 7) === today.slice(0, 7) ? today : key, today })
  }

  return (
    <SafeAreaView edges={['top', 'left', 'right']} className="flex-1 bg-background">
      <ScrollView contentContainerClassName="gap-5 px-4 pb-10 pt-3">
        <Text variant="h1">{t('calendar.title')}</Text>
        <View
          onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
          className="overflow-hidden rounded-3xl border border-border bg-card"
        >
          {width > 0 && <Toran width={width} height={18} />}
          <View className="flex-row items-center px-3 pb-2 pt-1">
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="‹"
              onPress={() => move(-1)}
              className="size-10 items-center justify-center rounded-full active:bg-muted"
            >
              <Icon as={ChevronLeft} size={22} />
            </Pressable>
            <Text className="flex-1 text-center font-sans-bold text-lg">
              {parseDay(first).toLocaleDateString(locale, {
                month: 'long',
                year: 'numeric',
                timeZone: 'UTC',
              })}
            </Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="›"
              onPress={() => move(1)}
              className="size-10 items-center justify-center rounded-full active:bg-muted"
            >
              <Icon as={ChevronRight} size={22} />
            </Pressable>
          </View>
          <View className="flex-row px-2">
            {Array.from({ length: 7 }, (_, i) => (
              <Text
                key={i}
                variant="caption"
                className={cn(
                  'flex-1 text-center',
                  i === 0 ? 'text-kumkum' : 'text-muted-foreground',
                )}
              >
                {t(`varaShort.${i}`)}
              </Text>
            ))}
          </View>
          <View className="flex-row flex-wrap px-2 pb-3 pt-1">
            {Array.from({ length: lead }, (_, i) => (
              <View key={`lead-${i}`} className="aspect-square w-[14.2857%]" />
            ))}
            {days.map((entry) => {
              const dot = marker(entry)
              const isSelected = entry.day === selected
              const isToday = entry.day === today
              const number = (entry.tithi % 15) + 1
              const full = entry.tithi === 14
              const isNew = entry.tithi === 29
              return (
                <Pressable
                  key={entry.day}
                  accessibilityRole="button"
                  accessibilityLabel={formatDay(entry.day, locale)}
                  accessibilityState={{ selected: isSelected }}
                  onPress={() => setSelected(entry.day)}
                  className="aspect-square w-[14.2857%] p-0.5"
                >
                  <View
                    className={cn(
                      'flex-1 items-center justify-center rounded-xl',
                      isSelected ? 'bg-primary' : isToday ? 'bg-secondary' : '',
                    )}
                  >
                    <Text
                      className={cn(
                        'font-sans-bold text-base leading-5',
                        isSelected ? 'text-primary-foreground' : '',
                      )}
                    >
                      {Number(entry.day.slice(8))}
                    </Text>
                    <Text
                      className={cn(
                        'text-[10px] leading-3',
                        isSelected
                          ? 'text-primary-foreground'
                          : entry.tithi < 15
                            ? 'text-saffron'
                            : 'text-muted-foreground',
                      )}
                    >
                      {full ? '○' : isNew ? '●' : `${entry.tithi < 15 ? 'S' : 'K'}${number}`}
                    </Text>
                    <View className={cn('mt-0.5 size-1.5 rounded-full', dot ?? 'bg-transparent')} />
                  </View>
                </Pressable>
              )
            })}
          </View>
        </View>

        {picked ? (
          <View className="gap-3 rounded-3xl bg-secondary p-4">
            <View>
              <Text className="font-sans-bold text-base text-secondary-foreground">
                {formatDay(picked.day, locale)}
              </Text>
              <Text className="font-display text-xl text-secondary-foreground">
                {tithi(picked.tithi)}
              </Text>
            </View>
            {picked.events.length === 0 ? (
              <Text tone="muted">{t('calendar.none')}</Text>
            ) : (
              picked.events.map((item, index) => (
                <View key={index} className="gap-0.5">
                  <Text className="font-sans-bold text-secondary-foreground">{event(item)}</Text>
                  <Text variant="caption" className="text-secondary-foreground/80">
                    {about(item)}
                  </Text>
                </View>
              ))
            )}
            <Pressable
              accessibilityRole="button"
              onPress={() => router.navigate({ pathname: '/', params: { day: picked.day } })}
              className="self-start rounded-full bg-primary px-4 py-2 active:opacity-80"
            >
              <Text className="font-sans-bold text-sm text-primary-foreground">
                {t('calendar.openDay')}
              </Text>
            </Pressable>
          </View>
        ) : null}

        {withEvents.length > 0 && (
          <Section title={t('calendar.events')}>
            {withEvents.map((entry) => (
              <EventRow key={entry.day} entry={entry} today={today} />
            ))}
          </Section>
        )}
      </ScrollView>
    </SafeAreaView>
  )
}
