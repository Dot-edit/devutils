import { plex } from '../../components/shell/font';
import s from '../../components/shell/shell.module.css';

const PLANS = [
  { name: 'Free', color: '#94A3B8', features: ['الأدوات الأساسية', 'استخدام ضمن حدود محددة', 'حساب شخصي'] },
  { name: 'Pro', color: '#818CF8', features: ['مجموعة أوسع من الأدوات', 'حدود استخدام أعلى', 'خدمات متقدمة'] },
  { name: 'Premium', color: '#F59E0B', features: ['كل الخدمات المتقدمة', 'حدود استخدام موسعة', 'تدفقات عمل متقدمة'] },
];

export default function UpgradePage() {
  return (
    <main dir="rtl" className={`${s.root} ${s.page} ${plex.className}`}>
      <h1 className={s.center}>ترقية الحساب</h1>
      <p className={s.center}>الدفع الإلكتروني غير مفعّل بعد. هذه مقارنة بين الخطط.</p>
      <div className={s.plans}>
        {PLANS.map((p) => (
          <section key={p.name} className={s.plan}>
            <h2><i style={{ background: p.color }} /><span dir="ltr">{p.name}</span></h2>
            <ul>{p.features.map((f) => <li key={f}>{f}</li>)}</ul>
          </section>
        ))}
      </div>
    </main>
  );
}
