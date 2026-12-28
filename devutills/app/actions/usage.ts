'use server'
import { supabaseServer } from '@/lib/supabase/server'
import { supabaseAdmin } from '@/lib/supabase/admin'

export async function consumeUse(slug: string): Promise<string> {
  const sb = await supabaseServer()
  const { data: { user } } = await sb.auth.getUser()
  if (!user) return 'unauthenticated'

  // معرّف المستخدم من الجلسة، وليس من المتصفح
  const { data, error } = await supabaseAdmin()
    .rpc('consume_tool_use', { p_user: user.id, p_slug: slug })

  if (error) { console.error('consume failed:', error.message); return 'error' }
  return data as string
}
