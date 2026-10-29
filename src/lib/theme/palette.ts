export const COLOR_TOKENS = [
  'background',
  'foreground',
  'card',
  'card-foreground',
  'muted',
  'muted-foreground',
  'primary',
  'primary-foreground',
  'secondary',
  'secondary-foreground',
  'destructive',
  'destructive-foreground',
  'success',
  'warning',
  'border',
  'input',
  'ring',
  'overlay',
  'saffron',
  'marigold',
  'kumkum',
  'sandal',
  'leaf',
] as const

export type ColorToken = (typeof COLOR_TOKENS)[number]
export type ColorSchemeName = 'light' | 'dark'

/** RGB channels, mirrored as CSS variables in src/global.css */
export const palette: Record<ColorSchemeName, Record<ColorToken, string>> = {
  light: {
    background: '253 246 233',
    foreground: '61 22 10',
    card: '255 252 245',
    'card-foreground': '61 22 10',
    muted: '246 232 208',
    'muted-foreground': '128 88 62',
    primary: '180 68 28',
    'primary-foreground': '255 255 255',
    secondary: '252 224 176',
    'secondary-foreground': '110 42 10',
    destructive: '190 30 45',
    'destructive-foreground': '255 255 255',
    success: '46 125 70',
    warning: '200 130 16',
    border: '236 214 180',
    input: '220 192 150',
    ring: '180 68 28',
    overlay: '40 14 6',
    saffron: '232 112 22',
    marigold: '245 166 30',
    kumkum: '172 22 44',
    sandal: '244 226 194',
    leaf: '58 120 60',
  },
  dark: {
    background: '26 13 8',
    foreground: '250 236 212',
    card: '42 22 13',
    'card-foreground': '250 236 212',
    muted: '56 31 19',
    'muted-foreground': '200 160 125',
    primary: '246 146 48',
    'primary-foreground': '40 14 6',
    secondary: '78 40 20',
    'secondary-foreground': '252 224 176',
    destructive: '255 120 120',
    'destructive-foreground': '40 10 10',
    success: '120 200 130',
    warning: '250 190 80',
    border: '82 46 28',
    input: '100 60 38',
    ring: '246 146 48',
    overlay: '0 0 0',
    saffron: '246 140 48',
    marigold: '250 186 64',
    kumkum: '214 68 56',
    sandal: '72 44 28',
    leaf: '124 192 112',
  },
}

export function toRgb(channels: string, alpha = 1) {
  const [r, g, b] = channels.split(' ')
  return alpha === 1 ? `rgb(${r}, ${g}, ${b})` : `rgba(${r}, ${g}, ${b}, ${alpha})`
}

export function getColors(scheme: ColorSchemeName) {
  return Object.fromEntries(
    COLOR_TOKENS.map((token) => [token, toRgb(palette[scheme][token])]),
  ) as Record<ColorToken, string>
}
