import { router, useLocalSearchParams } from 'expo-router'
import { MapPin } from 'lucide-react-native'
import { useEffect, useState } from 'react'
import { Pressable, View } from 'react-native'

import { SubScreen } from '@/components/layout/sub-screen'
import { Button, DatePicker, Icon, Input, Text } from '@/components/ui'
import { cityById, useCityPick, useJyotish, useNames } from '@/features/jyotish'
import { localDateKey } from '@/lib/utils'

const TIME = /^([01]?\d|2[0-3]):([0-5]\d)$/

const toDate = (day: string) => {
  const [y = 2000, m = 1, d = 1] = day.split('-').map(Number)
  return new Date(y, m - 1, d)
}

/** Make or edit a kundli: name, date, time and place of birth */
export default function KundliFormScreen() {
  const { t } = useNames()
  const { id } = useLocalSearchParams<{ id?: string }>()
  const existing = useJyotish((state) => state.profiles.find((p) => p.id === id))
  const homeCity = useJyotish((state) => state.cityId)
  const picked = useCityPick((state) => state.cityId)
  const [name, setName] = useState(existing?.name ?? '')
  const [day, setDay] = useState(existing?.day ?? '1995-01-01')
  const [time, setTime] = useState(existing?.time ?? '06:00')
  const [startCity] = useState(existing?.cityId ?? homeCity)
  const cityId = picked ?? startCity
  const [error, setError] = useState<string>()

  // A pick left over from an earlier form must not leak into this one
  useEffect(() => {
    useCityPick.getState().set(null)
    return () => useCityPick.getState().set(null)
  }, [])

  const save = () => {
    const match = TIME.exec(time.trim())
    if (!match) {
      setError(t('kundli.invalidTime'))
      return
    }
    const clean = `${match[1]!.padStart(2, '0')}:${match[2]}`
    const key = useJyotish.getState().saveProfile({
      id,
      name: name.trim() || t('kundli.namePlaceholder'),
      day,
      time: clean,
      cityId,
    })
    router.replace({ pathname: '/kundli/[id]', params: { id: key } })
  }

  const city = cityById(cityId)
  return (
    <SubScreen
      title={existing ? existing.name : t('kundli.add')}
      footer={
        <View className="border-t border-border px-5 pb-6 pt-3">
          <Button label={t('kundli.make')} onPress={save} testID="kundli-save" />
        </View>
      }
    >
      <Input
        label={t('kundli.name')}
        value={name}
        onChangeText={setName}
        placeholder={t('kundli.namePlaceholder')}
        maxLength={40}
        testID="kundli-name"
      />
      <DatePicker
        label={t('kundli.birthDay')}
        value={toDate(day)}
        onChange={(date) => setDay(localDateKey(date))}
        minimumDate={new Date(1900, 0, 1)}
        maximumDate={new Date(2100, 11, 31)}
      />
      <Input
        label={t('kundli.birthTime')}
        hint={t('kundli.birthTimeHint')}
        value={time}
        onChangeText={(value) => {
          setTime(value.replace(/[^\d:]/g, '').slice(0, 5))
          setError(undefined)
        }}
        keyboardType="numbers-and-punctuation"
        placeholder="06:45"
        error={error}
        testID="kundli-time"
      />
      <View className="gap-1.5">
        <Text variant="label">{t('kundli.birthPlace')}</Text>
        <Pressable
          accessibilityRole="button"
          onPress={() =>
            router.push({ pathname: '/city', params: { for: 'birth', current: cityId } })
          }
          className="h-12 flex-row items-center gap-2 rounded-2xl border border-input bg-card px-3 active:opacity-80"
        >
          <Icon as={MapPin} size={18} color="primary" />
          <Text className="flex-1" numberOfLines={1}>
            {city.name}, {city.state}
          </Text>
        </Pressable>
      </View>
      <Text variant="caption" tone="muted">
        {t('kundli.disclaimer')}
      </Text>
    </SubScreen>
  )
}
