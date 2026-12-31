import { supabaseServer } from '@/lib/supabase/server';
import HeaderClient from './HeaderClient';

export default async function AppHeader() {
  const sb = await supabaseServer();
  const { data: { user } } = await sb.auth.getUser();

  let plan = 'free';
  let domain = '';
  if (user) {
    const [profile, sub] = await Promise.all([
      sb.from('profiles').select('domain').eq('id', user.id).maybeSingle(),
      sb.from('subscriptions').select('plan_id').eq('user_id', user.id)
        .in('status', ['active', 'trialing', 'past_due']).limit(1).maybeSingle(),
    ]);
    for (const r of [profile, sub]) if (r.error) console.error(r.error.message);
    domain = profile.data?.domain ?? '';
    plan = sub.data?.plan_id ?? 'free';
  }

  // لا نرمي خطأ هنا: فشل الـ layout يُسقط الموقع كله
  const [tools, access] = await Promise.all([
    sb.from('tools').select('slug,name_ar,category,domains').order('name_ar'),
    sb.from('plan_tools').select('tool_slug').eq('plan_id', plan),
  ]);
  for (const r of [tools, access]) if (r.error) console.error(r.error.message);

  const allowed = new Set((access.data ?? []).map((r) => r.tool_slug));
  const items = [...(tools.data ?? [])]
    .sort((a, b) => Number(b.domains.includes(domain)) - Number(a.domains.includes(domain)))
    .map((t) => ({ slug: t.slug, name: t.name_ar, category: t.category, paid: !allowed.has(t.slug) }));

  return <HeaderClient tools={items} loggedIn={!!user} plan={plan} />;
}
