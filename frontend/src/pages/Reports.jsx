import { useEffect, useRef, useState } from 'react'
import { Download, FileText, FilePlus2 } from 'lucide-react'
import api from '../lib/api'
import { CompareChart, HistoryLineChart } from '../components/Charts/PerformanceChart'
import { EmptyStage, Notice, Page, PageHeader, Spinner } from '../components/ui'

async function downloadPdf(path, name) {
  const blobRes = await api.get(path, { responseType: 'blob' })
  const url = window.URL.createObjectURL(new Blob([blobRes.data]))
  const link = document.createElement('a')
  link.href = url
  link.setAttribute('download', name)
  document.body.appendChild(link)
  link.click()
  link.remove()
  window.URL.revokeObjectURL(url)
}

export default function Reports() {
  const [reports, setReports] = useState([])
  const [loading, setLoading] = useState(false)
  const [fetched, setFetched] = useState(false)
  const [error, setError] = useState('')
  const [downloading, setDownloading] = useState(null)

  // Charts rendered off-screen so they can be captured into the PDF
  const [offscreenRuns, setOffscreenRuns] = useState(null)
  const [offscreenCompare, setOffscreenCompare] = useState(null)
  const historyChartRef = useRef(null)
  const compareTimeChartRef = useRef(null)
  const compareMemChartRef = useRef(null)

  const fetchReports = async () => {
    try {
      const res = await api.get('/report/list')
      setReports(res.data.reports || [])
    } catch {
      setError('Your past reports could not be loaded. Refresh to try again.')
    } finally {
      setFetched(true)
    }
  }

  useEffect(() => { fetchReports() }, [])

  const handleGenerate = async () => {
    setLoading(true); setError('')
    try {
      const historyRes = await api.get('/performance/history')
      const runs = historyRes.data.runs || []
      const algos = [...new Set(runs.map((r) => r.algorithm).filter(Boolean))].slice(0, 4)
      const compareRes = algos.length
        ? await api.get(`/performance/compare?algorithms=${encodeURIComponent(algos.join(','))}`)
        : { data: { comparison: null } }
      setOffscreenRuns(runs)
      setOffscreenCompare(compareRes.data.comparison)

      await new Promise((resolve) => setTimeout(resolve, 500)) // let the off-screen charts draw

      const chart_images = [historyChartRef, compareTimeChartRef, compareMemChartRef]
        .filter((r) => r.current).map((r) => r.current.toBase64Image())
      const res = await api.post('/report/generate', { chart_images })
      await fetchReports()
      await downloadPdf(res.data.download_url, `AlgoVision_Report_${res.data.report_id}.pdf`)
    } catch (err) {
      setError(err.response?.data?.detail || 'The report could not be generated. Try again in a moment.')
    } finally {
      setLoading(false)
    }
  }

  const handleDownload = async (id) => {
    setDownloading(id); setError('')
    try {
      await downloadPdf(`/report/download/${id}`, `AlgoVision_Report_${id}.pdf`)
    } catch {
      setError('That report could not be downloaded. Try again in a moment.')
    } finally {
      setDownloading(null)
    }
  }

  return (
    <Page>
      <PageHeader title="Reports" description="A PDF of your run history, practice attempts and measured performance, ready to hand in or keep.">
        <button type="button" onClick={handleGenerate} disabled={loading} className="tab-btn tab-btn-primary">
          {loading ? <><Spinner /> Building the PDF…</> : <><FilePlus2 size={16} aria-hidden="true" /> Generate a new report</>}
        </button>
      </PageHeader>

      {error && <div className="mb-5"><Notice>{error}</Notice></div>}

      <section className="sheet">
        <h2 className="section-title px-5 pt-4 pb-3 border-b border-line">Past reports</h2>
        {!fetched ? (
          <div className="flex items-center gap-2 muted p-6" role="status"><Spinner /> Loading…</div>
        ) : reports.length === 0 ? (
          <div className="py-4"><EmptyStage icon={FileText} title="No reports yet">Generate one and it will be saved here for later downloads.</EmptyStage></div>
        ) : (
          <ul className="divide-y divide-line">
            {reports.map((r) => (
              <li key={r.id} className="flex items-center justify-between gap-4 px-5 py-3.5 hover:bg-paper transition-colors">
                <div className="flex items-center gap-3.5 min-w-0">
                  <span className="w-10 h-12 shrink-0 rounded-[2px] bg-kraft flex items-end justify-center pb-1.5 font-display font-extrabold text-[0.75rem] shadow-press" aria-hidden="true">PDF</span>
                  <div className="min-w-0">
                    <p className="font-medium truncate">AlgoVision_Report_{r.id}.pdf</p>
                    <p className="text-[0.82rem] text-ash">{new Date(r.generated_at).toLocaleString()}</p>
                  </div>
                </div>
                <button type="button" onClick={() => handleDownload(r.id)} disabled={downloading === r.id} className="tab-btn tab-btn-sm shrink-0" aria-label={`Download report ${r.id}`}>
                  {downloading === r.id ? <Spinner size={14} /> : <Download size={15} aria-hidden="true" />} <span className="hidden sm:inline">Download</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <div aria-hidden="true" style={{ position: 'absolute', top: '-9999px', left: '-9999px', width: '800px', opacity: 0, pointerEvents: 'none' }}>
        {offscreenRuns && <HistoryLineChart chartRef={historyChartRef} runs={offscreenRuns} disableAnimation />}
        {offscreenCompare && (
          <>
            <CompareChart chartRef={compareTimeChartRef} data={offscreenCompare} metric="avg_time_ms" title="Average time (ms)" disableAnimation />
            <CompareChart chartRef={compareMemChartRef} data={offscreenCompare} metric="avg_memory_kb" title="Average memory (KB)" disableAnimation />
          </>
        )}
      </div>
    </Page>
  )
}
