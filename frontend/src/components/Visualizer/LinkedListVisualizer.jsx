import { Link2 } from 'lucide-react'
import { TONES, legendFor } from './tones'
import { EmptyStage, Legend } from '../ui'

function toneFor(state, idx, val) {
  const on = state.highlight === val || state.highlight === idx
  if (!on) return 'idle'
  if (state.operation === 'found' || state.operation === 'insert') return 'found'
  if (state.operation === 'delete' || state.operation === 'not_found') return 'removed'
  if (state.operation === 'compare') return 'compare'
  return 'active'
}

export default function LinkedListVisualizer({ state }) {
  if (!state || !state.nodes) {
    return <EmptyStage icon={Link2} title="No nodes linked yet">Run an operation to watch the pointers walk the list from head to tail.</EmptyStage>
  }

  return (
    <div className="w-full flex flex-col items-center gap-7 px-4 py-8">
      <div className="w-full overflow-x-auto pb-3">
        <ol className="flex items-center min-w-max mx-auto w-fit pt-6" aria-label="Linked list nodes, head first">
          <li className="flex flex-col items-center mr-3" aria-hidden="true">
            <span className="font-display font-bold uppercase tracking-[0.06em] text-[0.85rem]">Head</span>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#252422" strokeWidth="2"><path d="M12 4v15m0 0-6-6m6 6 6-6" /></svg>
          </li>
          {state.nodes.map((val, idx) => {
            const key = toneFor(state, idx, val)
            const tone = TONES[key]
            const isCurrent = state.active_pointer === 'current' && key !== 'idle'
            return (
              <li key={`${idx}-${val}`} className="flex items-center">
                <div className="relative flex flex-col items-center">
                  {isCurrent && <span className="absolute -top-6 font-mono text-[0.75rem] font-semibold">curr</span>}
                  <div
                    className={`flex rounded-[3px] overflow-hidden transition-[transform,box-shadow] duration-300 ease-out ${key !== 'idle' ? '-translate-y-1.5 shadow-lift-hi' : 'shadow-press'}`}
                    style={{ border: `1.5px solid ${tone.stroke}` }}
                  >
                    <div className="w-12 h-12 flex items-center justify-center font-mono font-semibold tabular" style={{ background: tone.fill, color: tone.text }}>{val}</div>
                    <div className="w-6 h-12 flex items-center justify-center bg-kraft" style={{ borderLeft: `1.5px solid ${tone.stroke}` }}>
                      <span className="w-1.5 h-1.5 rounded-full bg-ink" />
                    </div>
                  </div>
                </div>
                <svg width="40" height="20" viewBox="0 0 40 20" aria-hidden="true" className="mx-1"><path d="M2 10h32m0 0-6-5m6 5-6 5" fill="none" stroke="#252422" strokeWidth="1.8" /></svg>
              </li>
            )
          })}
          <li className="w-14 h-12 flex items-center justify-center rounded-[3px] font-mono text-[0.8rem] text-ash border-[1.5px] border-dashed border-ash">null</li>
        </ol>
      </div>
      <p key={state.message} className="step-caption animate-register text-center">{state.message || 'Ready'}</p>
      <Legend items={legendFor('active', 'compare', 'found', 'removed')} />
    </div>
  )
}
