import * as Haptics from 'expo-haptics'
import type { LucideIcon } from 'lucide-react-native'
import { BookOpenText, CalendarDays, Orbit, Sun } from 'lucide-react-native'
import { useState } from 'react'
import { Platform, Pressable, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

import { Icon, Text } from '@/components/ui'
import { Diya, Toran } from '@/features/jyotish'
import { useThemeColors } from '@/lib/theme'

import type { TabBarProps } from './fun-tab-bar'

const ICONS: Record<string, LucideIcon> = {
  index: Sun,
  calendar: CalendarDays,
  kundli: Orbit,
  mantra: BookOpenText,
}

/**
 * A temple-door tab bar: a marigold toran hangs along its top edge and the jaap mala sits
 * in a raised diya at the centre.
 */
export function ToranTabBar({ state, descriptors, navigation }: TabBarProps) {
  const insets = useSafeAreaInsets()
  const { colors } = useThemeColors()
  const [width, setWidth] = useState(0)

  return (
    <View
      onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
      style={{ paddingBottom: Math.max(insets.bottom, 8), backgroundColor: colors.card }}
      className="border-t border-border"
    >
      <View className="absolute left-0 right-0" style={{ top: -1 }} pointerEvents="none">
        {width > 0 && <Toran width={width} height={18} />}
      </View>
      <View className="flex-row items-end px-2 pt-5">
        {state.routes.map((route, index) => {
          const focused = state.index === index
          const { options } = descriptors[route.key]!
          const label = typeof options.title === 'string' ? options.title : route.name
          const onPress = () => {
            const event = navigation.emit({
              type: 'tabPress',
              target: route.key,
              canPreventDefault: true,
            })
            if (Platform.OS !== 'web') void Haptics.selectionAsync()
            if (!focused && !event.defaultPrevented) navigation.navigate(route.name)
          }
          if (route.name === 'jaap') {
            return (
              <Pressable
                key={route.key}
                accessibilityRole="tab"
                accessibilityState={{ selected: focused }}
                accessibilityLabel={label}
                testID={`tab-${route.name}`}
                onPress={onPress}
                className="flex-1 items-center active:scale-95"
              >
                <View
                  className="-mt-9 size-16 items-center justify-center rounded-full border-4"
                  style={{
                    backgroundColor: focused ? colors.kumkum : colors.sandal,
                    borderColor: colors.card,
                    elevation: 6,
                    shadowColor: colors.saffron,
                    shadowOpacity: 0.35,
                    shadowRadius: 10,
                    shadowOffset: { width: 0, height: 4 },
                  }}
                >
                  <Diya size={38} lit />
                </View>
                <Text
                  className={`mt-0.5 text-[11px] ${focused ? 'font-sans-bold text-primary' : 'font-sans-medium text-muted-foreground'}`}
                  numberOfLines={1}
                >
                  {label}
                </Text>
              </Pressable>
            )
          }
          const icon = ICONS[route.name] ?? Sun
          return (
            <Pressable
              key={route.key}
              accessibilityRole="tab"
              accessibilityState={{ selected: focused }}
              accessibilityLabel={label}
              testID={`tab-${route.name}`}
              onPress={onPress}
              className="flex-1 items-center gap-0.5 pb-0.5 active:opacity-70"
            >
              <View
                className={`h-8 w-12 items-center justify-center rounded-full ${focused ? 'bg-secondary' : ''}`}
              >
                <Icon
                  as={icon}
                  size={21}
                  color={focused ? 'primary' : 'muted-foreground'}
                  strokeWidth={focused ? 2.4 : 1.8}
                />
              </View>
              <Text
                numberOfLines={1}
                adjustsFontSizeToFit
                minimumFontScale={0.8}
                className={`text-[11px] ${focused ? 'font-sans-bold text-primary' : 'font-sans-medium text-muted-foreground'}`}
              >
                {label}
              </Text>
            </Pressable>
          )
        })}
      </View>
    </View>
  )
}
