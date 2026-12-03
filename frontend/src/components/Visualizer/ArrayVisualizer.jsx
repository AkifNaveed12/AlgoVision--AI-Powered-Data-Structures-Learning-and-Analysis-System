import { Rows3 } from 'lucide-react'
import { TONES, legendFor } from './tones'
import { EmptyStage, Legend } from '../ui'

function toneFor(state, idx, val) {
  if (state.highlight !== idx) return 'idle'
  if (state.operation === 'found') return 'found'
  if (state.new_value !== undefined && val === state.new_value) return 'found'
  if (state.operation === 'delete' || state.operation === 'not_found') return 'removed'
  if (state.operation === 'compare') return 'compare'
  return 'active'
}

export default function ArrayVisualizer({ state }) {
  if (!state || !state.elements) {
    return <EmptyStage icon={Rows3} title="Nothing on the stage yet">Choose an operation and press Run to lay the array out cell by cell.</EmptyStage>
  }

  return (
    <div className="w-full flex flex-col items-center gap-7 px-4 py-8">
      <ol className="flex flex-wrap justify-center gap-2.5 max-w-4xl" aria-label="Array cells">
        {state.elements.map((val, idx) => {
          const tone = TONES[toneFor(state, idx, val)]
          const isOn = state.highlight === idx
          return (
            <li key={`${idx}-${val ?? 'empty'}`} className="flex flex-col items-center gap-1.5">
              <div
                className={`w-14 h-14 sm:w-16 sm:h-16 flex items-center justify-center rounded-[3px] font-mono text-[1.15rem] font-semibold tabular transition-[transform,box-shadow,background-color] duration-300 ease-out ${isOn ? '-translate-y-1.5 shadow-lift-hi' : 'shadow-press'}`}
                style={{ background: tone.fill, color: tone.text, border: `1.5px ${tone.dash ? 'dashed' : 'solid'} ${tone.stroke}` }}
              >
                {val ?? ''}
              </div>
              <span className="font-mono text-[0.75rem] text-ash tabular">[{idx}]</span>
            </li>
          )
        })}
      </ol>

      <div className="text-center min-h-[3rem]">
        <p key={state.message} className="step-caption animate-register">{state.message || 'Ready'}</p>
        {state.comparison_value !== undefined && state.operation === 'compare' && (
          <p className="muted text-[0.85rem] mt-2">Target value: <span className="font-mono text-ink">{state.comparison_value}</span></p>
        )}
      </div>
      <Legend items={legendFor('active', 'compare', 'found', 'removed')} />
    </div>
  )
}
