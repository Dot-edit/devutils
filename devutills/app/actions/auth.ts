'use server'
import { redirect } from 'next/navigation'
import { supabaseServer } from '@/lib/supabase/server'

const DOMAINS = ['developer', 'designer', 'cybersecurity', 'entrepreneur', 'other']

export async function signOut() {
  const sb = await supabaseServer()
  await sb.auth.signOut()
  redirect('/')
}

export async function saveDomain(formData: FormData) {
  const domain = String(formData.get('domain') ?? '')
  if (!DOMAINS.includes(domain)) return
  const sb = await supabaseServer()
  const { data: { user } } = await sb.auth.getUser()
  if (!user) redirect('/login')
  const { data, error } = await sb.from('profiles').update({ domain }).eq('id', user.id).select('id')
  if (error || !data?.length) throw new Error(error?.message ?? 'profile not found')
  redirect('/')
}
