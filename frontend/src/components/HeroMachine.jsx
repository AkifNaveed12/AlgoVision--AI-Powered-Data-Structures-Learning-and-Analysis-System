import { useEffect, useRef, useState } from 'react'
import Crank from './Crank'

const ROW = [3, 8, 12, 17, 23, 31, 42, 56]
const TARGET = 31

/** Binary search, written out as the frames the crank steps through. */
function buildFrames(row, target) {
  const frames = []
  let low = 0, high = row.length - 1, looks = 0
  frames.push({ low, high, mid: null, phase: 0, text: `Find ${target} in a sorted row. The whole row is in play: low 0, high ${high}.` })
  while (low <= high) {
    const mid = Math.floor((low + high) / 2)
    looks++
    frames.push({ low, high, mid, phase: 1, text: `Look at the middle, index ${mid}: it holds ${row[mid]}.` })
    if (row[mid] === target) {
      frames.push({ low, high, mid, found: true, phase: 2, text: `${target} found at index ${mid} after ${looks} looks. Eight cells, ${looks} looks: that is O(log n).` })
      break
    }
    if (row[mid] < target) {
      low = mid + 1
      frames.push({ low, high, mid: null, phase: 1, text: `${row[mid]} is smaller than ${target}, so the left half is out. Low moves to ${low}.` })
    } else {
      high = mid - 1
      frames.push({ low, high, mid: null, phase: 1, text: `${row[mid]} is bigger than ${target}, so the right half is out. High moves to ${high}.` })
    }
  }
  return frames
}

const FRAMES = buildFrames(ROW, TARGET)
const STRIP = [
  { n: 1, title: 'Load', text: 'A sorted row' },
  { n: 2, title: 'Turn', text: 'One look per turn' },
  { n: 3, title: 'Found', text: 'Count the looks' },
]

function Marker({ label, index, tone = 'ink' }) {
  return (
    <span
      className="absolute top-0 flex flex-col items-center transition-[left] duration-300 ease-out"
      style={{ left: `calc(${index} * (var(--cell) + var(--gap)) + var(--cell) / 2)`, transform: 'translateX(-50%)' }}
    >
      <svg width="12" height="9" viewBox="0 0 12 9" aria-hidden="true"><path d="M6 0 12 9H0z" fill={tone === 'signal' ? '#eb5e28' : '#252422'} /></svg>
      <span className={`mt-0.5 px-1.5 py-[3px] rounded-[2px] font-display font-extrabold uppercase text-[0.72rem] leading-none tracking-[0.06em] shadow-press ${tone === 'signal' ? 'bg-signal text-ink' : 'bg-ink text-paper'}`}>{label}</span>
    </span>
  )
}

export default function HeroMachine() {
  const [step, setStep] = useState(0)
  const [touched, setTouched] = useState(false)
  const root = useRef(null)

  // A slow demo turn until the visitor takes the crank. Never with reduced motion.
  useEffect(() => {
    if (touched || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined
    let visible = true
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting })
    if (root.current) io.observe(root.current)
    const id = setInterval(() => { if (visible) setStep((s) => (s + 1) % FRAMES.length) }, 2300)
    return () => { clearInterval(id); io.disconnect() }
  }, [touched])

  const turn = (d) => {
    setTouched(true)
    setStep((s) => (s + d + FRAMES.length) % FRAMES.length)
  }

  const f = FRAMES[step]
  const toneOf = (i) => {
    if (f.found && i === f.mid) return 'bg-leaf text-paper border-[#1f5233] -translate-y-2 shadow-lift-hi'
    if (i === f.mid) return 'bg-signal text-ink border-ink -translate-y-2 shadow-lift-hi'
    if (i < f.low || i > f.high) return 'bg-grey/70 text-ash/80 border-transparent shadow-none'
    return 'bg-sheet text-ink border-ink shadow-press'
  }

  return (
    <div ref={root} className="kraft-panel kraft-fiber p-3 sm:p-4 shadow-lift" style={{ '--notch-bg': 'var(--kraft)' }}>
      <div className="grid grid-cols-1 md:grid-cols-[minmax(0,1fr)_8.5rem] gap-3">
        {/* Stage */}
        <div className="bg-sheet rounded-[4px] shadow-lift flex flex-col">
          <div className="flex items-center justify-between px-4 pt-3.5">
            <span className="font-display font-extrabold uppercase text-[0.95rem] tracking-[0.05em]">Binary search</span>
            <span className="font-mono text-[0.78rem] text-ash tabular">target <span className="text-ink font-semibold">{TARGET}</span></span>
          </div>

          <div className="flex-1 px-3 sm:px-5 pt-6 pb-2 flex items-center justify-center [--cell:2.15rem] [--gap:0.25rem] sm:[--cell:3.1rem] sm:[--gap:0.45rem]">
            <div>
              <ol className="flex" style={{ gap: 'var(--gap)' }} aria-label="Sorted row of eight numbers">
                {ROW.map((v, i) => (
                  <li key={v} className="flex flex-col items-center gap-1">
                    <span
                      className={`flex items-center justify-center rounded-[3px] border-[1.5px] font-mono font-semibold text-[0.85rem] sm:text-[1.05rem] tabular transition-[transform,background-color,color,box-shadow,border-color] duration-300 ease-out ${toneOf(i)}`}
                      style={{ width: 'var(--cell)', height: 'var(--cell)' }}
                    >{v}</span>
                    <span className="font-mono text-[0.68rem] text-ash tabular">{i}</span>
                  </li>
                ))}
              </ol>
              <div className="relative h-11 mt-1" aria-hidden="true">
                <Marker label="low" index={f.low} />
                <Marker label="high" index={f.high} />
                {f.mid !== null && <Marker label="mid" index={f.mid} tone="signal" />}
              </div>
            </div>
          </div>

          {/* Stage base: crank + caption strip */}
          <div className="mt-auto bg-kraft/70 rounded-b-[4px] px-3 sm:px-4 py-3 flex items-center gap-3 sm:gap-4 border-t border-kraft-deep/70">
            <div className="flex flex-col items-center gap-1 shrink-0">
              <Crank step={step} total={FRAMES.length} onStep={turn} size={74} label="Turn the crank to step the binary search" />
              <span className="font-display font-bold uppercase text-[0.7rem] tracking-[0.08em] text-ash">{touched ? 'Drag or click' : 'Turn me'}</span>
            </div>
            <div className="min-w-0 flex-1">
              <p className="font-mono text-[0.72rem] text-ash tabular mb-1">step {step + 1} / {FRAMES.length}</p>
              <p key={step} className="bg-sheet rounded-[2px] shadow-press px-3 py-2 text-[0.88rem] sm:text-[0.93rem] leading-snug animate-register" aria-live="polite">{f.text}</p>
            </div>
          </div>
        </div>

        {/* How it moves strip */}
        <ol className="grid grid-cols-3 md:grid-cols-1 gap-2 md:gap-3" aria-label="How it moves">
          {STRIP.map((s, i) => {
            const on = f.phase === i
            return (
              <li key={s.n} className={`rounded-[3px] px-3 py-2.5 md:py-3 transition-[background-color,box-shadow] duration-300 ease-out ${on ? 'bg-signal shadow-lift' : 'bg-sheet/80 shadow-press'}`}>
                <span className="block font-stencil font-extrabold text-[1.9rem] md:text-[2.4rem] leading-none tabular">{s.n}</span>
                <span className="block font-display font-extrabold uppercase text-[1rem] leading-none mt-1">{s.title}</span>
                <span className={`hidden sm:block text-[0.78rem] mt-1 ${on ? 'text-ink' : 'text-ash'}`}>{s.text}</span>
              </li>
            )
          })}
        </ol>
      </div>
    </div>
  )
}
