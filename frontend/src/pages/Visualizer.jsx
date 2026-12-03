import { useState } from 'react'
import { Play, RotateCcw } from 'lucide-react'
import api from '../lib/api'
import ArrayVisualizer from '../components/Visualizer/ArrayVisualizer'
import LinkedListVisualizer from '../components/Visualizer/LinkedListVisualizer'
import AnimationControls from '../components/Visualizer/AnimationControls'
import usePlayback from '../hooks/usePlayback'
import { StreakBanner } from '../components/Streak'
import { Field, Notice, Page, PageHeader, Panel, Readout, Segmented, Spinner, Stage, Workbench } from '../components/ui'

const SAMPLE = [10, 20, 30, 40, 50]
const OPS = [
  { value: 'insert', label: 'Insert' },
  { value: 'delete', label: 'Delete' },
  { value: 'search', label: 'Search' },
]

export default function Visualizer() {
  const [activeTab, setActiveTab] = useState('array')
  const [operation, setOperation] = useState('insert')
  const [arrayData, setArrayData] = useState(SAMPLE)
  const [llData, setLlData] = useState(SAMPLE)
  const [inputValue, setInputValue] = useState('60')
  const [inputIndex, setInputIndex] = useState('2')
  const [performance, setPerformance] = useState(null)
  const [running, setRunning] = useState(false)
  const [error, setError] = useState('')
  const pb = usePlayback()

  const isArray = activeTab === 'array'
  const data = isArray ? arrayData : llData

  const switchTab = (tab) => { setActiveTab(tab); pb.clear(); setPerformance(null); setError('') }

  const handleRun = async () => {
    setError('')
    const val = parseInt(inputValue, 10)
    const idx = parseInt(inputIndex, 10)
    if (operation !== 'delete' && Number.isNaN(val)) return setError('Enter a whole number for the value.')
    if (operation !== 'search' && Number.isNaN(idx)) return setError(`Enter a whole number for the ${isArray ? 'index' : 'position'}.`)
    if (operation === 'delete' && !isArray && Number.isNaN(val)) return setError('Enter the value to delete.')

    let payload = {}
    if (isArray) {
      if (operation === 'insert') payload = { array: arrayData, index: idx, value: val }
      if (operation === 'delete') payload = { array: arrayData, index: idx }
      if (operation === 'search') payload = { array: arrayData, value: val }
    } else {
      if (operation === 'insert') payload = { nodes: llData, position: idx, value: val }
      if (operation === 'delete') payload = { nodes: llData, value: val }
      if (operation === 'search') payload = { nodes: llData, value: val }
    }

    setRunning(true)
    try {
      const res = await api.post(`/${activeTab}/${operation}`, payload)
      const states = res.data.states || []
      pb.load(states)
      setPerformance(res.data.performance)

      // Commit the result now so the next operation runs on it, however the steps are played.
      const final = states[states.length - 1]
      if (operation !== 'search' && final) {
        if (isArray && final.elements) setArrayData(final.elements.filter((x) => x !== null))
        if (!isArray && final.nodes) setLlData(final.nodes)
      }

      api.post('/performance/save', {
        algorithm: `${activeTab}_${operation}`,
        data_structure: activeTab,
        operation,
        input_size: data.length,
        execution_time_ms: res.data.performance.execution_time_ms,
        memory_usage_kb: res.data.performance.memory_usage_kb,
        operation_count: res.data.performance.operation_count,
        input_data: payload,
      }).catch(() => {})
    } catch (err) {
      setError(err.response?.data?.detail || 'The operation could not run. Check the inputs and try again.')
    } finally {
      setRunning(false)
    }
  }

  const reset = () => {
    if (isArray) setArrayData(SAMPLE); else setLlData(SAMPLE)
    pb.clear(); setPerformance(null)
  }

  const preview = isArray
    ? { elements: data, message: `Current array: ${data.length} cells` }
    : { nodes: data, message: `Current list: ${data.length} nodes` }
  const shown = pb.current || preview

  return (
    <Page>
      <StreakBanner />
      <PageHeader title="Arrays & Linked Lists" description="Insert, delete and search, then turn the crank to replay every index shift and pointer hop.">
        <Segmented label="Data structure" value={activeTab} onChange={switchTab} options={[{ value: 'array', label: 'Array' }, { value: 'linkedlist', label: 'Linked list' }]} />
      </PageHeader>

      <Workbench
        controls={
          <>
            <Panel title="Operation">
              <div className="space-y-4">
                <Segmented full label="Operation" value={operation} onChange={setOperation} options={OPS} />
                {operation !== 'delete' || !isArray ? (
                  <Field label={operation === 'delete' ? 'Value to delete' : 'Value'} htmlFor="viz-value">
                    <input id="viz-value" type="number" inputMode="numeric" value={inputValue} onChange={(e) => setInputValue(e.target.value)} className="field font-mono" />
                  </Field>
                ) : null}
                {(operation === 'insert' || (operation === 'delete' && isArray)) && (
                  <Field label={isArray ? 'Index' : 'Position'} htmlFor="viz-index" hint={`0 to ${operation === 'insert' ? data.length : data.length - 1}`}>
                    <input id="viz-index" type="number" inputMode="numeric" value={inputIndex} onChange={(e) => setInputIndex(e.target.value)} className="field font-mono" />
                  </Field>
                )}
                {error && <Notice>{error}</Notice>}
                <button type="button" onClick={handleRun} disabled={running} className="tab-btn tab-btn-primary w-full">
                  {running ? <><Spinner /> Running…</> : <><Play size={16} aria-hidden="true" /> Run {operation}</>}
                </button>
              </div>
            </Panel>

            <Panel title="Measured">
              {performance ? (
                <Readout items={[
                  { label: 'Time', value: `${performance.execution_time_ms} ms` },
                  { label: 'Memory', value: `${performance.memory_usage_kb} KB` },
                  { label: 'Steps', value: performance.operation_count },
                ]} />
              ) : (
                <p className="muted text-[0.9rem]">Time, memory and step count appear after a run.</p>
              )}
            </Panel>

            <button type="button" onClick={reset} className="text-[0.88rem] text-ash hover:text-ink inline-flex items-center gap-1.5 underline">
              <RotateCcw size={14} aria-hidden="true" /> Reset to the sample data
            </button>
          </>
        }
      >
        <Stage>
          {isArray ? <ArrayVisualizer state={shown} /> : <LinkedListVisualizer state={shown} />}
        </Stage>
        <AnimationControls {...pb.controls} />
      </Workbench>
    </Page>
  )
}
