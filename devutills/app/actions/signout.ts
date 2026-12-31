'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { supabaseServer } from '@/lib/supabase/server';

export async function signOut() {
  const sb = await supabaseServer();
  const { error } = await sb.auth.signOut();
  if (error) console.error(error.message);
  revalidatePath('/', 'layout');
  redirect('/login');
}
