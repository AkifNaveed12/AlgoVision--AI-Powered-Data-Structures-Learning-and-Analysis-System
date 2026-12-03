import { useState } from 'react'
import { Flag, Play, Trophy } from 'lucide-react'
import { Bar } from 'react-chartjs-2'
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Tooltip } from 'chart.js'
import api from '../lib/api'
import SortingVisualizer from '../components/Visualizer/SortingVisualizer'
import ArrayVisualizer from '../components/Visualizer/ArrayVisualizer'
import AnimationControls from '../components/Visualizer/AnimationControls'
import usePlayback from '../hooks/usePlayback'
import { CHART_FONT, inkScales } from '../components/Charts/PerformanceChart'
import { Field, Notice, Page, PageHeader, Panel, Readout, Segmented, Spinner, Stage, Workbench } from '../components/ui'

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip)

const SORT_ALGORITHMS = [
  { key: 'bubble', label: 'Bubble sort', big: 'O(n²)' },
  { key: 'selection', label: 'Selection sort', big: 'O(n²)' },
  { key: 'insertion', label: 'Insertion sort', big: 'O(n²)' },
  { key: 'merge', label: 'Merge sort', big: 'O(n log n)' },
  { key: 'quick', label: 'Quick sort', big: 'O(n log n) avg' },
]
const labelOf = (k) => SORT_ALGORITHMS.find((a) => a.key === k)?.label || k
const parseIntList = (str) => str.split(',').map((s) => parseInt(s.trim(), 10)).filter((n) => !Number.isNaN(n))

export default function SortingSearch() {
  const [activeMode, setActiveMode] = useState('sort') // 'sort' | 'binary-search' | 'race'

  const [sortAlgorithm, setSortAlgorithm] = useState('bubble')
  const [sortArrayText, setSortArrayText] = useState('64, 34, 25, 12, 22, 11, 90')
  const [bsArrayText, setBsArrayText] = useState('5, 10, 15, 20, 25, 30, 35, 40')
  const [bsTarget, setBsTarget] = useState('25')

  const [raceArrayText, setRaceArrayText] = useState('64, 34, 25, 12, 22, 11, 90, 48')
  const [selectedRaceAlgos, setSelectedRaceAlgos] = useState(['bubble', 'merge'])
  const [raceResults, setRaceResults] = useState(null)
  const [raceStates, setRaceStates] = useState({})

  const [performance, setPerformance] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const pb = usePlayback()
  const race = usePlayback(undefined, { narrate: false }) // race frames are bare indices, nothing to say

  const switchMode = (m) => { setActiveMode(m); pb.clear(); race.clear(); setPerformance(null); setError(null); setRaceResults(null); setRaceStates({}) }

  const handleRun = async () => {
    pb.clear(); setPerformance(null); setError(null)
    let req
    if (activeMode === 'sort') {
      const array = parseIntList(sortArrayText)
      if (!array.length) return setError('Enter some numbers to sort, separated by commas.')
      req = api.post('/sorting/sort', { array, algorithm: sortAlgorithm })
    } else {
      const array = parseIntList(bsArrayText)
      const target = parseInt(bsTarget, 10)
      if (!array.length || Number.isNaN(target)) return setError('Enter a list of numbers and a whole-number target.')
      req = api.post('/sorting/binary-search', { array, target })
    }
    setLoading(true)
    try {
      const res = await req
      pb.load(res.data.states || [])
      setPerformance(res.data.performance || null)
      if (res.data.performance) {
        api.post('/performance/save', {
          algorithm: activeMode === 'sort' ? `${sortAlgorithm}_sort` : 'binary_search',
          data_structure: 'array',
          operation: activeMode === 'sort' ? 'sort' : 'search',
          input_size: parseIntList(activeMode === 'sort' ? sortArrayText : bsArrayText).length,
          execution_time_ms: res.data.performance.execution_time_ms,
          memory_usage_kb: res.data.performance.memory_usage_kb,
          operation_count: res.data.performance.operation_count,
          input_data: {},
        }).catch(() => {})
      }
    } catch (err) {
      setError(err.response?.data?.detail || 'The run failed. Check the numbers and try again.')
    } finally { setLoading(false) }
  }

  const handleRace = async () => {
    if (selectedRaceAlgos.length < 2) return setError('Pick at least two algorithms to race.')
    const array = parseIntList(raceArrayText)
    if (!array.length) return setError('Enter some numbers to race on.')
    setLoading(true); setError(null); race.clear(); setRaceStates({})
    try {
      const { data } = await api.post('/sorting/race', { array, algorithms: selectedRaceAlgos })
      // Pad every algorithm's states to the same length with its final state
      const raw = data.race_states || {}
      const maxLen = Math.max(...Object.values(raw).map((s) => s.length), 1)
      const padded = {}
      for (const [key, arr] of Object.entries(raw)) {
        padded[key] = arr.length < maxLen ? [...arr, ...Array(maxLen - arr.length).fill(arr[arr.length - 1])] : arr
      }
      setRaceStates(padded)
      setRaceResults(data)
      race.load(Array.from({ length: maxLen }, (_, i) => i))
    } catch (err) {
      setError(err.response?.data?.detail || 'The race could not start. Try a shorter list.')
    } finally { setLoading(false) }
  }

  const toggleRaceAlgo = (key) => setSelectedRaceAlgos((prev) => (prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]))

  const ranked = raceResults ? Object.entries(raceResults.race_results).sort((a, b) => a[1].operation_count - b[1].operation_count) : []
  const liveAlgos = Object.keys(raceStates).slice(0, 2)

  return (
    <Page>
      <PageHeader title="Sorting & Searching" description="Step through five sorting algorithms and binary search, or race them on the same input and count every operation.">
        <Segmented label="Mode" value={activeMode} onChange={switchMode} options={[{ value: 'sort', label: 'Sort' }, { value: 'binary-search', label: 'Binary search' }, { value: 'race', label: 'Race' }]} />
      </PageHeader>

      {activeMode === 'race' ? (
        <div className="space-y-5">
          <Panel title="Set up the race">
            <div className="grid grid-cols-1 md:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)] gap-6">
              <Field label="Numbers" htmlFor="race-array" hint="Up to about 20 numbers keeps the animation readable.">
                <input id="race-array" type="text" value={raceArrayText} onChange={(e) => setRaceArrayText(e.target.value)} className="field font-mono text-[0.88rem]" />
              </Field>
              <fieldset>
                <legend className="label">Algorithms (the first two race side by side)</legend>
                <div className="flex flex-wrap gap-2">
                  {SORT_ALGORITHMS.map((alg) => {
                    const on = selectedRaceAlgos.includes(alg.key)
                    return (
                      <button key={alg.key} type="button" aria-pressed={on} onClick={() => toggleRaceAlgo(alg.key)}
                        className={`h-9 px-3 rounded-[3px] text-[0.9rem] font-medium border transition-colors duration-150 ${on ? 'bg-ink text-paper border-ink' : 'bg-sheet text-ink border-line hover:border-ink'}`}>
                        {alg.label}
                      </button>
                    )
                  })}
                </div>
              </fieldset>
            </div>
            <div className="mt-5 flex flex-wrap items-center gap-4">
              <button type="button" onClick={handleRace} disabled={loading} className="tab-btn tab-btn-primary">
                {loading ? <><Spinner /> Racing…</> : <><Flag size={16} aria-hidden="true" /> Start the race</>}
              </button>
              {error && <Notice>{error}</Notice>}
            </div>
          </Panel>

          {liveAlgos.length >= 2 && (
            <>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {liveAlgos.map((key) => {
                  const arr = raceStates[key]
                  const ownLen = raceResults?.race_states?.[key]?.length ?? arr.length
                  const done = race.step >= ownLen - 1
                  return (
                    <section key={key} className="sheet p-4" aria-label={`${labelOf(key)} lane`}>
                      <div className="flex items-center justify-between mb-2">
                        <h2 className="section-title">{labelOf(key)}</h2>
                        <span className={`chip ${done ? 'chip-ok' : 'bg-kraft text-ink'}`}>{done ? 'Finished' : `${raceResults.race_results[key]?.operation_count} ops`}</span>
                      </div>
                      <div className="h-1.5 rounded-full bg-grey overflow-hidden mb-1">
                        <div className="h-full bg-ink transition-[width] duration-300 ease-out" style={{ width: `${Math.min(100, ((race.step + 1) / ownLen) * 100)}%` }} />
                      </div>
                      <SortingVisualizer state={arr[race.step]} compact />
                    </section>
                  )
                })}
              </div>
              <AnimationControls {...race.controls} />
            </>
          )}

          {raceResults && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              <Panel title="Results">
                <table className="w-full text-[0.92rem] tabular">
                  <caption className="sr-only">Race results, fewest operations first</caption>
                  <thead>
                    <tr className="border-b border-line text-left">
                      <th className="col-head py-2">Algorithm</th>
                      <th className="col-head py-2 text-right">Time ms</th>
                      <th className="col-head py-2 text-right">Memory KB</th>
                      <th className="col-head py-2 text-right">Ops</th>
                    </tr>
                  </thead>
                  <tbody>
                    {ranked.map(([key, r], i) => (
                      <tr key={key} className="border-b border-line/70 last:border-0">
                        <td className="py-2.5">
                          <span className="inline-flex items-center gap-2 font-medium">
                            {i === 0 ? <Trophy size={15} className="text-signal" aria-label="Fewest operations" /> : <span className="w-[15px]" />}
                            {labelOf(key)}
                          </span>
                        </td>
                        <td className="text-right font-mono">{r.execution_time_ms}</td>
                        <td className="text-right font-mono">{r.memory_usage_kb}</td>
                        <td className="text-right font-mono font-semibold">{r.operation_count}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </Panel>
              <Panel title="Operations compared">
                <Bar
                  data={{
                    labels: ranked.map(([k]) => labelOf(k)),
                    datasets: [{
                      label: 'Operations',
                      data: ranked.map(([, r]) => r.operation_count),
                      backgroundColor: ranked.map((_, i) => (i === 0 ? '#252422' : '#d6c6a4')),
                      borderRadius: 3,
                      maxBarThickness: 46,
                    }],
                  }}
                  options={{ responsive: true, plugins: { legend: { display: false }, tooltip: { bodyFont: CHART_FONT, titleFont: CHART_FONT } }, scales: inkScales() }}
                />
              </Panel>
            </div>
          )}
        </div>
      ) : (
        <Workbench
          controls={
            <>
              {activeMode === 'sort' ? (
                <Panel title="Sort">
                  <div className="space-y-4">
                    <Field label="Numbers" htmlFor="sort-array" hint="Comma separated">
                      <input id="sort-array" type="text" value={sortArrayText} onChange={(e) => setSortArrayText(e.target.value)} className="field font-mono text-[0.88rem]" />
                    </Field>
                    <fieldset>
                      <legend className="label">Algorithm</legend>
                      <div className="space-y-1" role="radiogroup">
                        {SORT_ALGORITHMS.map((alg) => (
                          <label key={alg.key} className={`flex items-center justify-between gap-2 px-2.5 h-9 rounded-[3px] cursor-pointer transition-colors ${sortAlgorithm === alg.key ? 'bg-kraft' : 'hover:bg-paper'}`}>
                            <span className="flex items-center gap-2">
                              <input type="radio" name="sort-alg" value={alg.key} checked={sortAlgorithm === alg.key} onChange={() => setSortAlgorithm(alg.key)} />
                              <span className="text-[0.92rem]">{alg.label}</span>
                            </span>
                            <span className="font-mono text-[0.75rem] text-ash">{alg.big}</span>
                          </label>
                        ))}
                      </div>
                    </fieldset>
                  </div>
                </Panel>
              ) : (
                <Panel title="Binary search">
                  <div className="space-y-4">
                    <Field label="Numbers" htmlFor="bs-array" hint="Sorted for you if they are not already.">
                      <input id="bs-array" type="text" value={bsArrayText} onChange={(e) => setBsArrayText(e.target.value)} className="field font-mono text-[0.88rem]" />
                    </Field>
                    <Field label="Target" htmlFor="bs-target">
                      <input id="bs-target" type="number" inputMode="numeric" value={bsTarget} onChange={(e) => setBsTarget(e.target.value)} className="field font-mono" />
                    </Field>
                  </div>
                </Panel>
              )}
              {error && <Notice>{error}</Notice>}
              <button type="button" onClick={handleRun} disabled={loading} className="tab-btn tab-btn-primary w-full">
                {loading ? <><Spinner /> Running…</> : <><Play size={16} aria-hidden="true" /> {activeMode === 'sort' ? 'Run the sort' : 'Run the search'}</>}
              </button>
              <Panel title="Measured">
                {performance ? (
                  <Readout items={[
                    { label: 'Time', value: `${performance.execution_time_ms} ms` },
                    { label: 'Memory', value: `${performance.memory_usage_kb} KB` },
                    { label: 'Operations', value: performance.operation_count },
                  ]} />
                ) : <p className="muted text-[0.9rem]">Time, memory and operation count appear after a run.</p>}
              </Panel>
            </>
          }
        >
          <Stage>
            {activeMode === 'sort'
              ? <SortingVisualizer state={pb.current || { elements: parseIntList(sortArrayText), message: 'Unsorted input' }} />
              : <ArrayVisualizer state={pb.current} />}
          </Stage>
          <AnimationControls {...pb.controls} />
        </Workbench>
      )}
    </Page>
  )
}
