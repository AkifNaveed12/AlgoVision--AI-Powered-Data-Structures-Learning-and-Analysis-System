import { useRef } from 'react'

const STEP_DEG = 60 // one sixth of a turn advances the algorithm by one step

/**
 * The crank that drives every visualizer.
 * Drag it round (either direction), click it, or use arrow keys: each notch is one step.
 */
export default function Crank({ step = 0, total = 0, onStep, size = 92, label = 'Algorithm crank', disabled = false }) {
  const ref = useRef(null)
  const drag = useRef(null)

  const angleAt = (e) => {
    const r = ref.current.getBoundingClientRect()
    return (Math.atan2(e.clientY - (r.top + r.height / 2), e.clientX - (r.left + r.width / 2)) * 180) / Math.PI
  }

  const onPointerDown = (e) => {
    if (disabled) return
    ref.current.setPointerCapture(e.pointerId)
    drag.current = { last: angleAt(e), acc: 0, moved: false }
  }

  const onPointerMove = (e) => {
    const d = drag.current
    if (!d) return
    const a = angleAt(e)
    let delta = a - d.last
    if (delta > 180) delta -= 360
    if (delta < -180) delta += 360
    d.last = a
    d.acc += delta
    while (d.acc >= STEP_DEG) { d.acc -= STEP_DEG; d.moved = true; onStep?.(1) }
    while (d.acc <= -STEP_DEG) { d.acc += STEP_DEG; d.moved = true; onStep?.(-1) }
    if (Math.abs(d.acc) > 8) d.moved = true
  }

  const onPointerUp = () => {
    const d = drag.current
    drag.current = null
    if (d && !d.moved) onStep?.(1) // a plain click is one forward turn
  }

  const onKeyDown = (e) => {
    if (disabled) return
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp' || e.key === ' ' || e.key === 'Enter') { e.preventDefault(); onStep?.(1) }
    if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') { e.preventDefault(); onStep?.(-1) }
  }

  const rotation = step * STEP_DEG
  return (
    <div
      ref={ref}
      role="slider"
      tabIndex={disabled ? -1 : 0}
      aria-label={label}
      aria-valuemin={total ? 1 : 0}
      aria-valuemax={total}
      aria-valuenow={total ? step + 1 : 0}
      aria-valuetext={total ? `Step ${step + 1} of ${total}` : 'Nothing to step yet'}
      aria-disabled={disabled}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={() => { drag.current = null }}
      onKeyDown={onKeyDown}
      className={`relative shrink-0 rounded-full touch-none select-none ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-grab active:cursor-grabbing'}`}
      style={{ width: size, height: size }}
    >
      <svg viewBox="0 0 100 100" width={size} height={size} aria-hidden="true" className="overflow-visible">
        {/* disc: a paper wheel lifted off its board */}
        <circle cx="50" cy="53" r="44" fill="rgba(37,36,34,.18)" />
        <circle cx="50" cy="50" r="44" fill="#ffffff" stroke="#d9d3c7" strokeWidth="1" />
        {[...Array(6)].map((_, i) => {
          const t = (i * 60 * Math.PI) / 180
          return <circle key={i} cx={50 + Math.cos(t) * 36} cy={50 + Math.sin(t) * 36} r="2" fill="#d6c6a4" />
        })}
        <g style={{ transform: `rotate(${rotation}deg)`, transformOrigin: '50px 50px', transition: 'transform 260ms cubic-bezier(0.16,1,0.3,1)' }}>
          <rect x="47" y="12" width="6" height="40" rx="3" fill="#252422" />
          <circle cx="50" cy="16" r="9.5" fill="#eb5e28" stroke="#252422" strokeWidth="2" />
          <circle cx="50" cy="16" r="3" fill="#252422" opacity=".25" />
        </g>
        <circle cx="50" cy="50" r="10" fill="#e8dcc4" stroke="#252422" strokeWidth="2" />
        <circle cx="50" cy="50" r="3" fill="#252422" />
      </svg>
    </div>
  )
}
