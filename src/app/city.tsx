import { router, useLocalSearchParams } from 'expo-router'
import { Check, MapPin, Search } from 'lucide-react-native'
import { useMemo, useState } from 'react'
import { FlatList, Pressable, TextInput, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'

import { Icon, Text } from '@/components/ui'
import { CITIES, useCityPick, useJyotish, useNames } from '@/features/jyotish'
import { useThemeColors } from '@/lib/theme'

const fold = (value: string) => value.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()

/** Pick the city to calculate for, or (with ?for=birth) a birth place for a kundli */
export default function CityScreen() {
  const { t } = useNames()
  const { colors } = useThemeColors()
  const params = useLocalSearchParams<{ for?: string; current?: string }>()
  const forBirth = params.for === 'birth'
  const homeCity = useJyotish((state) => state.cityId)
  const current = forBirth ? params.current : homeCity
  const [query, setQuery] = useState('')
  const list = useMemo(() => {
    const q = fold(query.trim())
    return q ? CITIES.filter((city) => fold(`${city.name} ${city.state}`).includes(q)) : CITIES
  }, [query])

  const pick = (id: string) => {
    if (forBirth) useCityPick.getState().set(id)
    else useJyotish.getState().setCity(id)
    router.back()
  }

  return (
    <SafeAreaView className="flex-1 bg-background">
      <View className="gap-3 px-4 pb-2 pt-3">
        <View className="flex-row items-center justify-between">
          <Text variant="h2">{t('city.title')}</Text>
          <Pressable accessibilityRole="button" onPress={() => router.back()} hitSlop={10}>
            <Text variant="label" tone="primary">
              {t('common.close')}
            </Text>
          </Pressable>
        </View>
        <View className="h-12 flex-row items-center gap-2 rounded-2xl border border-input bg-card px-3">
          <Icon as={Search} size={18} color="muted-foreground" />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder={t('city.search')}
            placeholderTextColor={colors['muted-foreground']}
            autoFocus={false}
            autoCorrect={false}
            accessibilityLabel={t('city.search')}
            className="flex-1 font-sans text-base text-foreground"
          />
        </View>
      </View>
      <FlatList
        data={list}
        keyExtractor={(city) => city.id}
        keyboardShouldPersistTaps="handled"
        contentContainerClassName="px-4 pb-10"
        ListEmptyComponent={
          <Text tone="muted" className="px-2 py-6 text-center">
            {t('city.none')}
          </Text>
        }
        renderItem={({ item }) => {
          const selected = item.id === current
          return (
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ selected }}
              onPress={() => pick(item.id)}
              className="flex-row items-center gap-3 border-b border-border py-3 active:opacity-70"
            >
              <Icon as={MapPin} size={18} color={selected ? 'primary' : 'muted-foreground'} />
              <View className="flex-1">
                <Text className="font-sans-semibold">{item.name}</Text>
                <Text variant="caption" tone="muted">
                  {item.state}
                </Text>
              </View>
              {selected ? <Icon as={Check} size={18} color="primary" /> : null}
            </Pressable>
          )
        }}
      />
    </SafeAreaView>
  )
}
