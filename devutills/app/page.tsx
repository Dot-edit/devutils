import Link from 'next/link'
import { supabaseServer } from '@/lib/supabase/server'
import { signOut } from '@/app/actions/auth'

const DOMAIN_COLOR: Record<string, string> = {
  developer: 'var(--dev)', designer: 'var(--design)', cybersecurity: 'var(--sec)', entrepreneur: 'var(--biz)',
}
const PLAN_COLOR: Record<string, string> = { free: 'var(--free)', pro: '#818CF8', premium: '#F59E0B' }

export default async function Home() {
  const sb = await supabaseServer()
  const { data: { user } } = await sb.auth.getUser()
  const { data: tools, error } = await sb.from('tools').select('slug,name_ar,category,domains').order('name_ar')
  if (error) throw new Error(error.message)

  let domain = ''
  let plan = 'free'
  let used = 0
  let limit: number | null = null

  if (user) {
    const now = new Date()
    const monthStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1)).toISOString()
    const [profile, sub, usage] = await Promise.all([
      sb.from('profiles').select('domain').eq('id', user.id).maybeSingle(),
      sb.from('subscriptions').select('plan_id').eq('user_id', user.id)
        .in('status', ['active', 'trialing', 'past_due']).limit(1).maybeSingle(),
      sb.from('usage_events').select('id', { count: 'exact', head: true })
        .eq('user_id', user.id).gte('created_at', monthStart),
    ])
    for (const r of [profile, sub, usage]) if (r.error) console.error(r.error.message)
    domain = profile.data?.domain ?? ''
    plan = sub.data?.plan_id ?? 'free'
    used = usage.count ?? 0
    const { data: planRow } = await sb.from('plans').select('monthly_usage_limit').eq('id', plan).maybeSingle()
    limit = planRow?.monthly_usage_limit ?? null
  }

  const { data: rows } = await sb.from('plan_tools').select('tool_slug').eq('plan_id', plan)
  const allowed = new Set((rows ?? []).map((r) => r.tool_slug))
  const sorted = [...(tools ?? [])].sort(
    (a, b) => Number(b.domains.includes(domain)) - Number(a.domains.includes(domain)))

  return (
    <>
      <header className="topbar">
        <strong>Devutills</strong>
        {user ? (
          <div className="actions">
            <span className="badge" style={{ ['--c' as string]: PLAN_COLOR[plan] }}>{plan}</span>
            <form action={signOut}><button className="btn ghost">خروج</button></form>
          </div>
        ) : (
          <Link href="/login" className="btn">تسجيل الدخول</Link>
        )}
      </header>
      <main className="page">
        <h1>الأدوات</h1>
        {user && (
          <p className="muted">
            استخدمت {used}{limit !== null && ` من ${limit}`} هذا الشهر ·{' '}
            <Link href="/onboarding">{domain ? 'تغيير المجال' : 'حدّد مجالك'}</Link>
          </p>
        )}
        <div className="grid">
          {sorted.map((t) => (
            <Link key={t.slug} href={`/tools/${t.slug}`} prefetch={false} className="card">
              <h2>{t.name_ar}</h2>
              <span className="badge" style={{ ['--c' as string]: DOMAIN_COLOR[t.domains[0]] }}>{t.category}</span>
              {!allowed.has(t.slug) && <span className="muted">ضمن الخطط المدفوعة</span>}
            </Link>
          ))}
        </div>
      </main>
    </>
  )
}
