import './globals.css'
import type { Metadata } from 'next'
import { IBM_Plex_Sans_Arabic, Inter, JetBrains_Mono } from 'next/font/google'
import { LangProvider } from '@/components/LangProvider'
import { getLang } from '@/lib/lang'
import AppHeader from '@/components/shell/AppHeader'

const ar = IBM_Plex_Sans_Arabic({ subsets: ['arabic', 'latin'], weight: ['400', '500', '600'], variable: '--font-ar' })
const en = Inter({ subsets: ['latin'], variable: '--font-en' })
const mono = JetBrains_Mono({ subsets: ['latin'], variable: '--font-mono' })

export const metadata: Metadata = {
  title: 'Devutills',
  description: 'أدوات المطورين والمصممين ورواد الأعمال في منصة واحدة',
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const lang = await getLang()
  return (
    <html lang={lang} dir={lang === 'ar' ? 'rtl' : 'ltr'} className={`${ar.variable} ${en.variable} ${mono.variable}`}>
      <body>
        <LangProvider lang={lang}>
          <AppHeader />
          {children}
        </LangProvider>
      </body>
    </html>
  )
}
