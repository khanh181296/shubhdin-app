import * as Haptics from 'expo-haptics'
import { useKeepAwake } from 'expo-keep-awake'
import { useLocalSearchParams } from 'expo-router'
import { RotateCcw } from 'lucide-react-native'
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Platform, Pressable, ScrollView, View } from 'react-native'
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withTiming,
} from 'react-native-reanimated'
import { SafeAreaView } from 'react-native-safe-area-context'
import Svg, { Circle } from 'react-native-svg'

import { dialog, toast } from '@/components/feedback'
import { Icon, Text } from '@/components/ui'
import { Diya, useCityDay, usePlace } from '@/features/jyotish'
import { JAAP_TEXTS, jaapStreak, MALA, pujaText, useJaap } from '@/features/puja'
import { playEffect } from '@/lib/sound'
import { useThemeColors } from '@/lib/theme'
import { cn } from '@/lib/utils'

/** The 108 beads of a mala around a ring, with the larger sumeru bead at the top */
function Mala({ size, beads }: { size: number; beads: number }) {
  const { colors } = useThemeColors()
  const c = size / 2
  const r = c - 12
  return (
    <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      <Circle cx={c} cy={c} r={r} stroke={colors.border} strokeWidth={1.5} fill="none" />
      {Array.from({ length: MALA }, (_, i) => {
        const angle = ((i + 0.5) / MALA) * Math.PI * 2 - Math.PI / 2
        const done = i < beads
        return (
          <Circle
            key={i}
            cx={c + Math.cos(angle) * r}
            cy={c + Math.sin(angle) * r}
            r={done ? 5.2 : 4.4}
            fill={done ? colors.saffron : colors.sandal}
            stroke={done ? colors.kumkum : colors.input}
            strokeWidth={1}
          />
        )
      })}
      <Circle
        cx={c}
        cy={c - r}
        r={9}
        fill={colors.kumkum}
        stroke={colors.marigold}
        strokeWidth={2}
      />
    </Svg>
  )
}

export default function JaapScreen() {
  useKeepAwake()
  const { t: typed } = useTranslation()
  const t = typed as unknown as (key: string, options?: Record<string, unknown>) => string
  const { city } = usePlace()
  const today = useCityDay(city)
  const params = useLocalSearchParams<{ mantra?: string }>()
  const mantraId = useJaap((state) => state.mantraId)
  const beads = useJaap((state) => state.beads)
  const days = useJaap((state) => state.days)
  const total = useJaap((state) => state.total)
  const [size, setSize] = useState(300)
  const pulse = useSharedValue(1)

  useEffect(() => {
    if (params.mantra && pujaText(params.mantra) && params.mantra !== useJaap.getState().mantraId)
      useJaap.getState().setMantra(params.mantra)
  }, [params.mantra])

  const mantra = pujaText(mantraId) ?? JAAP_TEXTS[0]!
  const todayCount = days[today] ?? 0
  const streak = jaapStreak(days, today)
  const ring = useAnimatedStyle(() => ({ transform: [{ scale: pulse.value }] }))

  const count = () => {
    pulse.set(withSequence(withTiming(0.97, { duration: 60 }), withTiming(1, { duration: 140 })))
    const done = useJaap.getState().count(today)
    if (Platform.OS !== 'web')
      void Haptics.impactAsync(
        done ? Haptics.ImpactFeedbackStyle.Heavy : Haptics.ImpactFeedbackStyle.Light,
      )
    playEffect(done ? 'bell' : 'bead')
    if (done) {
      toast.success(t('jaap.complete'))
    }
  }

  const reset = async () => {
    if (beads === 0) return
    if (await dialog.confirm({ title: t('jaap.resetConfirm'), confirmLabel: t('jaap.reset') }))
      useJaap.getState().resetMala()
  }

  return (
    <SafeAreaView edges={['top', 'left', 'right']} className="flex-1 bg-background">
      <View className="flex-row items-center justify-between px-4 pt-3">
        <Text variant="h1">{t('jaap.title')}</Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('jaap.reset')}
          onPress={() => void reset()}
          className="size-10 items-center justify-center rounded-full bg-muted active:scale-90"
        >
          <Icon as={RotateCcw} size={18} />
        </Pressable>
      </View>
      <View>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerClassName="gap-2 px-4 py-3"
        >
          {JAAP_TEXTS.map((item) => {
            const selected = item.id === mantra.id
            return (
              <Pressable
                key={item.id}
                accessibilityRole="button"
                accessibilityState={{ selected }}
                onPress={() => useJaap.getState().setMantra(item.id)}
                className={cn(
                  'rounded-full border px-3.5 py-2',
                  selected ? 'border-primary bg-primary' : 'border-border bg-card',
                )}
              >
                <Text
                  className={cn(
                    'font-sans-semibold text-sm',
                    selected ? 'text-primary-foreground' : 'text-foreground',
                  )}
                >
                  {t(`puja.${item.id}`)}
                </Text>
              </Pressable>
            )
          })}
        </ScrollView>
      </View>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t('jaap.tap')}
        accessibilityHint={t('jaap.hint')}
        testID="mala"
        onPress={count}
        className="flex-1 items-center justify-center px-4"
        onLayout={(e) => {
          const { width, height } = e.nativeEvent.layout
          setSize(Math.max(220, Math.min(width - 16, height - 24, 380)))
        }}
      >
        <Animated.View style={[{ width: size, height: size }, ring]}>
          <Mala size={size} beads={beads} />
          <View className="absolute inset-0 items-center justify-center gap-1 px-10">
            <Diya size={44} />
            <Text className="font-sans-black text-6xl leading-[72px] text-primary">{beads}</Text>
            <Text variant="caption" tone="muted">
              {t('jaap.beads', { count: beads })}
            </Text>
            <Text
              className="text-center font-display text-lg leading-7"
              numberOfLines={3}
              adjustsFontSizeToFit
            >
              {mantra.lines.join(' ')}
            </Text>
          </View>
        </Animated.View>
        <Text variant="caption" tone="muted" className="mt-2 text-center">
          {t('jaap.hint')}
        </Text>
      </Pressable>

      <View className="flex-row gap-2.5 px-4 pb-4 pt-2">
        {[
          {
            label: t('jaap.todayCount'),
            value: `${todayCount}`,
            sub: t('jaap.malas', { count: Math.floor(todayCount / MALA) }),
          },
          { label: t('jaap.total'), value: total.toLocaleString(), sub: '' },
          { label: t('jaap.streak'), value: `${streak}`, sub: '🔥' },
        ].map((stat) => (
          <View
            key={stat.label}
            className="flex-1 items-center rounded-2xl border border-border bg-card py-2.5"
          >
            <Text variant="caption" tone="muted">
              {stat.label}
            </Text>
            <Text className="font-sans-black text-xl">{stat.value}</Text>
            {stat.sub ? (
              <Text variant="caption" tone="muted" numberOfLines={1}>
                {stat.sub}
              </Text>
            ) : null}
          </View>
        ))}
      </View>
    </SafeAreaView>
  )
}
