import { router } from 'expo-router'
import { MapPin } from 'lucide-react-native'
import { View } from 'react-native'

import { SubScreen } from '@/components/layout/sub-screen'
import { Card, Divider, ListItem, SegmentedControl, Text } from '@/components/ui'
import { useJyotish, useNames, usePlace } from '@/features/jyotish'
import {
  AboutSection,
  AppearanceSection,
  GeneralSection,
  LanguageItem,
  PrivacyItem,
  RemindersItem,
} from '@/features/settings'

export default function SettingsScreen() {
  const { t } = useNames()
  const { city, clock, tradition } = usePlace()

  return (
    <SubScreen title={t('settings.title')}>
      <Card>
        <ListItem
          icon={MapPin}
          title={t('settings.city')}
          value={city.name}
          onPress={() => router.push('/city')}
        />
      </Card>
      <View className="gap-2">
        <Text variant="label">{t('settings.tradition')}</Text>
        <SegmentedControl
          value={tradition}
          onChange={(value) => useJyotish.getState().setTradition(value)}
          options={[
            { value: 'purnimanta', label: t('settings.purnimanta') },
            { value: 'amanta', label: t('settings.amanta') },
          ]}
        />
        <Text variant="caption" tone="muted">
          {t('settings.traditionHint')}
        </Text>
      </View>
      <View className="gap-2">
        <Text variant="label">{t('settings.clock')}</Text>
        <SegmentedControl
          value={clock}
          onChange={(value) => useJyotish.getState().setClock(value)}
          options={[
            { value: '12', label: t('settings.clock12') },
            { value: '24', label: t('settings.clock24') },
          ]}
        />
      </View>
      <GeneralSection />
      <AppearanceSection />
      <Card>
        <LanguageItem />
        <Divider className="ml-12" />
        <RemindersItem />
        <PrivacyItem />
      </Card>
      <View className="gap-1 rounded-2xl bg-muted p-4">
        <Text variant="label">{t('settings.method')}</Text>
        <Text variant="caption" tone="muted" className="leading-5">
          {t('settings.methodHint')}
        </Text>
      </View>
      <AboutSection />
    </SubScreen>
  )
}
