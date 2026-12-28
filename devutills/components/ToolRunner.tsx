'use client'
import { useState } from 'react'
import { consumeUse } from '@/app/actions/usage'
import FilesMerger from '@/components/FilesMerger'

const b64e = (s: string) => { let r = ''; new TextEncoder().encode(s).forEach((c) => (r += String.fromCharCode(c))); return btoa(r) }
const b64d = (s: string) => new TextDecoder().decode(Uint8Array.from(atob(s.trim()), (c) => c.charCodeAt(0)))
const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;')
const unesc = (s: string) => { const d = document.createElement('textarea'); d.innerHTML = s; return d.value }

// فارغ = الآن، أرقام = Unix timestamp، غير ذلك = تاريخ
function toDate(s: string) {
  const v = s.trim()
  const d = !v ? new Date() : /^\d+$/.test(v) ? new Date(Number(v) * (v.length <= 10 ? 1000 : 1)) : new Date(v)
  if (Number.isNaN(d.getTime())) throw new Error('bad date')
  return d
}

const ZONES = [['عدن', 'Asia/Aden'], ['UTC', 'UTC'], ['لندن', 'Europe/London'], ['نيويورك', 'America/New_York'], ['طوكيو', 'Asia/Tokyo']]

function colorInfo(s: string) {
  const m = s.trim().match(/^#?([0-9a-f]{6})$/i)
  if (!m) throw new Error('bad color')
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(m[1].slice(i, i + 2), 16))
  const [x, y, z] = [r, g, b].map((v) => v / 255)
  const max = Math.max(x, y, z), min = Math.min(x, y, z), d = max - min, l = (max + min) / 2
  const sat = d ? d / (1 - Math.abs(2 * l - 1)) : 0
  let h = 0
  if (d) h = max === x ? ((y - z) / d) % 6 : max === y ? (z - x) / d + 2 : (x - y) / d + 4
  h = Math.round(h * 60 + 360) % 360
  return `HEX: #${m[1].toUpperCase()}\nRGB: rgb(${r}, ${g}, ${b})\nHSL: hsl(${h}, ${Math.round(sat * 100)}%, ${Math.round(l * 100)}%)`
}

const TOOLS: Record<string, (s: string) => string> = {
  'json-formatter': (s) => JSON.stringify(JSON.parse(s), null, 2),
  'json-minifier': (s) => JSON.stringify(JSON.parse(s)),
  'base64-encoder': b64e,
  'base64-decoder': b64d,
  'word-counter': (s) =>
    `كلمات: ${s.trim() ? s.trim().split(/\s+/).length : 0}\nأحرف: ${[...s].length}\nأسطر: ${s ? s.split('\n').length : 0}`,
  'remove-spaces': (s) => s.replace(/\s+/g, ''),
  'text-reverser': (s) => [...s].reverse().join(''),
  'url-encoder': (s) => encodeURIComponent(s),
  'url-decoder': (s) => decodeURIComponent(s),
  'html-escape': esc,
  'html-unescape': unesc,
  'case-converter': (s) =>
    `UPPER:\n${s.toUpperCase()}\n\nlower:\n${s.toLowerCase()}\n\nTitle:\n${s.toLowerCase().replace(/(^|\s)(\S)/g, (_, a, c) => a + c.toUpperCase())}`,
  'color-picker': colorInfo,
  'unix-timestamp-converter': (s) => {
    const d = toDate(s)
    return `Timestamp: ${Math.floor(d.getTime() / 1000)}\nISO (UTC): ${d.toISOString()}\nLocal: ${d.toLocaleString('en-GB')}`
  },
  'time-converter': (s) => {
    const d = toDate(s)
    return ZONES.map(([name, tz]) => `${name}: ${d.toLocaleString('en-GB', { timeZone: tz })}`).join('\n')
  },
}

const HINT: Record<string, string> = {
  'color-picker': '#4F46E5',
  'unix-timestamp-converter': '1767225600 أو 2027-01-01T12:00 (فارغ = الآن)',
  'time-converter': '2027-01-01T12:00 بتوقيت جهازك (فارغ = الآن)',
}

export default function ToolRunner({ slug }: { slug: string }) {
  const [input, setInput] = useState('')
  const [output, setOutput] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  if (slug === 'web-files-merger') return <FilesMerger />
  const fn = TOOLS[slug]
  if (!fn) return <p className="muted">هذه الأداة قيد التطوير.</p>

  async function run() {
    setError(''); setOutput('')
    let result: string
    try { result = fn(input) }
    catch { setError('المدخل غير صالح لهذه الأداة.'); return }
    setBusy(true)
    try {
      const status = await consumeUse(slug)
      if (status === 'ok') setOutput(result)
      else if (status === 'limit_reached') setError('وصلت إلى الحد الشهري لخطتك.')
      else if (status === 'unauthenticated') setError('سجّل الدخول أولاً.')
      else setError('تعذّر تشغيل الأداة.')
    } catch { setError('تعذّر الاتصال بالخادم.') }
    finally { setBusy(false) }
  }

  return (
    <div style={{ display: 'grid', gap: 12 }}>
      {slug === 'color-picker' && (
        <input type="color" aria-label="اختر لوناً" onChange={(e) => setInput(e.target.value)} />
      )}
      <div className="split">
        <textarea value={input} onChange={(e) => setInput(e.target.value)} aria-label="المدخلات" placeholder={HINT[slug] ?? 'الصق المدخلات هنا'} />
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
