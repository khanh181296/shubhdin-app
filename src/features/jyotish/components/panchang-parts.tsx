import { router } from 'expo-router'
import { ChevronRight } from 'lucide-react-native'
import { Pressable, View } from 'react-native'

import { Icon, Text } from '@/components/ui'
import { cn } from '@/lib/utils'

import type { CalendarDay } from '../calendar'
import { daysBetween, formatDay } from '../format'
import { useNames } from '../use-names'

/** A titled section with an optional link on the right */
export function Section({
  title,
  hint,
  action,
  onAction,
  children,
}: {
  title: string
  hint?: string
  action?: string
  onAction?: () => void
  children: React.ReactNode
}) {
  return (
    <View className="gap-2.5">
      <View className="flex-row items-end justify-between gap-3 px-1">
        <View className="flex-1">
          <Text variant="h2">{title}</Text>
          {hint ? (
            <Text variant="caption" tone="muted">
              {hint}
            </Text>
          ) : null}
        </View>
        {action && onAction ? (
          <Pressable
            accessibilityRole="button"
            onPress={onAction}
            hitSlop={8}
            className="flex-row items-center active:opacity-60"
          >
            <Text variant="label" tone="primary">
              {action}
            </Text>
            <Icon as={ChevronRight} size={16} color="primary" />
          </Pressable>
        ) : null}
      </View>
      {children}
    </View>
  )
}

/** One Panchang element: label, value and when it ends */
export function Limb({
  label,
  value,
  detail,
  tone,
  className,
}: {
  label: string
  value: string
  detail?: string
  tone?: 'good' | 'bad'
  className?: string
}) {
  return (
    <View
      className={cn(
        'min-h-24 flex-1 gap-1 rounded-2xl border border-border bg-card p-3.5',
        className,
      )}
    >
      <View className="flex-row items-center gap-1.5">
        {tone ? (
          <View
            className={cn('size-2 rounded-full', tone === 'good' ? 'bg-success' : 'bg-destructive')}
          />
        ) : null}
        <Text variant="caption" tone="muted" className="uppercase tracking-wider">
          {label}
        </Text>
      </View>
      <Text className="font-sans-bold text-lg leading-6" numberOfLines={2}>
        {value}
      </Text>
      {detail ? (
        <Text variant="caption" tone="muted">
          {detail}
        </Text>
      ) : null}
    </View>
  )
}

/** A day with its vrats and festivals, as a row that opens the day */
export function EventRow({ entry, today }: { entry: CalendarDay; today: string }) {
  const { t, event, locale } = useNames()
  const days = daysBetween(today, entry.day)
  const festival = entry.events.some((item) => item.kind === 'festival')
  const date = formatDay(entry.day, locale, { weekday: 'short', year: undefined, month: 'short' })
  return (
    <Pressable
      accessibilityRole="button"
      onPress={() => router.navigate({ pathname: '/', params: { day: entry.day } })}
      className="flex-row items-center gap-3 rounded-2xl border border-border bg-card p-3 active:opacity-80"
    >
      <View
        className={cn(
          'size-12 items-center justify-center rounded-xl',
          festival ? 'bg-kumkum' : 'bg-secondary',
        )}
      >
        <Text
          className={cn(
            'font-sans-black text-lg',
            festival ? 'text-white' : 'text-secondary-foreground',
          )}
        >
          {entry.day.slice(8)}
        </Text>
      </View>
      <View className="flex-1">
        <Text className="font-sans-bold" numberOfLines={2}>
          {entry.events.map(event).join(' · ')}
        </Text>
        <Text variant="caption" tone="muted">
          {days === 0
            ? `${date} · ${t('today.isToday')}`
            : days > 0
              ? `${date} · ${t('today.inDays', { count: days })}`
              : date}
        </Text>
      </View>
    </Pressable>
  )
}
