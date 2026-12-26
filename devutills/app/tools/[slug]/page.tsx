import Link from 'next/link'
import { redirect } from 'next/navigation'
import { supabaseServer } from '@/lib/supabase/server'
import ToolRunner from '@/components/ToolRunner'

const MSG: Record<string, string> = {
  upgrade_required: 'هذه الأداة متاحة ضمن الخطط المدفوعة.',
  limit_reached: 'وصلت إلى الحد اليومي لخطتك. يتجدد غداً.',
  not_found: 'الأداة غير موجودة.',
}

export default async function ToolPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const sb = await supabaseServer()
  // البوابة الحقيقية: القرار يُتخذ في قاعدة البيانات لا في الواجهة.
  // ملاحظة: هنا يُحتسب الاستخدام عند فتح الأداة؛ الأدوات التي تعمل على الخادم تستدعي use_tool عند كل تشغيل.
  const { data: verdict } = await sb.rpc('use_tool', { p_slug: slug })
  if (verdict === 'unauthenticated') redirect('/login')
  const { data: tool } = await sb.from('tools').select('name_ar').eq('slug', slug).maybeSingle()

  return (
    <main className="page">
      <Link href="/">← الأدوات</Link>
      <h1>{tool?.name_ar ?? 'أداة'}</h1>
      {verdict === 'ok' ? <ToolRunner slug={slug} /> : <p className="err">{MSG[verdict as string] ?? 'تعذّر فتح الأداة.'}</p>}
    </main>
  )
}
