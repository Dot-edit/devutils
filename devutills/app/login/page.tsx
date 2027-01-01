'use client'
import { useState } from 'react'
import { supabaseBrowser } from '@/lib/supabase/client'
import { useLang } from '@/components/LangProvider'

export default function Login() {
  const [email, setEmail] = useState('')
  const [state, setState] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle')
  const { lang, t } = useLang()
  const en = lang === 'en'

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
    <main className="page" dir={en ? 'ltr' : 'rtl'} style={{ maxWidth: 420, marginTop: 80 }}>
      <h1>{t('تسجيل الدخول إلى Devutills', 'Sign in to Devutills')}</h1>
      {state === 'sent' ? (
        <p>{t('أرسلنا رابط الدخول إلى بريدك. افتحه من نفس المتصفح لإكمال الدخول.', 'We sent a sign-in link to your email. Open it in this browser to finish signing in.')}</p>
      ) : (
        <form onSubmit={submit} style={{ display: 'grid', gap: 12 }}>
          <input type="email" required placeholder="name@example.com" value={email} onChange={(e) => setEmail(e.target.value)} aria-label={t('البريد الإلكتروني', 'Email address')} />
          <button className="btn" disabled={state === 'sending'}>{state === 'sending' ? t('جارٍ الإرسال…', 'Sending…') : t('إرسال رابط الدخول', 'Send sign-in link')}</button>
          {state === 'error' && <p className="err">{t('تعذّر إرسال الرابط. تحقق من البريد وأعد المحاولة.', 'Could not send the link. Check the email address and try again.')}</p>}
        </form>
      )}
    </main>
  )
}
