import { Redirect, router, useLocalSearchParams } from 'expo-router'
import { Minus, Plus } from 'lucide-react-native'
import { useState } from 'react'
import { Pressable, View } from 'react-native'

import { SubScreen } from '@/components/layout/sub-screen'
import { Button, Icon, Text } from '@/components/ui'
import { Rangoli, useNames } from '@/features/jyotish'
import { JAAP_TEXTS, pujaText } from '@/features/puja'
import { useLanguage } from '@/lib/i18n'

const SIZES = [18, 21, 24, 28, 32] as const

export default function MantraDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const { t } = useNames()
  const { language } = useLanguage()
  const [size, setSize] = useState(2)
  const text = pujaText(id ?? '')
  if (!text) return <Redirect href="/mantra" />

  const fontSize = SIZES[size]!
  const countable = JAAP_TEXTS.some((item) => item.id === text.id)

  return (
    <SubScreen
      title={t(`puja.${text.id}`)}
      footer={
        countable ? (
          <View className="border-t border-border px-5 pb-6 pt-3">
            <Button
              label={t('mantra.startJaap')}
              onPress={() => router.navigate({ pathname: '/jaap', params: { mantra: text.id } })}
            />
          </View>
        ) : undefined
      }
    >
      <View className="flex-row items-center gap-2">
        <View className="rounded-full bg-secondary px-3 py-1">
          <Text className="font-sans-semibold text-sm text-secondary-foreground">
            {t(`mantra.kinds.${text.kind}`)} · {t(`deity.${text.deity}`)}
          </Text>
        </View>
        <View className="flex-1" />
        <Text variant="caption" tone="muted">
          {t('mantra.textSize')}
        </Text>
        {[
          { icon: Minus, step: -1 },
          { icon: Plus, step: 1 },
        ].map(({ icon, step }) => (
          <Pressable
            key={step}
            accessibilityRole="button"
            accessibilityLabel={`${t('mantra.textSize')} ${step > 0 ? '+' : '−'}`}
            onPress={() =>
              setSize((value) => Math.min(SIZES.length - 1, Math.max(0, value + step)))
            }
            className="size-9 items-center justify-center rounded-full bg-muted active:scale-90"
          >
            <Icon as={icon} size={16} />
          </Pressable>
        ))}
      </View>

      <View className="items-center gap-4 overflow-hidden rounded-3xl border border-marigold/50 bg-card px-4 py-6">
        <View className="absolute -bottom-12 -right-12">
          <Rangoli size={160} opacity={0.12} />
        </View>
        {text.lines.map((line, index) =>
          line.startsWith('#') ? (
            <Text
              key={index}
              className="font-sans-bold text-sm uppercase tracking-widest text-kumkum"
            >
              {line.slice(1)}
            </Text>
          ) : (
            <Text
              key={index}
              className="text-center font-display text-foreground"
              style={{ fontSize, lineHeight: fontSize * 1.75 }}
            >
              {line}
            </Text>
          ),
        )}
      </View>

      {text.roman ? (
        <View className="gap-1">
          <Text variant="h3">{t('mantra.reading')}</Text>
          <Text className="italic leading-6">{text.roman}</Text>
        </View>
      ) : null}

      <View className="gap-1">
        <Text variant="h3">{t('mantra.meaning')}</Text>
        <Text className="leading-6">{language === 'hi' ? text.meaning.hi : text.meaning.en}</Text>
      </View>

      {text.count ? (
        <Text tone="muted">{t('mantra.count', { count: text.count.toLocaleString() })}</Text>
      ) : null}
    </SubScreen>
  )
}
