import { saveDomain } from '@/app/actions/auth'

const OPTIONS = [['entrepreneur', 'رائد أعمال'], ['designer', 'مصمم'], ['developer', 'مطور'], ['cybersecurity', 'أمن سيبراني'], ['other', 'أخرى']]

export default function Onboarding() {
  return (
    <main className="page">
      <h1>ما هو مجالك؟</h1>
      <form action={saveDomain} className="grid">
        {OPTIONS.map(([value, label]) => (
          <button key={value} name="domain" value={value} className="card" style={{ color: 'inherit', font: 'inherit', cursor: 'pointer' }}>
            {label}
          </button>
        ))}
      </form>
    </main>
  )
}
