import Svg, { Line, Polygon, Rect, Text as SvgText } from 'react-native-svg'

import { useThemeColors } from '@/lib/theme'

import type { Kundli } from '../kundli'

/** Where each house's grahas and its sign number sit, as fractions of the square */
const SPOTS: Record<
  number,
  { x: number; y: number; nx: number; ny: number; stack: 'row' | 'col' }
> = {
  1: { x: 0.5, y: 0.24, nx: 0.5, ny: 0.44, stack: 'row' },
  2: { x: 0.25, y: 0.085, nx: 0.25, ny: 0.175, stack: 'row' },
  3: { x: 0.085, y: 0.25, nx: 0.175, ny: 0.255, stack: 'col' },
  4: { x: 0.25, y: 0.5, nx: 0.44, ny: 0.505, stack: 'row' },
  5: { x: 0.085, y: 0.75, nx: 0.175, ny: 0.755, stack: 'col' },
  6: { x: 0.25, y: 0.915, nx: 0.25, ny: 0.83, stack: 'row' },
  7: { x: 0.5, y: 0.76, nx: 0.5, ny: 0.575, stack: 'row' },
  8: { x: 0.75, y: 0.915, nx: 0.75, ny: 0.83, stack: 'row' },
  9: { x: 0.915, y: 0.75, nx: 0.825, ny: 0.755, stack: 'col' },
  10: { x: 0.75, y: 0.5, nx: 0.56, ny: 0.505, stack: 'row' },
  11: { x: 0.915, y: 0.25, nx: 0.825, ny: 0.255, stack: 'col' },
  12: { x: 0.75, y: 0.085, nx: 0.75, ny: 0.175, stack: 'row' },
}

/**
 * The North Indian lagna chart: houses are fixed (the lagna on top, counting anticlockwise)
 * and each carries its sign number and the grahas in it.
 */
export function NorthChart({
  chart,
  size,
  label,
}: {
  chart: Kundli
  size: number
  /** Short name of a graha, with "R" for retrograde added by the chart */
  label: (graha: string) => string
}) {
  const { colors } = useThemeColors()
  const s = size
  const lagnaRashi = chart.lagna.rashi
  const byHouse = new Map<number, string[]>()
  for (const position of chart.grahas) {
    const list = byHouse.get(position.house) ?? []
    const name = label(position.graha)
    const retro = position.retrograde && position.graha !== 'rahu' && position.graha !== 'ketu'
    list.push(retro ? `${name}ᴿ` : name)
    byHouse.set(position.house, list)
  }
  const font = Math.max(10, Math.round(s / 26))
  const stroke = colors.kumkum

  return (
    <Svg width={s} height={s} viewBox={`0 0 ${s} ${s}`}>
      <Rect
        x={1}
        y={1}
        width={s - 2}
        height={s - 2}
        rx={6}
        fill={colors.card}
        stroke={stroke}
        strokeWidth={2}
      />
      <Polygon
        points={`${s / 2},1 1,${s / 2} ${s / 2},${s - 1} ${s - 1},${s / 2}`}
        fill={colors.secondary}
        opacity={0.35}
        stroke={stroke}
        strokeWidth={1.5}
      />
      <Polygon
        points={`${s / 2},2 ${s * 0.25},${s * 0.25} ${s / 2},${s / 2} ${s * 0.75},${s * 0.25}`}
        fill={colors.marigold}
        opacity={0.16}
      />
      <Line x1={1} y1={1} x2={s - 1} y2={s - 1} stroke={stroke} strokeWidth={1.5} />
      <Line x1={s - 1} y1={1} x2={1} y2={s - 1} stroke={stroke} strokeWidth={1.5} />
      {Object.entries(SPOTS).map(([key, spot]) => {
        const house = Number(key)
        const sign = ((lagnaRashi + house - 1) % 12) + 1
        const names = byHouse.get(house) ?? []
        const lines =
          spot.stack === 'col'
            ? names.map((name) => [name])
            : names.reduce<string[][]>((rows, name, i) => {
                if (i % 3 === 0) rows.push([])
                rows[rows.length - 1]!.push(name)
                return rows
              }, [])
        const lineHeight = font * 1.25
        const top = spot.y * s - ((lines.length - 1) * lineHeight) / 2
        return [
          <SvgText
            key={`n${house}`}
            x={spot.nx * s}
            y={spot.ny * s + font * 0.35}
            fontSize={font * 0.85}
            fontFamily="Mukta_600SemiBold"
            fill={colors['muted-foreground']}
            textAnchor="middle"
          >
            {sign}
          </SvgText>,
          ...lines.map((row, i) => (
            <SvgText
              key={`g${house}-${i}`}
              x={spot.x * s}
              y={top + i * lineHeight + font * 0.35}
              fontSize={font}
              fontFamily="Mukta_700Bold"
              fill={house === 1 ? colors.kumkum : colors.foreground}
              textAnchor="middle"
            >
              {row.join(' ')}
            </SvgText>
          )),
        ]
      })}
    </Svg>
  )
}
