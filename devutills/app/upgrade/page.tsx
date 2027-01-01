import Link from 'next/link'
import { getLang } from '@/lib/lang'
import s from '../../components/shell/shell.module.css'

const PLANS = [
  { name: 'Free', color: '#94A3B8', ar: ['الأدوات الأساسية', 'استخدام ضمن حدود محددة', 'حساب شخصي'], en: ['Essential tools', 'Usage within set limits', 'Personal account'] },
  { name: 'Pro', color: '#818CF8', ar: ['مجموعة أوسع من الأدوات', 'حدود استخدام أعلى', 'خدمات متقدمة'], en: ['A wider range of tools', 'Higher usage limits', 'Advanced services'] },
  { name: 'Premium', color: '#F59E0B', ar: ['كل الخدمات المتقدمة', 'حدود استخدام موسعة', 'تدفقات عمل متقدمة'], en: ['All advanced services', 'Expanded usage limits', 'Advanced workflows'] },
]

export default async function UpgradePage() {
  const en = (await getLang()) === 'en'
  return (
    <main dir={en ? 'ltr' : 'rtl'} className={`${s.root} ${s.page}`}>
      <Link href="/" className="btn exit">{en ? '← Back to tools' : '← العودة إلى الأدوات'}</Link>
      <h1 className={s.center}>{en ? 'Upgrade account' : 'ترقية الحساب'}</h1>
      <p className={s.center}>{en ? 'Online payments are not enabled yet. Here is a comparison of the plans.' : 'الدفع الإلكتروني غير مفعّل بعد. هذه مقارنة بين الخطط.'}</p>
      <div className={s.plans}>
        {PLANS.map((p) => (
          <section key={p.name} className={s.plan}>
            <h2><i style={{ background: p.color }} /><span dir="ltr">{p.name}</span></h2>
            <ul>{(en ? p.en : p.ar).map((feature) => <li key={feature}>{feature}</li>)}</ul>
          </section>
        ))}
      </div>
    </main>
  )
}
