import { useRef } from 'react'

/**
 * Plain textarea editor with a line gutter. Tab indents 4 spaces;
 * press Esc first to let Tab move focus out. Ctrl/Cmd+Enter calls onRun.
 */
export default function CodeEditor({ code, onChange, language, onRun, minRows = 16, label = 'Code editor' }) {
  const ref = useRef(null)
  const escaped = useRef(false)
  const lines = Math.max(code.split('\n').length, minRows)

  const handleKeyDown = (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); onRun?.(); return }
    if (e.key === 'Escape') { escaped.current = true; return }
    if (e.key === 'Tab' && !escaped.current && !e.shiftKey) {
      e.preventDefault()
      const { selectionStart: start, selectionEnd: end } = e.target
      onChange(code.substring(0, start) + '    ' + code.substring(end))
      requestAnimationFrame(() => { if (ref.current) ref.current.selectionStart = ref.current.selectionEnd = start + 4 })
      return
    }
    escaped.current = false
  }

  return (
    <div className="code-surface overflow-hidden">
      <div className="flex items-center justify-between px-4 h-9 border-b border-white/10 text-[0.75rem] text-[#b9b2a4]">
        <span className="font-mono">{language}</span>
        <span className="hidden sm:inline font-sans">Tab indents · Esc then Tab leaves · Ctrl+Enter runs</span>
      </div>
      <div className="flex max-h-[34rem] overflow-auto">
        <div className="select-none text-right py-3.5 pl-3 pr-3 text-[#8a8375] border-r border-white/10 sticky left-0 bg-ink" aria-hidden="true">
          {Array.from({ length: lines }, (_, i) => <div key={i}>{i + 1}</div>)}
        </div>
        <textarea
          ref={ref}
          value={code}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={handleKeyDown}
          spellCheck="false"
          autoCapitalize="off"
          autoCorrect="off"
          aria-label={label}
          rows={lines}
          className="flex-1 min-w-0 bg-transparent text-[#efe9dd] py-3.5 px-4 leading-6 resize-none whitespace-pre overflow-x-auto overflow-y-hidden focus:outline-none"
          style={{ caretColor: '#eb5e28', tabSize: 4 }}
        />
      </div>
    </div>
  )
}
