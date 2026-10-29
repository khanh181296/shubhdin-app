import en from '@/translations/en.json'
import hi from '@/translations/hi.json'

export const resources = {
  en: { translation: en },
  hi: { translation: hi },
} as const

export type Language = keyof typeof resources

export const LANGUAGES: { code: Language; label: string }[] = [
  { code: 'hi', label: 'हिन्दी' },
  { code: 'en', label: 'English' },
]

export const FALLBACK_LANGUAGE: Language = 'en'

export const isSupportedLanguage = (code: unknown): code is Language =>
  typeof code === 'string' && code in resources
