import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { FileDown, LineChart } from 'lucide-react'
import api from '../lib/api'
import { CompareChart, HistoryLineChart } from '../components/Charts/PerformanceChart'
import { EmptyStage, Notice, Page, PageHeader, Panel, Spinner } from '../components/ui'

export default function Performance() {
  const [runs, setRuns] = useState([])
  const [compareData, setCompareData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [selected, setSelected] = useState([])
  const [generatingPDF, setGeneratingPDF] = useState(false)
  const [pdfError, setPdfError] = useState('')

  const historyChartRef = useRef(null)
  const compareTimeChartRef = useRef(null)
  const compareMemChartRef = useRef(null)

  // Algorithms the student has actually run, most recent first
  const algorithms = useMemo(() => [...new Set(runs.map((r) => r.algorithm).filter(Boolean))], [runs])

  const fetchComparison = async (algos) => {
    if (!algos.length) { setCompareData(null); return }
    try {
      const res = await api.get(`/performance/compare?algorithms=${encodeURIComponent(algos.join(','))}`)
      setCompareData(res.data.comparison)
    } catch {
      setCompareData(null)
    }
  }

  useEffect(() => {
    (async () => {
      try {
        const res = await api.get('/performance/history')
        const list = res.data.runs || []
        setRuns(list)
        const initial = [...new Set(list.map((r) => r.algorithm).filter(Boolean))].slice(0, 3)
        setSelected(initial)
        fetchComparison(initial)
      } catch {
        setLoadError('Your run history could not be loaded. Refresh the page to try again.')
      } finally {
        setLoading(false)
      }
    })()
  }, [])

  const toggle = (a) => {
    const next = selected.includes(a) ? selected.filter((x) => x !== a) : [...selected, a]
    setSelected(next)
    fetchComparison(next)
  }

  const handleGeneratePDF = async () => {
    setGeneratingPDF(true); setPdfError('')
    try {
      const chart_images = [historyChartRef, compareTimeChartRef, compareMemChartRef]
        .filter((r) => r.current).map((r) => r.current.toBase64Image())
      const res = await api.post('/report/generate', { chart_images })
      const blobRes = await api.get(res.data.download_url, { responseType: 'blob' })
      const url = window.URL.createObjectURL(new Blob([blobRes.data]))
      const link = document.createElement('a')
      link.href = url
      link.setAttribute('download', `AlgoVision_Report_${res.data.report_id}.pdf`)
      document.body.appendChild(link)
      link.click()
      link.remove()
      window.URL.revokeObjectURL(url)
    } catch (err) {
      setPdfError(`The report could not be generated: ${err.response?.data?.detail || err.message}`)
    } finally {
      setGeneratingPDF(false)
    }
  }

  if (loading) {
    return <Page><div className="flex items-center gap-2 muted py-20 justify-center" role="status"><Spinner /> Loading your runs…</div></Page>
  }

  return (
    <Page wide>
      <PageHeader title="Analytics" description="Every run you make is measured. Compare algorithms by average time and memory, and download it all as a PDF.">
        <button type="button" onClick={handleGeneratePDF} disabled={generatingPDF || runs.length === 0} className="tab-btn tab-btn-ink">
          {generatingPDF ? <><Spinner /> Building PDF…</> : <><FileDown size={16} aria-hidden="true" /> Download PDF report</>}
        </button>
      </PageHeader>

      {loadError && <div className="mb-5"><Notice>{loadError}</Notice></div>}
      {pdfError && <div className="mb-5"><Notice>{pdfError}</Notice></div>}

      {runs.length === 0 && !loadError ? (
        <div className="sheet py-6">
          <EmptyStage icon={LineChart} title="No runs measured yet">
            Run anything in the <Link to="/visualizer" className="underline text-ink">visualizer</Link> or <Link to="/sorting" className="underline text-ink">sorting</Link> and it will be charted here.
          </EmptyStage>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 mb-5">
            <Panel title="Compare algorithms" className="lg:col-span-1">
              <p className="label">Pick the runs to compare</p>
              <div className="flex flex-wrap gap-1.5 mb-5">
                {algorithms.map((a) => {
                  const on = selected.includes(a)
                  return (
                    <button key={a} type="button" aria-pressed={on} onClick={() => toggle(a)}
                      className={`h-8 px-2.5 rounded-[3px] font-mono text-[0.78rem] border transition-colors duration-150 ${on ? 'bg-ink text-paper border-ink' : 'bg-sheet border-line hover:border-ink'}`}>
                      {a}
                    </button>
                  )
                })}
              </div>
              {compareData && Object.keys(compareData).length > 0 ? (
                <div className="space-y-6">
                  <CompareChart chartRef={compareTimeChartRef} data={compareData} metric="avg_time_ms" title="Average time (ms)" />
                  <CompareChart chartRef={compareMemChartRef} data={compareData} metric="avg_memory_kb" title="Average memory (KB)" />
                </div>
              ) : <p className="muted text-[0.9rem]">Choose at least one algorithm above.</p>}
            </Panel>

            <Panel title="Recent runs" className="lg:col-span-2">
              <p className="muted text-[0.9rem] -mt-2 mb-4">Time and operation count across your last 20 runs.</p>
              <HistoryLineChart chartRef={historyChartRef} runs={runs} />
            </Panel>
          </div>

          <section className="sheet overflow-hidden">
            <h2 className="section-title px-5 pt-4 pb-3">Run log</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-[0.9rem] tabular">
                <thead className="bg-paper border-y border-line">
                  <tr>
                    {['When', 'Structure', 'Operation', 'Input size', 'Time ms', 'Memory KB', 'Steps'].map((h, i) => (
                      <th key={h} className={`col-head px-5 py-2.5 ${i > 2 ? 'text-right' : ''}`}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-line/70">
                  {runs.map((r) => (
                    <tr key={r.id} className="hover:bg-paper transition-colors">
                      <td className="px-5 py-2.5 text-ash whitespace-nowrap">{new Date(r.ran_at).toLocaleString()}</td>
                      <td className="px-5 py-2.5 font-medium">{r.data_structure}</td>
                      <td className="px-5 py-2.5 capitalize">{r.operation}</td>
                      <td className="px-5 py-2.5 font-mono text-right">{r.input_size}</td>
                      <td className="px-5 py-2.5 font-mono text-right">{Number(r.execution_time_ms).toFixed(3)}</td>
                      <td className="px-5 py-2.5 font-mono text-right">{Number(r.memory_usage_kb).toFixed(2)}</td>
                      <td className="px-5 py-2.5 font-mono text-right font-semibold">{r.operation_count}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}
    </Page>
  )
}
