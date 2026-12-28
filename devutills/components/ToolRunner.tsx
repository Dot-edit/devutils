'use client'
import { useState } from 'react'
import { consumeUse } from '@/app/actions/usage'

const b64e = (s: string) => { let r = ''; new TextEncoder().encode(s).forEach((c) => (r += String.fromCharCode(c))); return btoa(r) }
const b64d = (s: string) => new TextDecoder().decode(Uint8Array.from(atob(s.trim()), (c) => c.charCodeAt(0)))

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
   .replace(/"/g, '&quot;').replace(/'/g, '&#39;')

const unesc = (s: string) => {
  const d = document.createElement('textarea')
  d.innerHTML = s
  return d.value
}

const TOOLS: Record<string, (s: string) => string> = {
  'json-formatter': (s) => JSON.stringify(JSON.parse(s), null, 2),
  'json-minifier':  (s) => JSON.stringify(JSON.parse(s)),
  'base64-encoder': b64e,
  'base64-decoder': b64d,
  'word-counter': (s) =>
    \`كلمات: \${s.trim() ? s.trim().split(/\\s+/).length : 0}\\nأحرف: \${[...s].length}\\nأسطر: \${s ? s.split('\\n').length : 0}\`,
  'remove-spaces': (s) => s.replace(/\\s+/g, ''),
  'text-reverser': (s) => [...s].reverse().join(''),
  'url-encoder':   (s) => encodeURIComponent(s),
  'url-decoder':   (s) => decodeURIComponent(s),
  'html-escape':   esc,
  'html-unescape': unesc,
}

export default function ToolRunner({ slug }: { slug: string }) {
  const [input, setInput] = useState('')
  const [output, setOutput] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const fn = TOOLS[slug]
  if (!fn) return <p className="muted">هذه الأداة قيد التطوير.</p>

  async function run() {
    setError(''); setOutput('')
    let result: string
    try { result = fn(input) }           // المدخل الخاطئ لا يُحتسب
    catch { setError('المدخل غير صالح لهذه الأداة.'); return }

    setBusy(true)
    try {
      const status = await consumeUse(slug)
      if (status === 'ok') setOutput(result)
      else if (status === 'limit_reached') setError('وصلت إلى الحد الشهري لخطتك.')
      else if (status === 'unauthenticated') setError('سجّل الدخول أولاً.')
      else setError('تعذّر تشغيل الأداة.')
    } catch {
      setError('تعذّر الاتصال بالخادم.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div style={{ display: 'grid', gap: 12 }}>
      <div className="split">
        <textarea value={input} onChange={(e) => setInput(e.target.value)} aria-label="المدخلات" placeholder="الصق المدخلات هنا" />
        <pre aria-label="النتيجة">{output}</pre>
      </div>
      <div className="actions">
        <button className="btn" onClick={run} disabled={busy}>{busy ? 'جارٍ التشغيل…' : 'تشغيل'}</button>
        <button className="btn ghost" onClick={() => navigator.clipboard.writeText(output)} disabled={!output}>نسخ النتيجة</button>
        {error && <span className="err">{error}</span>}
      </div>
    </div>
  )
}
