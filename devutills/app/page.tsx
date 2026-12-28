import Link from 'next/link'
import { supabaseServer } from '@/lib/supabase/server'

const DOMAIN_COLOR: Record<string, string> = {
  developer: 'var(--dev)', designer: 'var(--design)', cybersecurity: 'var(--sec)', entrepreneur: 'var(--biz)',
}

export default async function Home() {
  const sb = await supabaseServer()
  const { data: { user } } = await sb.auth.getUser()

  const { data: tools, error: toolsErr } = await sb
    .from('tools')
    .select('slug,name_ar,category,domains')
    .order('name_ar')

  if (toolsErr) throw new Error(toolsErr.message)

  const profile = user
    ? (await sb.from('profiles').select('domain').eq('id', user.id).maybeSingle()).data
    : null
  const sub = user
    ? (await sb.from('subscriptions').select('plan_id').eq('user_id', user.id)
        .in('status', ['active', 'trialing']).limit(1).maybeSingle()).data
    : null

  const mine = profile?.domain ?? ''
  const sorted = [...(tools ?? [])].sort(
    (a, b) => Number(b.domains.includes(mine)) - Number(a.domains.includes(mine)))

  return (
    <>
      <header className="topbar">
        <strong>Devutills</strong>
        <span className="badge" style={{ ['--c' as string]: 'var(--free)' }}>{sub?.plan_id ?? 'free'}</span>
      </header>
      <main className="page">
        <h1>الأدوات</h1>
        <div className="grid">
          {sorted.map((t) => (
            <Link key={t.slug} href={`/tools/${t.slug}`} prefetch={false} className="card">
              <h2>{t.name_ar}</h2>
              <span className="badge" style={{ ['--c' as string]: DOMAIN_COLOR[t.domains[0]] }}>{t.category}</span>
            </Link>
          ))}
        </div>
      </main>
    </>
  )
}
