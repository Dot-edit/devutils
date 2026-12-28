'use server'
import { consumeUse } from './usage'

type Input = { html: string; css: string; js: string; cssName: string; jsName: string }
const re = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

export async function mergeWebFiles(input: Input): Promise<{ status: string; output: string }> {
  const fail = (status: string) => ({ status, output: '' })
  const { html, css, js, cssName, jsName } = input
  if ([html, css, js, cssName, jsName].some((v) => typeof v !== 'string') || !html) return fail('invalid')
  if (Buffer.byteLength(html + css + js) > 900_000) return fail('too_large')

  // أداة مدفوعة: الفحص والتنفيذ على الخادم
  const status = await consumeUse('web-files-merger')
  if (status !== 'ok') return fail(status)

  let out = html
  if (css) {
    const tag = `<style>\n${css.replace(/<\\/style/gi, '<\\\\/style')}\n</style>`
    out = out.replace(new RegExp(`<link\\b[^>]*href=["'](?:\\./)?${re(cssName)}["'][^>]*>`, 'gi'), '')
    out = /<\\/head>/i.test(out) ? out.replace(/<\\/head>/i, () => `${tag}\n</head>`) : `${tag}\n${out}`
  }
  if (js) {
    const tag = `<script>\n${js.replace(/<\\/script/gi, '<\\\\/script')}\n</script>`
    out = out.replace(new RegExp(`<script\\b[^>]*src=["'](?:\\./)?${re(jsName)}["'][^>]*>\\s*</script>`, 'gi'), '')
    out = /<\\/body>/i.test(out)
      ? out.replace(/<\\/body>(?![\\s\\S]*<\\/body>)/i, () => `${tag}\n</body>`)
      : `${out}\n${tag}`
  }
  return { status: 'ok', output: out }
}
