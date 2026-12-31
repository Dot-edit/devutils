import { cookies } from 'next/headers'
import type { Lang } from './i18n'

export async function getLang(): Promise<Lang> {
  return (await cookies()).get('du-lang')?.value === 'en' ? 'en' : 'ar'
}
