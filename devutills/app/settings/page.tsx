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

export default async function SettingsPage() {
  const lang = await getLang()
  const en = lang === 'en'
  return (
    <main className="page" dir={en ? 'ltr' : 'rtl'}>
      <Link href="/" className="btn exit">{en ? '← Back to tools' : '← العودة إلى الأدوات'}</Link>
      <h1>{en ? 'Settings' : 'الإعدادات'}</h1>
      <section className="card">
        <h2>{en ? 'Your field' : 'مجالك'}</h2>
        <p className="muted">{en ? 'Choose the field you want to prioritize. This helps sort tools for you.' : 'اختر المجال الذي تريد إعطاءه الأولوية لترتيب الأدوات المناسبة لك.'}</p>
        <form action={saveDomain} className="grid">
          {OPTIONS.map(([value, ar, english]) => (
            <button key={value} name="domain" value={value} className="card" style={{ color: 'inherit', font: 'inherit', cursor: 'pointer' }}>
              {en ? english : ar}
            </button>
          ))}
        </form>
      </section>
    </main>
  )
}
