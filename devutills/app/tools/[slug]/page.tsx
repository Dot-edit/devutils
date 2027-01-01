import Link from 'next/link'
import { redirect } from 'next/navigation'
import { supabaseServer } from '@/lib/supabase/server'
import { getLang } from '@/lib/lang'
import ToolRunner from '@/components/ToolRunner'

const MSG: Record<string, [string, string]> = {
  upgrade_required: ['هذه الأداة متاحة ضمن الخطط المدفوعة.', 'This tool is available on paid plans.'],
  limit_reached: ['وصلت إلى الحد الشهري لخطتك. يتجدد مع بداية الشهر القادم.', 'You have reached your monthly plan limit. It resets at the start of next month.'],
  not_found: ['الأداة غير موجودة.', 'Tool not found.'],
}

export default async function ToolPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const lang = await getLang()
  const en = lang === 'en'
  const sb = await supabaseServer()
  const { data: verdict, error: verdictErr } = await sb.rpc('check_tool_access', { p_slug: slug })
  if (verdictErr) console.error('access check failed:', verdictErr)
  if (verdict === 'unauthenticated') redirect('/login')
  const { data: tool } = await sb.from('tools').select('name_ar').eq('slug', slug).maybeSingle()
  const title = en ? slug.split('-').map((part) => ['json','url','html','css'].includes(part) ? part.toUpperCase() : part[0].toUpperCase() + part.slice(1)).join(' ') : tool?.name_ar ?? 'أداة'

  return (
    <main className="page" dir={en ? 'ltr' : 'rtl'}>
      <Link href="/" className="btn exit" aria-label={en ? 'Back to tools' : 'العودة إلى صفحة الأدوات'}>
        {en ? '← Back to tools' : '← العودة إلى الأدوات'}
      </Link>
      <h1>{title}</h1>
      {verdict === 'ok' ? <ToolRunner slug={slug} /> : <p className="err">{MSG[verdict as string]?.[en ? 1 : 0] ?? (en ? 'Could not open the tool.' : 'تعذّر فتح الأداة.')}</p>}
    </main>
  )
}
