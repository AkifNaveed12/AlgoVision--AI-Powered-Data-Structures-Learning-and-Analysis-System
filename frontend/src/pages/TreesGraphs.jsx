import { useState } from 'react'
import { Play, RotateCcw } from 'lucide-react'
import api from '../lib/api'
import BSTVisualizer from '../components/Visualizer/BSTVisualizer'
import GraphVisualizer from '../components/Visualizer/GraphVisualizer'
import AnimationControls from '../components/Visualizer/AnimationControls'
import usePlayback from '../hooks/usePlayback'
import { EmptyStage, Field, Notice, Page, PageHeader, Panel, Readout, Segmented, Spinner, Stage, Workbench } from '../components/ui'
import { GitBranch } from 'lucide-react'

const DEFAULTS = { bst: [50, 30, 70, 20, 40, 60, 80], avl: [30, 20, 40, 10, 25, 35, 50] }
const DEFAULT_INPUT = { bst: '90', avl: '15' }
const DEFAULT_GRAPH_NODES = ['A', 'B', 'C', 'D', 'E', 'F']
const DEFAULT_GRAPH_EDGES = 'A-B, A-C, B-D, B-E, C-F'
const OPS = [
  { value: 'insert', label: 'Insert' },
  { value: 'delete', label: 'Delete' },
  { value: 'search', label: 'Search' },
  { value: 'traversal', label: 'Walk' },
]
const TRAVERSALS = [
  { value: 'inorder', label: 'In-order (left, root, right)' },
  { value: 'preorder', label: 'Pre-order (root, left, right)' },
  { value: 'postorder', label: 'Post-order (left, right, root)' },
]

const parseIntList = (s) => s.split(',').map((x) => parseInt(x.trim(), 10)).filter((n) => !Number.isNaN(n))
const parseNodeList = (s) => s.split(',').map((x) => x.trim()).filter(Boolean)
const parseEdgeList = (s) => s.split(',').map((x) => x.trim()).filter(Boolean)
  .map((x) => { const p = x.split('-'); return p.length >= 2 ? { from: p[0].trim(), to: p[1].trim() } : null })
  .filter(Boolean)

export default function TreesGraphs() {
  const [activeTab, setActiveTab] = useState('bst') // 'bst' | 'avl' | 'graph'

  // Tree state, keyed by kind so BST and AVL keep separate trees
  const [values, setValues] = useState(DEFAULTS)
  const [valuesText, setValuesText] = useState({ bst: DEFAULTS.bst.join(', '), avl: DEFAULTS.avl.join(', ') })
  const [ops, setOps] = useState({ bst: 'insert', avl: 'insert' })
  const [inputs, setInputs] = useState(DEFAULT_INPUT)
  const [traversal, setTraversal] = useState({ bst: 'inorder', avl: 'inorder' })

  // Graph state
  const [graphNodes, setGraphNodes] = useState(DEFAULT_GRAPH_NODES.join(', '))
  const [graphEdgesText, setGraphEdgesText] = useState(DEFAULT_GRAPH_EDGES)
  const [graphAlgo, setGraphAlgo] = useState('bfs')
  const [graphStartNode, setGraphStartNode] = useState('A')

  const [performance, setPerformance] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const pb = usePlayback()

  const isTree = activeTab !== 'graph'
  const kind = activeTab
  const op = isTree ? ops[kind] : graphAlgo

  const resetRun = () => { pb.clear(); setPerformance(null); setError(null) }
  const setTreeValues = (k, list) => { setValues((v) => ({ ...v, [k]: list })); setValuesText((t) => ({ ...t, [k]: list.join(', ') })) }

  const onValuesText = (e) => {
    const text = e.target.value
    setValuesText((t) => ({ ...t, [kind]: text }))
    const p = parseIntList(text)
    if (p.length > 0) setValues((v) => ({ ...v, [kind]: p }))
  }

  const handleRun = async () => {
    resetRun()
    let endpoint = ''
    let payload = {}

    if (isTree) {
      const current = values[kind]
      if (current.length === 0) return setError('Enter at least one value for the tree.')
      if (op === 'traversal') {
        endpoint = `/${kind}/traversal`; payload = { values: current, traversal_type: traversal[kind] }
      } else {
        const v = parseInt(inputs[kind], 10)
        if (Number.isNaN(v)) return setError(`Enter a whole number to ${op}.`)
        endpoint = `/${kind}/${op}`
        payload = op === 'insert' ? { values: current, new_value: v } : { values: current, target: v }
      }
    } else {
      const nodes = parseNodeList(graphNodes)
      const edges = parseEdgeList(graphEdgesText)
      const start = graphStartNode.trim()
      if (nodes.length === 0) return setError('Enter at least one node.')
      if (!nodes.includes(start)) return setError(`Start node "${start}" is not in the node list.`)
      endpoint = `/graph/${graphAlgo}`; payload = { nodes, edges, start_node: start }
    }

    setLoading(true)
    try {
      const { data } = await api.post(endpoint, payload)
      pb.load(data.states || [])
      setPerformance(data.performance || null)

      // Keep the tree as the operation left it
      if (isTree) {
        const current = values[kind]
        const v = parseInt(inputs[kind], 10)
        if (op === 'insert' && !Number.isNaN(v) && !current.includes(v)) setTreeValues(kind, [...current, v])
        if (op === 'delete' && data.found && data.updated_values) {
          setTreeValues(kind, kind === 'avl' ? data.updated_values : current.filter((x) => x !== v))
        }
      }

      if (data.performance) {
        const size = isTree ? values[kind].length : parseNodeList(graphNodes).length
        api.post('/performance/save', {
          algorithm: `${kind}_${op}`,
          data_structure: kind,
          operation: op,
          input_size: size,
          execution_time_ms: data.performance.execution_time_ms,
          memory_usage_kb: data.performance.memory_usage_kb,
          operation_count: data.performance.operation_count,
          input_data: payload,
        }).catch(() => {})
      }
    } catch (err) {
      setError(err.response?.data?.detail || 'The operation could not run. Check the inputs and try again.')
    } finally {
      setLoading(false)
    }
  }

  const runLabel = isTree ? (op === 'traversal' ? 'Walk the tree' : `Run ${op}`) : `Run ${graphAlgo.toUpperCase()}`

  const treeControls = isTree && (
    <Panel title={kind === 'avl' ? 'AVL tree' : 'Binary search tree'}>
      <div className="space-y-4">
        <Field label="Tree values" htmlFor="tree-values" hint="Inserted in this order. Updates after insert and delete.">
          <input id="tree-values" type="text" value={valuesText[kind]} onChange={onValuesText} className="field font-mono text-[0.88rem]" />
        </Field>
        <div>
          <span className="label">Operation</span>
          <Segmented full label="Operation" value={op} onChange={(v) => setOps((o) => ({ ...o, [kind]: v }))} options={OPS} />
        </div>
        {op === 'traversal' ? (
          <Field label="Order" htmlFor="tree-traversal">
            <select id="tree-traversal" value={traversal[kind]} onChange={(e) => setTraversal((t) => ({ ...t, [kind]: e.target.value }))} className="field">
              {TRAVERSALS.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
            </select>
          </Field>
        ) : (
          <Field label={`Value to ${op}`} htmlFor="tree-input">
            <input id="tree-input" type="number" inputMode="numeric" value={inputs[kind]} onChange={(e) => setInputs((i) => ({ ...i, [kind]: e.target.value }))} className="field font-mono" />
          </Field>
        )}
      </div>
    </Panel>
  )

  const graphControls = !isTree && (
    <Panel title="Graph">
      <div className="space-y-4">
        <Field label="Nodes" htmlFor="graph-nodes" hint="Comma separated, e.g. A, B, C">
          <input id="graph-nodes" type="text" value={graphNodes} onChange={(e) => setGraphNodes(e.target.value)} className="field font-mono text-[0.88rem]" />
        </Field>
        <Field label="Edges" htmlFor="graph-edges" hint="Pairs joined by a dash, e.g. A-B, B-C">
          <textarea id="graph-edges" rows={3} value={graphEdgesText} onChange={(e) => setGraphEdgesText(e.target.value)} className="field font-mono text-[0.88rem] resize-none" />
        </Field>
        <Field label="Start node" htmlFor="graph-start">
          <input id="graph-start" type="text" value={graphStartNode} onChange={(e) => setGraphStartNode(e.target.value)} className="field font-mono" />
        </Field>
        <div>
          <span className="label">Traversal</span>
          <Segmented full label="Traversal" value={graphAlgo} onChange={setGraphAlgo} options={[{ value: 'bfs', label: 'Breadth first' }, { value: 'dfs', label: 'Depth first' }]} />
        </div>
      </div>
    </Panel>
  )

  return (
    <Page>
      <PageHeader title="Trees & Graphs" description="Watch comparisons travel down a BST, see an AVL tree rotate back into balance, and follow BFS or DFS across a graph.">
        <Segmented label="Structure" value={activeTab} onChange={(t) => { setActiveTab(t); resetRun() }} options={[{ value: 'bst', label: 'BST' }, { value: 'avl', label: 'AVL' }, { value: 'graph', label: 'Graph' }]} />
      </PageHeader>

      {activeTab === 'avl' && (
        <div className="mb-5"><Notice kind="info">
          An AVL tree keeps itself balanced. Each node shows its balance factor <span className="font-mono">bf</span> = height(left) − height(right). When |bf| exceeds 1 the tree rotates (LL, RR, LR or RL); the node out of balance is outlined in red, and the rotating node turns orange.
        </Notice></div>
      )}

      <Workbench
        controls={
          <>
            {treeControls}
            {graphControls}
            {error && <Notice>{error}</Notice>}
            <button type="button" onClick={handleRun} disabled={loading} className="tab-btn tab-btn-primary w-full">
              {loading ? <><Spinner /> Running…</> : <><Play size={16} aria-hidden="true" /> {runLabel}</>}
            </button>
            <Panel title="Measured">
              {performance ? (
                <Readout items={[
                  { label: 'Time', value: `${performance.execution_time_ms} ms` },
                  { label: 'Memory', value: `${performance.memory_usage_kb} KB` },
                  { label: 'Steps', value: performance.operation_count },
                ]} />
              ) : <p className="muted text-[0.9rem]">Time, memory and step count appear after a run.</p>}
            </Panel>
            {isTree && (
              <button type="button" onClick={() => { setTreeValues(kind, DEFAULTS[kind]); resetRun() }} className="text-[0.88rem] text-ash hover:text-ink inline-flex items-center gap-1.5 underline">
                <RotateCcw size={14} aria-hidden="true" /> Reset to the sample tree
              </button>
            )}
          </>
        }
      >
        <Stage minH={420}>
          {pb.current ? (
            isTree ? <BSTVisualizer state={pb.current} /> : <GraphVisualizer state={pb.current} />
          ) : isTree ? (
            <EmptyStage icon={GitBranch} title={`${values[kind].length} values ready`}>
              <span className="font-mono">{values[kind].join(', ')}</span><br />Run an operation to build the tree and step through it.
            </EmptyStage>
          ) : <GraphVisualizer state={null} />}
        </Stage>
        <AnimationControls {...pb.controls} />
      </Workbench>
    </Page>
  )
}
