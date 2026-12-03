import { GitBranch } from 'lucide-react'
import { TONES, legendFor } from './tones'
import { EmptyStage, Legend } from '../ui'

/**
 * Renders a BST or AVL tree. state: { type, nodes:[{id,value,x,y,balance_factor?}], edges, highlight, operation, message, rotation }
 */
const ROTATIONS = { LL: 'LL case: right rotation', RR: 'RR case: left rotation', LR: 'LR case: left-right rotation', RL: 'RL case: right-left rotation' }

function toneFor(op) {
  if (op === 'found' || op === 'visit' || op === 'insert') return 'found'
  if (op === 'not_found' || op === 'delete') return 'removed'
  if (op === 'unbalanced') return 'warn'
  if (op === 'rotate') return 'active'
  if (op === 'compare') return 'compare'
  return 'active'
}

export default function BSTVisualizer({ state }) {
  if (!state) {
    return <EmptyStage icon={GitBranch} title="The tree is waiting">Pick an operation and run it to watch each comparison travel down the branches.</EmptyStage>
  }
  const { nodes = [], edges = [], highlight, operation, message, rotation, type } = state
  const isAVL = type === 'avl'
  if (nodes.length === 0) return <EmptyStage icon={GitBranch} title="Empty tree">Insert a value to plant the root.</EmptyStage>

  const pad = 50, r = 25
  const xs = nodes.map((n) => n.x), ys = nodes.map((n) => n.y)
  const minX = Math.min(...xs), maxX = Math.max(...xs), minY = Math.min(...ys), maxY = Math.max(...ys)
  const w = Math.max(maxX - minX + pad * 4, 400), h = Math.max(maxY - minY + pad * 4, 260)
  const ox = -minX + pad * 2, oy = -minY + pad * 2
  const byId = Object.fromEntries(nodes.map((n) => [n.id, n]))

  return (
    <div className="w-full flex flex-col items-center gap-4 px-3 py-6">
      <p key={message} className="step-caption animate-register text-center">{message || 'Ready'}</p>
      {isAVL && rotation && ROTATIONS[rotation] && (
        <span className="chip bg-signal text-ink">{ROTATIONS[rotation]}</span>
      )}
      <div className="w-full overflow-auto flex justify-center">
        <svg viewBox={`0 0 ${w} ${h}`} width="100%" style={{ maxHeight: 400, minHeight: 220 }} role="img" aria-label={`${isAVL ? 'AVL' : 'Binary search'} tree with ${nodes.length} nodes`}>
          {edges.map((e, i) => {
            const a = byId[e.from], b = byId[e.to]
            if (!a || !b) return null
            const x1 = a.x + ox, y1 = a.y + oy, x2 = b.x + ox, y2 = b.y + oy
            const d = Math.hypot(x2 - x1, y2 - y1) || 1, ux = (x2 - x1) / d, uy = (y2 - y1) / d
            return <line key={i} x1={x1 + ux * r} y1={y1 + uy * r} x2={x2 - ux * r} y2={y2 - uy * r} stroke="#252422" strokeWidth="1.6" />
          })}
          {nodes.map((n) => {
            const cx = n.x + ox, cy = n.y + oy
            const on = n.id === highlight
            const t = TONES[on ? toneFor(operation) : 'idle']
            const bf = n.balance_factor
            const showBf = isAVL && bf !== undefined && bf !== null
            return (
              <g key={n.id} style={{ transition: 'transform 300ms cubic-bezier(0.16,1,0.3,1)' }}>
                <circle cx={cx} cy={cy + 3} r={r} fill="rgba(37,36,34,.16)" />
                <circle cx={cx} cy={cy} r={r} fill={t.fill} stroke={t.stroke} strokeWidth={on ? 2.5 : 1.6} strokeDasharray={t.dash || undefined} style={{ transition: 'fill 250ms, stroke 250ms' }} />
                <text x={cx} y={showBf ? cy - 3 : cy + 1} textAnchor="middle" dominantBaseline="middle" fontFamily="JetBrains Mono Variable, monospace" fontSize="13" fontWeight="600" fill={t.text}>{n.value}</text>
                {showBf && (
                  <text x={cx} y={cy + 11} textAnchor="middle" dominantBaseline="middle" fontFamily="JetBrains Mono Variable, monospace" fontSize="9" fontWeight="600" fill={Math.abs(bf) > 1 ? '#b3261e' : t.text} opacity=".85">bf {bf}</text>
                )}
              </g>
            )
          })}
        </svg>
      </div>
      <Legend items={legendFor('active', 'compare', 'found', 'removed', ...(isAVL ? ['warn'] : []))} />
    </div>
  )
}
