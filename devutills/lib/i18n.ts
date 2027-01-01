export type Lang = 'ar' | 'en'
export const tr = (lang: Lang, ar: string, en: string) => (lang === 'en' ? en : ar)

const UPPER = ['json', 'url', 'html', 'css', 'unix']
export const toolName = (lang: Lang, slug: string, ar: string) => lang === 'ar' ? ar :
  slug.split('-').map((w) => UPPER.includes(w) ? w.toUpperCase() : w[0].toUpperCase() + w.slice(1)).join(' ')

const CATEGORY_EN: Record<string, string> = {
  data: 'Data',
  encoding: 'Encoding',
  text: 'Text',
  design: 'Design',
  time: 'Time',
  web: 'Web',
  developer: 'Developer',
  designer: 'Designer',
  cybersecurity: 'Cybersecurity',
  entrepreneur: 'Entrepreneur',
  other: 'Other',
}
const CATEGORY_AR: Record<string, string> = {
  data: 'البيانات',
  encoding: 'الترميز',
  text: 'النصوص',
  design: 'التصميم',
  time: 'الوقت',
  web: 'الويب',
  developer: 'المطورون',
  designer: 'التصميم',
  cybersecurity: 'الأمن السيبراني',
  entrepreneur: 'ريادة الأعمال',
  other: 'أخرى',
}
export const categoryName = (lang: Lang, _slug: string, category: string) => {
  const key = category.trim().toLowerCase()
  return (lang === 'en' ? CATEGORY_EN[key] : CATEGORY_AR[key]) ?? category
}
