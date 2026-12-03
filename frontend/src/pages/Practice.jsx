import { useEffect, useState } from 'react'
import { Lightbulb, Send, Sparkles } from 'lucide-react'
import api from '../lib/api'
import { useAuth } from '../context/AuthContext'
import CodeEditor from '../components/Editor/CodeEditor'
import { Notice, Page, PageHeader, Spinner } from '../components/ui'

const TEMPLATE = `def solve(arr):\n    # Write your code here\n    pass\n\n# Read the input if the problem gives one, e.g. "3 1 4 1 5":\n# arr = list(map(int, input().split()))\n`
const chipFor = (d) => (d === 'Easy' ? 'chip-easy' : d === 'Medium' ? 'chip-medium' : 'chip-hard')

export default function Practice() {
  const { refreshProfile } = useAuth()
  const [problems, setProblems] = useState([])
  const [listState, setListState] = useState('loading') // loading | ready | error
  const [activeProblem, setActiveProblem] = useState(null)
  const [code, setCode] = useState('')
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [hintInfo, setHintInfo] = useState(null)
  const [hintLoading, setHintLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSelectProblem = async (id) => {
    setResult(null); setHintInfo(null); setError('')
    try {
      const res = await api.get(`/practice/problems/${id}`)
      setActiveProblem(res.data)
      setCode(TEMPLATE)
    } catch {
      setError('That problem could not be opened. Try another or refresh.')
    }
  }

  useEffect(() => {
    api.get('/practice/problems')
      .then((res) => {
        const list = res.data.problems || []
        setProblems(list)
        setListState('ready')
        if (list.length > 0) handleSelectProblem(list[0].id)
      })
      .catch(() => setListState('error'))
  }, [])

  const handleGetHint = async () => {
    if (!activeProblem) return
    setHintLoading(true)
    try {
      const res = await api.get(`/practice/hint/${activeProblem.id}`)
      setHintInfo(res.data)
    } catch {
      setError('No hint came back this time. Try again in a moment.')
    } finally {
      setHintLoading(false)
    }
  }

  const handleSubmit = async () => {
    if (!activeProblem || loading) return
    setLoading(true); setResult(null)
    try {
      const res = await api.post('/practice/submit', { problem_id: activeProblem.id, submitted_code: code, language_id: activeProblem.language_id || 71 })
      setResult(res.data)
      // shortcut: the server saves the attempt in a background task after replying; wait a beat before re-reading the streak.
      setTimeout(refreshProfile, 1500)
    } catch (err) {
      setResult({ status: 'Error', message: err.response?.data?.detail || 'Your solution could not be submitted. Check your connection and try again.' })
    } finally {
      setLoading(false)
    }
  }

  const ok = result?.status === 'Accepted'

  return (
    <Page wide>
      <PageHeader title="Practice" description="Solve a problem in Python, get tested against hidden cases, and ask for a hint when you are stuck." />

      <div className="grid grid-cols-1 lg:grid-cols-[15rem_minmax(0,1fr)] xl:grid-cols-[15rem_minmax(0,0.9fr)_minmax(0,1.2fr)] gap-5 items-start">
        {/* Problem list */}
        <nav aria-label="Problems" className="kraft-panel kraft-fiber p-2 lg:sticky lg:top-[7.5rem]">
          <p className="label px-2 pt-1.5">Problems</p>
          {listState === 'loading' && <p className="px-2 py-3 muted text-[0.9rem] flex items-center gap-2"><Spinner size={14} /> Loading…</p>}
          {listState === 'error' && <p className="px-2 py-3 text-rust text-[0.9rem]">Problems could not be loaded. Refresh to try again.</p>}
          {listState === 'ready' && problems.length === 0 && <p className="px-2 py-3 muted text-[0.9rem]">No problems published yet.</p>}
          <ul className="space-y-1">
            {problems.map((p) => {
              const on = activeProblem?.id === p.id
              return (
                <li key={p.id}>
                  <button type="button" onClick={() => handleSelectProblem(p.id)} aria-current={on ? 'true' : undefined}
                    className={`w-full text-left px-3 py-2.5 rounded-[3px] transition-[background-color,box-shadow] duration-150 ${on ? 'bg-sheet shadow-press' : 'hover:bg-sheet/60'}`}>
                    <span className="block font-medium text-[0.93rem] leading-snug mb-1">{p.title}</span>
                    <span className={`chip ${chipFor(p.difficulty)}`}>{p.difficulty}</span>
                  </button>
                </li>
              )
            })}
          </ul>
        </nav>

        {/* Statement, hint and result */}
        <div className="space-y-4 min-w-0">
          {error && <Notice>{error}</Notice>}
          <article className="sheet p-5">
            {activeProblem ? (
              <>
                <div className="flex flex-wrap items-center gap-3 mb-3">
                  <h2 className="font-display font-extrabold uppercase text-[1.7rem] leading-none">{activeProblem.title}</h2>
                  <span className={`chip ${chipFor(activeProblem.difficulty)}`}>{activeProblem.difficulty}</span>
                </div>
                <div className="whitespace-pre-wrap leading-relaxed text-[0.95rem] max-w-prose">{activeProblem.description}</div>

                <div className="mt-6 pt-4 border-t border-line">
                  <button type="button" onClick={handleGetHint} disabled={hintLoading} className="tab-btn tab-btn-sm">
                    {hintLoading ? <Spinner size={14} /> : <Lightbulb size={15} aria-hidden="true" />} {hintInfo ? 'Another hint' : 'Get a hint'}
                  </button>
                  {hintInfo && (
                    <div className="mt-3 kraft-panel p-4 animate-register">
                      <div className="flex items-center gap-2 mb-1.5">
                        <span className="label mb-0 text-ink">Hint {hintInfo.hint_level}</span>
                        {hintInfo.ai_generated && <span className="chip bg-sheet text-ink"><Sparkles size={11} aria-hidden="true" /> AI written</span>}
                      </div>
                      <p className="text-[0.93rem]">{hintInfo.hint}</p>
                    </div>
                  )}
                </div>
              </>
            ) : listState !== 'error' && <p className="muted">Pick a problem to read it here.</p>}
          </article>

          <section className="sheet p-4" aria-live="polite">
            <div className="flex items-center justify-between mb-2.5">
              <h2 className="section-title">Result</h2>
              {result && <span className={`chip ${ok ? 'chip-ok' : 'chip-bad'}`}>{result.status}</span>}
            </div>
            {!result && !loading && <p className="muted text-[0.9rem]">Submit your code to run it against the tests.</p>}
            {loading && <p className="muted text-[0.9rem] flex items-center gap-2"><Spinner size={14} /> Running the tests…</p>}
            {result && (
              <div className="space-y-3">
                <p className={`font-medium ${ok ? 'text-leaf' : 'text-rust'}`}>{result.message}</p>
                {result.stdout && <div><p className="label">Printed</p><pre className="code-surface p-3 overflow-x-auto text-[0.8rem]">{result.stdout}</pre></div>}
                {result.stderr && <div><p className="label">Error</p><pre className="code-surface p-3 overflow-x-auto text-[0.8rem] text-[#f2a49c]">{result.stderr}</pre></div>}
                {(result.execution_time_ms != null || result.memory_usage_kb != null) && (
                  <p className="flex gap-4 font-mono text-[0.78rem] text-ash tabular">
                    {result.execution_time_ms != null && <span>Time {Number(result.execution_time_ms).toFixed(2)} ms</span>}
                    {result.memory_usage_kb != null && <span>Memory {Number(result.memory_usage_kb).toFixed(2)} KB</span>}
                  </p>
                )}
              </div>
            )}
          </section>
        </div>

        {/* Editor */}
        <div className="space-y-3 min-w-0 lg:col-span-2 xl:col-span-1">
          <div className="kraft-panel kraft-fiber p-3 flex items-center justify-between gap-3">
            <span className="label mb-0 text-ink">Your solution</span>
            <button type="button" onClick={handleSubmit} disabled={loading || !activeProblem} className="tab-btn tab-btn-primary" style={{ '--notch-bg': 'var(--kraft)' }}>
              {loading ? <><Spinner /> Testing…</> : <><Send size={15} aria-hidden="true" /> Submit</>}
            </button>
          </div>
          <CodeEditor code={code} onChange={setCode} language="Python 3" onRun={handleSubmit} minRows={22} label="Solution editor" />
        </div>
      </div>
    </Page>
  )
}
