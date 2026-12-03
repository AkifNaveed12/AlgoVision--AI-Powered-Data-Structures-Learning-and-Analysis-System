import { useState } from 'react'
import { Play } from 'lucide-react'
import api from '../lib/api'
import CodeEditor from '../components/Editor/CodeEditor'
import { Page, PageHeader, Spinner } from '../components/ui'

const LANGUAGES = [
  { id: 71, name: 'Python 3', defaultCode: 'print("Hello, AlgoVision!")' },
  { id: 54, name: 'C++ (GCC)', defaultCode: '#include <iostream>\nusing namespace std;\n\nint main() {\n    cout << "Hello, AlgoVision!" << endl;\n    return 0;\n}' },
  { id: 62, name: 'Java', defaultCode: 'public class Main {\n    public static void main(String[] args) {\n        System.out.println("Hello, AlgoVision!");\n    }\n}' },
  { id: 63, name: 'JavaScript', defaultCode: 'console.log("Hello, AlgoVision!");' },
  { id: 50, name: 'C', defaultCode: '#include <stdio.h>\n\nint main() {\n    printf("Hello, AlgoVision!\\n");\n    return 0;\n}' },
]

export default function Compiler() {
  const [language, setLanguage] = useState(LANGUAGES[0])
  const [code, setCode] = useState(LANGUAGES[0].defaultCode)
  const [stdin, setStdin] = useState('')
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)

  const handleLanguageChange = (e) => {
    const lang = LANGUAGES.find((l) => l.id === parseInt(e.target.value, 10))
    setLanguage(lang)
    setCode(lang.defaultCode)
    setResult(null)
  }

  const handleRun = async () => {
    if (loading) return
    setLoading(true)
    setResult(null)
    try {
      const res = await api.post('/execute', { source_code: code, language_id: language.id, stdin })
      setResult(res.data)
    } catch (err) {
      setResult({ status: 'Error', stderr: err.response?.data?.detail || 'The code could not be sent to the runner. Check your connection and try again.' })
    } finally {
      setLoading(false)
    }
  }

  const ok = result?.status === 'Accepted'

  return (
    <Page wide>
      <PageHeader title="Compiler" description="Write and run Python, C++, Java, JavaScript or C in the browser, with your own input." />

      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)] gap-5">
        <div className="space-y-3 min-w-0">
          <div className="kraft-panel kraft-fiber p-3 flex flex-wrap items-center justify-between gap-3">
            <label className="flex items-center gap-2.5">
              <span className="label mb-0 text-ink">Language</span>
              <select value={language.id} onChange={handleLanguageChange} className="field h-9 w-auto pr-8">
                {LANGUAGES.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
              </select>
            </label>
            <button type="button" onClick={handleRun} disabled={loading} className="tab-btn tab-btn-primary" style={{ '--notch-bg': 'var(--kraft)' }}>
              {loading ? <><Spinner /> Running…</> : <><Play size={16} aria-hidden="true" /> Run code</>}
            </button>
          </div>
          <CodeEditor code={code} onChange={setCode} language={language.name} onRun={handleRun} minRows={20} />
        </div>

        <div className="flex flex-col gap-4">
          <section className="sheet p-4">
            <label htmlFor="stdin" className="section-title block mb-2.5">Input</label>
            <textarea id="stdin" value={stdin} onChange={(e) => setStdin(e.target.value)} placeholder="Anything your program reads from standard input" rows={5} className="field font-mono text-[0.85rem] resize-y" />
          </section>

          <section className="sheet p-4 flex-1 flex flex-col" aria-live="polite">
            <div className="flex items-center justify-between mb-2.5">
              <h2 className="section-title">Output</h2>
              {result && <span className={`chip ${ok ? 'chip-ok' : 'chip-bad'}`}>{result.status}</span>}
            </div>
            <div className="code-surface flex-1 min-h-[14rem] p-3.5 overflow-auto">
              {loading && <span className="text-[#b9b2a4] inline-flex items-center gap-2"><Spinner size={14} /> Compiling and running…</span>}
              {!loading && !result && <span className="text-[#8a8375]">Run your code to see what it prints.</span>}
              {result?.compile_output && (
                <div className="whitespace-pre-wrap mb-4 text-[#f3c9a8]">
                  <span className="block font-sans text-[0.72rem] font-semibold uppercase tracking-[0.08em] text-[#b9b2a4] mb-1">Compiler said</span>
                  {result.compile_output}
                </div>
              )}
              {result?.stderr && (
                <div className="whitespace-pre-wrap mb-4 text-[#f2a49c]">
                  <span className="block font-sans text-[0.72rem] font-semibold uppercase tracking-[0.08em] text-[#b9b2a4] mb-1">Error</span>
                  {result.stderr}
                </div>
              )}
              {result?.stdout && <div className="whitespace-pre-wrap">{result.stdout}</div>}
            </div>
            {result?.time && (
              <p className="flex gap-4 mt-2.5 font-mono text-[0.78rem] text-ash tabular">
                <span>Time {result.time}s</span>
                {result.memory != null && <span>Memory {result.memory} KB</span>}
              </p>
            )}
          </section>
        </div>
      </div>
    </Page>
  )
}
