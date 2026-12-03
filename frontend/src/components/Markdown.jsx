// Small, safe markdown renderer for tutor answers: fenced code, headings,
// bullet and numbered lists, bold, italics and inline code. No raw HTML.

function inline(text, keyBase) {
  const out = []
  const re = /(`[^`]+`|\*\*[^*]+\*\*|\*[^*\s][^*]*\*)/g
  let last = 0, m, i = 0
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index))
    const t = m[0]
    const k = `${keyBase}-${i++}`
    if (t.startsWith('`')) out.push(<code key={k} className="font-mono text-[0.86em] bg-kraft/70 px-1 py-px rounded-[2px]">{t.slice(1, -1)}</code>)
    else if (t.startsWith('**')) out.push(<strong key={k} className="font-semibold">{t.slice(2, -2)}</strong>)
    else out.push(<em key={k}>{t.slice(1, -1)}</em>)
    last = m.index + t.length
  }
  if (last < text.length) out.push(text.slice(last))
  return out
}

export default function Markdown({ content }) {
  const blocks = []
  const lines = content.replace(/\r/g, '').split('\n')
  let i = 0
  while (i < lines.length) {
    const line = lines[i]
    if (line.trim().startsWith('```')) {
      const lang = line.trim().slice(3)
      const code = []
      i++
      while (i < lines.length && !lines[i].trim().startsWith('```')) code.push(lines[i++])
      i++
      blocks.push(
        <pre key={blocks.length} className="code-surface p-3 my-2.5 overflow-x-auto text-[0.8rem] leading-5" data-lang={lang || undefined}><code>{code.join('\n')}</code></pre>
      )
      continue
    }
    const h = line.match(/^(#{1,4})\s+(.*)/)
    if (h) {
      blocks.push(<p key={blocks.length} className="font-display font-extrabold uppercase text-[1.1rem] leading-tight mt-3 mb-1">{inline(h[2], blocks.length)}</p>)
      i++; continue
    }
    if (/^\s*([-*•]|\d+[.)])\s+/.test(line)) {
      const ordered = /^\s*\d+[.)]/.test(line)
      const items = []
      while (i < lines.length && /^\s*([-*•]|\d+[.)])\s+/.test(lines[i])) {
        items.push(lines[i].replace(/^\s*([-*•]|\d+[.)])\s+/, ''))
        i++
      }
      const L = ordered ? 'ol' : 'ul'
      blocks.push(
        <L key={blocks.length} className={`${ordered ? 'list-decimal' : 'list-disc'} pl-5 my-1.5 space-y-1 marker:text-ash`}>
          {items.map((it, j) => <li key={j}>{inline(it, `${blocks.length}-${j}`)}</li>)}
        </L>
      )
      continue
    }
    if (!line.trim()) { i++; continue }
    const para = []
    while (i < lines.length && lines[i].trim() && !/^\s*([-*•]|\d+[.)])\s+|^#{1,4}\s|^\s*```/.test(lines[i])) para.push(lines[i++])
    blocks.push(<p key={blocks.length} className="my-1.5">{inline(para.join(' '), blocks.length)}</p>)
  }
  return <div className="text-[0.95rem] leading-relaxed">{blocks}</div>
}
