'use client'
import { useState } from 'react'
import { mergeWebFiles } from '@/app/actions/merge'

const MSG: Record<string, string> = {
  unauthenticated: 'سجّل الدخول أولاً.',
  upgrade_required: 'هذه الأداة متاحة ضمن الخطط المدفوعة.',
  limit_reached: 'وصلت إلى الحد الشهري لخطتك.',
  too_large: 'مجموع الملفات يتجاوز 900 كيلوبايت.',
}
const FIELDS = [['html', 'ملف HTML', '.html,.htm'], ['css', 'ملف CSS (اختياري)', '.css'], ['js', 'ملف JavaScript (اختياري)', '.js']]

export default function FilesMerger() {
  const [files, setFiles] = useState<Record<string, File | undefined>>({})
  const [output, setOutput] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function run() {
    const { html, css, js } = files
    setError(''); setOutput('')
    if (!html) return setError('اختر ملف HTML.')
    if ([html, css, js].reduce((n, f) => n + (f?.size ?? 0), 0) > 900_000) return setError(MSG.too_large)
    setBusy(true)
    try {
      const res = await mergeWebFiles({
        html: await html.text(), css: (await css?.text()) ?? '', js: (await js?.text()) ?? '',
        cssName: css?.name ?? '', jsName: js?.name ?? '',
      })
      if (res.status === 'ok') setOutput(res.output)
      else setError(MSG[res.status] ?? 'تعذّر الدمج.')
    } catch { setError('تعذّر الاتصال بالخادم.') }
    finally { setBusy(false) }
  }

  function download() {
    const url = URL.createObjectURL(new Blob([output], { type: 'text/html' }))
    const a = document.createElement('a')
    a.href = url; a.download = 'merged.html'; a.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  return (
    <div style={{ display: 'grid', gap: 12 }}>
      {FIELDS.map(([key, label, accept]) => (
        <label key={key}>{label}
          <input type="file" accept={accept} onChange={(e) => { const f = e.target.files?.[0]; setFiles((p) => ({ ...p, [key]: f })) }} />
        </label>
      ))}
      <div className="actions">
        <button className="btn" onClick={run} disabled={busy}>{busy ? 'جارٍ الدمج…' : 'دمج'}</button>
        <button className="btn ghost" onClick={download} disabled={!output}>تنزيل الملف</button>
        {error && <span className="err">{error}</span>}
      </div>
      {output && <pre dir="ltr" style={{ maxHeight: 300, overflow: 'auto' }}>{output}</pre>}
    </div>
  )
}
