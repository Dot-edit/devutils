import Link from 'next/link'
import { saveDomain } from '@/app/actions/auth'
import { getLang } from '@/lib/lang'

const OPTIONS = [
  ['entrepreneur', 'رائد أعمال', 'Entrepreneur'],
  ['designer', 'مصمم', 'Designer'],
  ['developer', 'مطور', 'Developer'],
  ['cybersecurity', 'أمن سيبراني', 'Cybersecurity'],
  ['other', 'أخرى', 'Other'],
]

export default async function Onboarding() {
  const en = (await getLang()) === 'en'
  return (
    <main className="page" dir={en ? 'ltr' : 'rtl'}>
      <Link href="/" className="btn exit">{en ? '← Back to tools' : '← العودة إلى الأدوات'}</Link>
      <h1>{en ? 'Choose your field' : 'ما هو مجالك؟'}</h1>
      <form action={saveDomain} className="grid">
        {OPTIONS.map(([value, ar, english]) => (
          <button key={value} name="domain" value={value} className="card" style={{ color: 'inherit', font: 'inherit', cursor: 'pointer' }}>
            {en ? english : ar}
          </button>
        ))}
      </form>
    </main>
  )
}
