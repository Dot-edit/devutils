export type Lang = 'ar' | 'en'
export const tr = (lang: Lang, ar: string, en: string) => (lang === 'en' ? en : ar)

const UPPER = ['json', 'url', 'html', 'css', 'unix']
export const toolName = (lang: Lang, slug: string, ar: string) => lang === 'ar' ? ar :
  slug.split('-').map((w) => UPPER.includes(w) ? w.toUpperCase() : w[0].toUpperCase() + w.slice(1)).join(' ')

const CATEGORY: [string, string[]][] = [
  ['Data', ['json-formatter', 'json-minifier']],
  ['Encoding', ['base64-encoder', 'base64-decoder', 'url-encoder', 'url-decoder', 'html-escape', 'html-unescape']],
  ['Text', ['word-counter', 'remove-spaces', 'text-reverser', 'case-converter']],
  ['Design', ['color-picker']],
  ['Time', ['unix-timestamp-converter', 'time-converter']],
  ['Web', ['web-files-merger']],
]
export const categoryName = (lang: Lang, slug: string, ar: string) =>
  lang === 'ar' ? ar : CATEGORY.find(([, slugs]) => slugs.includes(slug))?.[0] ?? ar
