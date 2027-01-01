import Link from 'next/link'
import { redirect } from 'next/navigation'
import { supabaseServer } from '@/lib/supabase/server'
import ToolRunner from '@/components/ToolRunner'

const MSG: Record<string, string> = {
  upgrade_required: 'هذه الأداة متاحة ضمن الخطط المدفوعة.',
  limit_reached: 'وصلت إلى الحد الشهري لخطتك. يتجدد مع بداية الشهر القادم.',
  not_found: 'الأداة غير موجودة.',
}

export default async function ToolPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const sb = await supabaseServer()
  // البوابة تقرأ فقط ولا تسجّل استخدامًا. التسجيل يحدث عند تشغيل الأداة فعليًا.
  const { data: verdict, error: verdictErr } = await sb.rpc('check_tool_access', { p_slug: slug })
  if (verdictErr) console.error('access check failed:', verdictErr)
  if (verdict === 'unauthenticated') redirect('/login')
  const { data: tool } = await sb.from('tools').select('name_ar').eq('slug', slug).maybeSingle()

  return (
    <main className="page">
      <Link href="/" className="btn exit" aria-label="العودة إلى صفحة الأدوات">
        ← العودة إلى الأدوات
      </Link>
      <h1>{tool?.name_ar ?? 'أداة'}</h1>
      {verdict === 'ok' ? <ToolRunner slug={slug} /> : <p className="err">{MSG[verdict as string] ?? 'تعذّر فتح الأداة.'}</p>}
    </main>
  )
}
