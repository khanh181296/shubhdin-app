import { router } from 'expo-router'
import { ChevronRight } from 'lucide-react-native'
import { useState } from 'react'
import { Pressable, ScrollView, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'

import { Icon, Text } from '@/components/ui'
import { useNames } from '@/features/jyotish'
import { DEITIES, type Deity, PUJA_TEXTS } from '@/features/puja'
import { cn } from '@/lib/utils'

export default function MantraScreen() {
  const { t } = useNames()
  const [deity, setDeity] = useState<Deity | 'all'>('all')
  const list = deity === 'all' ? PUJA_TEXTS : PUJA_TEXTS.filter((text) => text.deity === deity)

  return (
    <SafeAreaView edges={['top', 'left', 'right']} className="flex-1 bg-background">
      <View className="gap-1 px-4 pt-3">
        <Text variant="h1">{t('mantra.title')}</Text>
        <Text tone="muted">{t('mantra.hint')}</Text>
      </View>
      <View>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerClassName="gap-2 px-4 py-3"
        >
          {(['all', ...DEITIES] as const).map((item) => {
            const selected = item === deity
            return (
              <Pressable
                key={item}
                accessibilityRole="button"
                accessibilityState={{ selected }}
                onPress={() => setDeity(item)}
                className={cn(
                  'rounded-full border px-3.5 py-1.5',
                  selected ? 'border-kumkum bg-kumkum' : 'border-border bg-card',
                )}
              >
                <Text
                  className={cn(
                    'font-sans-semibold text-sm',
                    selected ? 'text-white' : 'text-foreground',
                  )}
                >
                  {item === 'all' ? t('mantra.all') : t(`deity.${item}`)}
                </Text>
              </Pressable>
            )
          })}
        </ScrollView>
      </View>
      <ScrollView contentContainerClassName="gap-2.5 px-4 pb-10">
        {list.map((text) => (
          <Pressable
            key={text.id}
            accessibilityRole="button"
            onPress={() => router.push({ pathname: '/mantra/[id]', params: { id: text.id } })}
            className="flex-row items-center gap-3 rounded-2xl border border-border bg-card p-4 active:opacity-80"
          >
            <View className="w-1 self-stretch rounded-full bg-marigold" />
            <View className="flex-1 gap-1">
              <View className="flex-row items-center gap-2">
                <Text className="flex-1 font-sans-bold text-base" numberOfLines={1}>
                  {t(`puja.${text.id}`)}
                </Text>
                <View className="rounded-full bg-secondary px-2 py-0.5">
                  <Text className="font-sans-semibold text-[11px] text-secondary-foreground">
                    {t(`mantra.kinds.${text.kind}`)}
                  </Text>
                </View>
              </View>
              <Text className="font-display text-base leading-7 text-primary" numberOfLines={1}>
                {text.lines.find((line) => !line.startsWith('#'))?.split('\n')[0]}
              </Text>
              <Text variant="caption" tone="muted">
                {t(`deity.${text.deity}`)}
              </Text>
            </View>
            <Icon as={ChevronRight} size={18} color="muted-foreground" />
          </Pressable>
        ))}
      </ScrollView>
    </SafeAreaView>
  )
}
