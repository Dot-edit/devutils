'use client'
import { useState } from 'react'
import { consumeUse } from '@/app/actions/usage'
import FilesMerger from '@/components/FilesMerger'
import { useLang } from '@/components/LangProvider'

const b64e = (s: string) => { let r = ''; new TextEncoder().encode(s).forEach((c) => (r += String.fromCharCode(c))); return btoa(r) }
const b64d = (s: string) => new TextDecoder().decode(Uint8Array.from(atob(s.trim()), (c) => c.charCodeAt(0)))
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;')
const unesc = (s: string) => { const d = document.createElement('textarea'); d.innerHTML = s; return d.value }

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
  'base64-encoder': b64e, 'base64-decoder': b64d,
  'word-counter': (s) => `كلمات: ${s.trim() ? s.trim().split(/\s+/).length : 0}\nأحرف: ${[...s].length}\nأسطر: ${s ? s.split('\n').length : 0}`,
  'remove-spaces': (s) => s.replace(/\s+/g, ''),
  'text-reverser': (s) => [...s].reverse().join(''),
  'url-encoder': (s) => encodeURIComponent(s), 'url-decoder': (s) => decodeURIComponent(s),
  'html-escape': esc, 'html-unescape': unesc,
  'case-converter': (s) => `UPPER:\n${s.toUpperCase()}\n\nlower:\n${s.toLowerCase()}\n\nTitle:\n${s.toLowerCase().replace(/(^|\s)(\S)/g, (_, a, c) => a + c.toUpperCase())}`,
  'color-picker': colorInfo,
  'unix-timestamp-converter': (s) => { const d = toDate(s); return `Timestamp: ${Math.floor(d.getTime() / 1000)}\nISO (UTC): ${d.toISOString()}\nLocal: ${d.toLocaleString('en-GB')}` },
  'time-converter': (s) => { const d = toDate(s); return ZONES.map(([name, tz]) => `${name}: ${d.toLocaleString('en-GB', { timeZone: tz })}`).join('\n') },
}

const HINT: Record<string, string> = {
  'color-picker': '#4F46E5',
  'unix-timestamp-converter': '1767225600 أو 2027-01-01T12:00 (فارغ = الآن)',
  'time-converter': '2027-01-01T12:00 بتوقيت جهازك (فارغ = الآن)',
}
const EN_HINT: Record<string, string> = {
  'unix-timestamp-converter': '1767225600 or 2027-01-01T12:00 (empty = now)',
  'time-converter': '2027-01-01T12:00 in your device timezone (empty = now)',
}

export default function ToolRunner({ slug }: { slug: string }) {
  const [input, setInput] = useState('')
  const [output, setOutput] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const { lang, t } = useLang()
  const en = lang === 'en'
  if (slug === 'web-files-merger') return <FilesMerger />
  const fn = TOOLS[slug]
  if (!fn) return <p className="muted">{t('هذه الأداة قيد التطوير.', 'This tool is under development.')}</p>

  async function run() {
    setError(''); setOutput('')
    let result: string
    try {
      result = fn(input)
      if (en) {
        result = result.replace('كلمات:', 'Words:').replace('أحرف:', 'Characters:').replace('أسطر:', 'Lines:')
          .replace('Timestamp:', 'Timestamp:').replace('Local:', 'Local time:')
          .replace('لندن:', 'London:').replace('نيويورك:', 'New York:').replace('طوكيو:', 'Tokyo:').replace('عدن:', 'Aden:')
      }
    } catch { setError(t('المدخل غير صالح لهذه الأداة.', 'The input is not valid for this tool.')); return }
    setBusy(true)
    try {
      const status = await consumeUse(slug)
      if (status === 'ok') setOutput(result)
      else if (status === 'limit_reached') setError(t('وصلت إلى الحد الشهري لخطتك.', 'You have reached your monthly plan limit.'))
      else if (status === 'unauthenticated') setError(t('سجّل الدخول أولاً.', 'Please sign in first.'))
      else setError(t('تعذّر تشغيل الأداة.', 'Could not run the tool.'))
    } catch { setError(t('تعذّر الاتصال بالخادم.', 'Could not connect to the server.')) }
    finally { setBusy(false) }
  }

  return (
    <div dir={en ? 'ltr' : 'rtl'} style={{ display: 'grid', gap: 12 }}>
      {slug === 'color-picker' && <input type="color" aria-label={t('اختر لوناً', 'Choose a color')} onChange={(e) => setInput(e.target.value)} />}
      <div className="split">
        <textarea value={input} onChange={(e) => setInput(e.target.value)} aria-label={t('المدخلات', 'Input')} placeholder={EN_HINT[slug] && en ? EN_HINT[slug] : HINT[slug] ?? t('الصق المدخلات هنا', 'Paste your input here')} />
        <pre aria-label={t('النتيجة', 'Output')}>{output}</pre>
      </div>
      <div className="actions">
        <button className="btn" onClick={run} disabled={busy}>{busy ? t('جارٍ التشغيل…', 'Running…') : t('تشغيل', 'Run')}</button>
        <button className="btn ghost" onClick={() => navigator.clipboard.writeText(output)} disabled={!output}>{t('نسخ النتيجة', 'Copy result')}</button>
        {error && <span className="err">{error}</span>}
      </div>
    </div>
  )
}
