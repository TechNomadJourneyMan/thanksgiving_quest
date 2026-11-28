/** Supported interface languages. Add a new code here + a column in every Text to add a language. */
export type Lang = 'en' | 'ru'

export const LANGS: { code: Lang; label: string; flag: string }[] = [
  { code: 'en', label: 'English', flag: 'EN' },
  { code: 'ru', label: 'Русский', flag: 'RU' },
]

/** A translatable piece of content. */
export type Text = Record<Lang, string>

export function pick(text: Text | string, lang: Lang): string {
  if (typeof text === 'string') return text
  return text[lang] ?? text.en
}

export function format(str: string, vars?: Record<string, string | number>): string {
  if (!vars) return str
  return str.replace(/\{(\w+)\}/g, (_, k) => (k in vars ? String(vars[k]) : `{${k}}`))
}

export function detectLang(): Lang {
  if (typeof navigator === 'undefined') return 'en'
  const langs = navigator.languages?.length ? navigator.languages : [navigator.language]
  for (const l of langs) {
    const code = l.toLowerCase().slice(0, 2)
    if (code === 'ru' || code === 'kk' || code === 'uk' || code === 'be' || code === 'ky' || code === 'uz') return 'ru'
    if (code === 'en') return 'en'
  }
  return 'en'
}
