import { View } from 'react-native'
import Svg, { Circle, Defs, Ellipse, G, Path, RadialGradient, Stop } from 'react-native-svg'

import { useThemeColors } from '@/lib/theme'

/** A marigold-and-mango-leaf garland hung across the top of a card or bar */
export function Toran({ width, height = 22 }: { width: number; height?: number }) {
  const { colors } = useThemeColors()
  const step = 26
  const count = Math.ceil(width / step) + 1
  return (
    <Svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
      <Path d={`M0 3 H${width}`} stroke={colors.kumkum} strokeWidth={2} />
      {Array.from({ length: count }, (_, i) => {
        const x = i * step
        return i % 2 === 0 ? (
          <G key={i}>
            <Path d={`M${x} 3 v6`} stroke={colors.marigold} strokeWidth={1.4} />
            <Circle cx={x} cy={12} r={5.5} fill={colors.marigold} />
            <Circle cx={x} cy={12} r={2.6} fill={colors.saffron} />
          </G>
        ) : (
          <Path
            key={i}
            d={`M${x - 5} 3 Q${x} ${height + 2} ${x + 5} 3 Z`}
            fill={colors.leaf}
            opacity={0.9}
          />
        )
      })}
    </Svg>
  )
}

/** An oil lamp with a flame; `lit` adds a soft glow */
export function Diya({ size = 28, lit = true }: { size?: number; lit?: boolean }) {
  const { colors } = useThemeColors()
  return (
    <Svg width={size} height={size} viewBox="0 0 48 48">
      <Defs>
        <RadialGradient id="glow" cx="24" cy="16" r="16" gradientUnits="userSpaceOnUse">
          <Stop offset="0" stopColor={colors.marigold} stopOpacity={0.55} />
          <Stop offset="1" stopColor={colors.marigold} stopOpacity={0} />
        </RadialGradient>
      </Defs>
      {lit && <Circle cx={24} cy={16} r={16} fill="url(#glow)" />}
      <Path
        d="M24 4 C28 10 29 14 24 21 C19 14 20 10 24 4 Z"
        fill={lit ? colors.saffron : colors['muted-foreground']}
      />
      <Path d="M24 11 C26 14 26 16 24 19 C22 16 22 14 24 11 Z" fill={colors.marigold} />
      <Path d="M6 26 H42 C40 36 33 41 24 41 C15 41 8 36 6 26 Z" fill={colors.kumkum} />
      <Path d="M10 30 H38" stroke={colors.marigold} strokeWidth={2} strokeLinecap="round" />
      <Ellipse cx={24} cy={26} rx={18} ry={3} fill={colors.primary} />
    </Svg>
  )
}

/**
 * The Moon as it looks on this tithi: `phase` 0 is new, 0.5 full, waxing on the right
 * (as seen from India). Drawn with a lit half and an elliptical terminator.
 */
export function MoonDisc({ phase, size = 56 }: { phase: number; size?: number }) {
  const { colors } = useThemeColors()
  const r = size / 2 - 1
  const c = size / 2
  const waxing = phase < 0.5
  // Terminator half-width: +r at new moon, 0 at quarter, -r at full
  const k = Math.cos(phase * 2 * Math.PI) * r
  // The Moon keeps its own colours in both themes
  const lit = '#FFF3D6'
  const dark = '#1A0D08'
  const side = waxing ? 1 : 0
  const d = `M${c} ${c - r} A${r} ${r} 0 0 ${side} ${c} ${c + r} A${Math.abs(k)} ${r} 0 0 ${
    k > 0 ? 1 - side : side
  } ${c} ${c - r} Z`
  return (
    <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      <Circle cx={c} cy={c} r={r} fill={dark} opacity={0.45} />
      <Path d={d} fill={lit} />
      <Circle cx={c} cy={c} r={r} fill="none" stroke={colors.marigold} strokeWidth={1.2} />
    </Svg>
  )
}

/** A rangoli medallion: rings of petals around a dot */
export function Rangoli({ size = 120, opacity = 1 }: { size?: number; opacity?: number }) {
  const { colors } = useThemeColors()
  const c = 60
  const ring = (count: number, radius: number, length: number, color: string, turn = 0) =>
    Array.from({ length: count }, (_, i) => {
      const angle = (i * 360) / count + turn
      return (
        <Path
          key={`${radius}-${i}`}
          d={`M${c} ${c - radius} q${length / 3} ${-length / 2} 0 ${-length} q${-length / 3} ${length / 2} 0 ${length} Z`}
          fill={color}
          transform={`rotate(${angle} ${c} ${c})`}
        />
      )
    })
  return (
    <View style={{ opacity }} pointerEvents="none">
      <Svg width={size} height={size} viewBox="0 0 120 120">
        {ring(16, 38, 18, colors.leaf, 11.25)}
        {ring(16, 30, 22, colors.marigold)}
        {ring(8, 16, 14, colors.kumkum, 22.5)}
        <Circle cx={c} cy={c} r={9} fill={colors.saffron} />
        <Circle cx={c} cy={c} r={4} fill={colors.sandal} />
        {Array.from({ length: 24 }, (_, i) => {
          const a = (i * Math.PI) / 12
          return (
            <Circle
              key={i}
              cx={c + Math.cos(a) * 57}
              cy={c + Math.sin(a) * 57}
              r={1.6}
              fill={colors.kumkum}
            />
          )
        })}
      </Svg>
    </View>
  )
}
