import Link from 'next/link'
import { supabaseServer } from '@/lib/supabase/server'
import { getLang } from '@/lib/lang'

const DOMAIN_COLOR: Record<string, string> = {
  developer: 'var(--dev)', designer: 'var(--design)', cybersecurity: 'var(--sec)', entrepreneur: 'var(--biz)',
}
const PLAN_COLOR: Record<string, string> = { free: 'var(--free)', pro: '#818CF8', premium: '#F59E0B' }

export default async function Home() {
  const lang = await getLang()
  const en = lang === 'en'
  const sb = await supabaseServer()
  const { data: { user } } = await sb.auth.getUser()
  const { data: tools, error } = await sb.from('tools').select('slug,name_ar,category,domains').order('name_ar')
  if (error) throw new Error(error.message)

  let domain = ''
  let used = 0
  let limit: number | null = null
  let plan = 'free'
  if (user) {
    const now = new Date()
    const monthStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1)).toISOString()
    const [profile, sub, usage] = await Promise.all([
      sb.from('profiles').select('domain').eq('id', user.id).maybeSingle(),
      sb.from('subscriptions').select('plan_id').eq('user_id', user.id).in('status', ['active', 'trialing', 'past_due']).limit(1).maybeSingle(),
      sb.from('usage_events').select('id', { count: 'exact', head: true }).eq('user_id', user.id).gte('created_at', monthStart),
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
  const sorted = [...(tools ?? [])].sort((a, b) => Number(b.domains.includes(domain)) - Number(a.domains.includes(domain)))

  return (
    <main className="page" dir={en ? 'ltr' : 'rtl'}>
      <h1>{en ? 'Tools' : 'الأدوات'}</h1>
      {user && <p className="muted">
        {en ? `Used ${used}${limit !== null ? ` of ${limit}` : ''} this month · ` : `استخدمت ${used}${limit !== null ? ` من ${limit}` : ''} هذا الشهر · `}
        <Link href="/settings">{en ? 'Settings' : 'الإعدادات'}</Link>
      </p>}
      <div className="grid">
        {sorted.map((tool) => <Link key={tool.slug} href={`/tools/${tool.slug}`} prefetch={false} className="card">
          <h2>{en ? tool.slug.split('-').map((part) => part.toUpperCase() === 'JSON' || part.toUpperCase() === 'URL' || part.toUpperCase() === 'HTML' ? part.toUpperCase() : part[0].toUpperCase() + part.slice(1)).join(' ') : tool.name_ar}</h2>
          <span className="badge" style={{ ['--c' as string]: DOMAIN_COLOR[tool.domains[0]] }}>{en ? ({ developer: 'Developer', designer: 'Designer', cybersecurity: 'Cybersecurity', entrepreneur: 'Entrepreneur', other: 'Other' } as Record<string, string>)[tool.domains[0]] ?? tool.category : tool.category}</span>
          {!allowed.has(tool.slug) && <span className="muted">{en ? 'Paid plans' : 'ضمن الخطط المدفوعة'}</span>}
        </Link>)}
      </div>
    </main>
  )
}
