'use client'
import { useState } from 'react'
import { supabaseBrowser } from '@/lib/supabase/client'

export default function Login() {
  const [email, setEmail] = useState('')
  const [state, setState] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle')

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setState('sending')
    const { error } = await supabaseBrowser().auth.signInWithOtp({
      email,
      options: { emailRedirectTo: `${location.origin}/auth/callback` },
    })
    setState(error ? 'error' : 'sent')
  }

  return (
    <main className="page" style={{ maxWidth: 420, marginTop: 80 }}>
      <h1>تسجيل الدخول إلى Devutills</h1>
      {state === 'sent' ? (
        <p>أرسلنا رابط الدخول إلى بريدك. افتحه من نفس المتصفح لإكمال الدخول.</p>
      ) : (
        <form onSubmit={submit} style={{ display: 'grid', gap: 12 }}>
          <input type="email" required placeholder="name@example.com" value={email}
                 onChange={(e) => setEmail(e.target.value)} aria-label="البريد الإلكتروني" />
          <button className="btn" disabled={state === 'sending'}>
            {state === 'sending' ? 'جارٍ الإرسال…' : 'إرسال رابط الدخول'}
          </button>
          {state === 'error' && <p className="err">تعذّر إرسال الرابط. تحقق من البريد وأعد المحاولة.</p>}
        </form>
      )}
    </main>
  )
}
