import { BarChart3 } from 'lucide-react'
import { TONES, legendFor } from './tones'
import { EmptyStage, Legend } from '../ui'

/** state: { elements, highlight, highlight2, sorted_indices, operation, message } */
function toneFor(state, idx) {
  const { highlight, highlight2, sorted_indices = [], operation } = state
  if (sorted_indices.includes(idx)) return 'done'
  if (idx === highlight) {
    if (operation === 'pivot' || operation === 'placed') return 'pivot'
    if (operation === 'insert') return 'found'
    return 'active'
  }
  if (idx === highlight2) return operation === 'swap' ? 'active' : 'compare'
  return 'idle'
}

export default function SortingVisualizer({ state, compact = false }) {
  if (!state || !state.elements) {
    return <EmptyStage icon={BarChart3} title="No bars on the stage">Enter some numbers, choose an algorithm and run it.</EmptyStage>
  }
  const { elements, message } = state
  const max = Math.max(...elements.map(Math.abs), 1)

  return (
    <div className="w-full flex flex-col items-center gap-4 px-3 py-5">
      {message && <p key={message} className="step-caption animate-register text-center">{message}</p>}
      <div className="flex items-end gap-1.5 w-full justify-center" style={{ height: compact ? 170 : 230 }}>
        {elements.map((val, idx) => {
          const t = TONES[toneFor(state, idx)]
          return (
            <div key={idx} className="flex flex-col items-center justify-end h-full" style={{ flex: 1, maxWidth: 56, minWidth: 16 }}>
              <div
                className="w-full rounded-t-[3px] transition-[height,background-color] duration-300 ease-out"
                style={{ height: `${Math.max((Math.abs(val) / max) * 100, 5)}%`, background: t.fill, border: `1.5px ${t.dash ? 'dashed' : 'solid'} ${t.stroke}`, borderBottom: 'none' }}
                title={`${val}`}
              />
              <span className="font-mono text-[0.72rem] tabular mt-1">{val}</span>
              {!compact && <span className="font-mono text-[0.68rem] text-ash tabular">{idx}</span>}
            </div>
          )
        })}
      </div>
      {!compact && <Legend items={legendFor('active', 'compare', 'pivot', 'done')} />}
    </div>
  )
}
