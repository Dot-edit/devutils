'use client'
import { useState } from 'react'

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
    `كلمات: ${s.trim() ? s.trim().split(/\\s+/).length : 0}\\nأحرف: ${[...s].length}\\nأسطر: ${s ? s.split('\\n').length : 0}`,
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
  const fn = TOOLS[slug]
  if (!fn) return <p className="muted">هذه الأداة قيد التطوير.</p>

  function run() {
    try { setOutput(fn(input)); setError('') }
    catch { setOutput(''); setError('المدخل غير صالح لهذه الأداة.') }
  }

  return (
    <div style={{ display: 'grid', gap: 12 }}>
      <div className="split">
        <textarea value={input} onChange={(e) => setInput(e.target.value)} aria-label="المدخلات" placeholder="الصق المدخلات هنا" />
        <pre aria-label="النتيجة">{output}</pre>
      </div>
      <div className="actions">
        <button className="btn" onClick={run}>تشغيل</button>
        <button className="btn ghost" onClick={() => navigator.clipboard.writeText(output)} disabled={!output}>نسخ النتيجة</button>
        {error && <span className="err">{error}</span>}
      </div>
    </div>
  )
}
