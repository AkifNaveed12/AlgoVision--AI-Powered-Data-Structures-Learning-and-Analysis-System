import { Share2 } from 'lucide-react'
import { TONES, legendFor } from './tones'
import { EmptyStage, Legend } from '../ui'

/** state: { nodes:[{id,label,x,y}], edges, visited:[], frontier:[], current, operation, message } */
export default function GraphVisualizer({ state }) {
  if (!state) {
    return <EmptyStage icon={Share2} title="No graph drawn yet">Enter nodes and edges, then run BFS or DFS to see the frontier spread.</EmptyStage>
  }
  const { nodes = [], edges = [], visited = [], frontier = [], current, message } = state
  const r = 26, size = 700, c = size / 2
  const byId = Object.fromEntries(nodes.map((n) => [n.id, n]))
  const toneOf = (id) => (id === current ? 'active' : visited.includes(id) ? 'done' : frontier.includes(id) ? 'frontier' : 'idle')

  return (
    <div className="w-full flex flex-col items-center gap-4 px-3 py-6">
      <p key={message} className="step-caption animate-register text-center">{message || 'Ready'}</p>
      <div className="w-full overflow-auto flex justify-center">
        <svg viewBox={`0 0 ${size} ${size}`} width="100%" style={{ maxHeight: 400, minHeight: 220 }} role="img" aria-label={`Graph with ${nodes.length} nodes`}>
          {edges.map((e, i) => {
            const a = byId[e.from], b = byId[e.to]
            if (!a || !b) return null
            const walked = visited.includes(e.from) && visited.includes(e.to)
            return <line key={i} x1={a.x + c} y1={a.y + c} x2={b.x + c} y2={b.y + c} stroke={walked ? '#252422' : '#b9a57d'} strokeWidth={walked ? 2.6 : 1.6} style={{ transition: 'stroke 250ms' }} />
          })}
          {nodes.map((n) => {
            const t = TONES[toneOf(n.id)]
            const x = n.x + c, y = n.y + c
            return (
              <g key={n.id}>
                <circle cx={x} cy={y + 3} r={r} fill="rgba(37,36,34,.16)" />
                <circle cx={x} cy={y} r={r} fill={t.fill} stroke={t.stroke} strokeWidth={n.id === current ? 2.6 : 1.6} strokeDasharray={t.dash || undefined} style={{ transition: 'fill 250ms' }} />
                <text x={x} y={y + 1} textAnchor="middle" dominantBaseline="middle" fontFamily="Big Shoulders Display Variable, sans-serif" fontSize="18" fontWeight="800" fill={t.text}>{n.label || n.id}</text>
              </g>
            )
          })}
        </svg>
      </div>
      {visited.length > 0 && (
        <p className="text-[0.9rem]"><span className="label inline mr-2">Visit order</span><span className="font-mono">{visited.join(' → ')}</span></p>
      )}
      <Legend items={legendFor('active', 'frontier', 'done', 'idle')} />
    </div>
  )
}
