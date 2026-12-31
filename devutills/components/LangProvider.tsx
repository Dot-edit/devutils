'use client'
import { createContext, useContext } from 'react'
import { useRouter } from 'next/navigation'
import { tr, type Lang } from '@/lib/i18n'

const Ctx = createContext<Lang>('ar')
export function LangProvider({ lang, children }: { lang: Lang; children: React.ReactNode }) {
  return <Ctx.Provider value={lang}>{children}</Ctx.Provider>
}

export function useLang() {
  const lang = useContext(Ctx)
  const router = useRouter()
  return {
    lang,
    t: (ar: string, en: string) => tr(lang, ar, en),
    toggle() {
      document.cookie = `du-lang=${lang === 'ar' ? 'en' : 'ar'}; path=/; max-age=31536000; samesite=lax`
      router.refresh()
    },
  }
}
