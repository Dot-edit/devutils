import './globals.css'
import type { Metadata } from 'next'
import { IBM_Plex_Sans_Arabic, Inter, JetBrains_Mono } from 'next/font/google'
import AppHeader from '@/components/shell/AppHeader'

const ar = IBM_Plex_Sans_Arabic({ subsets: ['arabic', 'latin'], weight: ['400', '500', '600'], variable: '--font-ar' })
const en = Inter({ subsets: ['latin'], variable: '--font-en' })
const mono = JetBrains_Mono({ subsets: ['latin'], variable: '--font-mono' })

export const metadata: Metadata = {
  title: 'Devutills',
  description: 'أدوات المطورين والمصممين ورواد الأعمال في منصة واحدة',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl" className={`${ar.variable} ${en.variable} ${mono.variable}`}>
      <body>
        <AppHeader />
        {children}
      </body>
    </html>
  )
}
