import { useEffect, useRef } from 'react'
import { dayKey } from '../lib/streak'

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const GAP = 3

// Solved work speaks leaf (the "found" tone); a day of attempts without a solve is kraft.
const shade = (d) => {
  if (!d) return { background: 'var(--sheet)', boxShadow: 'inset 0 0 0 1px #d9d3c7' }
  if (!d.solved) return { background: '#d6c6a4' }
  if (d.solved === 1) return { background: '#9cc2a8' }
  if (d.solved <= 3) return { background: '#5e9b73' }
  return { background: '#2f7a4b' }
}

const LEGEND = [
  { label: 'No practice', d: null },
  { label: 'Tried, not solved', d: { solved: 0, attempts: 1 } },
  { label: '1 solved', d: { solved: 1 } },
  { label: '2–3 solved', d: { solved: 2 } },
  { label: '4 or more', d: { solved: 4 } },
]

const describe = (date, d) => {
  const when = date.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })
  if (!d) return `${when}: no practice`
  return `${when}: ${d.solved} solved, ${d.attempts} submission${d.attempts === 1 ? '' : 's'}`
}

/** A year of practice, one cell per day, weeks as columns (Sunday on top). */
export default function ActivityMap({ days }) {
  const scroller = useRef(null)
  // On narrow screens the map scrolls; open it on the recent end, like GitHub does.
  useEffect(() => { const el = scroller.current; if (el) el.scrollLeft = el.scrollWidth }, [])
  const today = new Date()
  const start = new Date(today.getFullYear(), today.getMonth(), today.getDate() - 364)
  start.setDate(start.getDate() - start.getDay())

  const weeks = []
  for (const d = new Date(start); d <= today;) {
    const week = []
    for (let i = 0; i < 7; i += 1) {
      week.push(d <= today ? new Date(d) : null)
      d.setDate(d.getDate() + 1)
    }
    weeks.push(week)
  }

  const cols = `1.9rem repeat(${weeks.length}, minmax(0, 1fr))`

  // A month's name sits over the week that holds its 1st.
  const monthLabels = weeks.map((w) => {
    const first = w.find((x) => x && x.getDate() === 1)
    return first ? MONTHS[first.getMonth()] : ''
  })

  return (
    <figure className="m-0">
      <div ref={scroller} className="overflow-x-auto pb-2 -mx-1 px-1" tabIndex={0} aria-label="Practice map, scrolls sideways on small screens">
        <div className="min-w-[36rem]">
          <div className="grid font-display font-bold uppercase text-[0.72rem] tracking-[0.06em] text-ash mb-1.5" style={{ gridTemplateColumns: cols, columnGap: GAP }} aria-hidden="true">
            <span />
            {monthLabels.map((m, i) => <span key={i} className="whitespace-nowrap w-0">{m}</span>)}
          </div>
          <div className="grid grid-flow-col" style={{ gridTemplateColumns: cols, gridTemplateRows: 'repeat(7, auto)', gap: GAP }} role="img" aria-label="Practice over the past year: one square per day, greener means more problems solved">
            {['', 'Mon', '', 'Wed', '', 'Fri', ''].map((l, i) => (
              <span key={`d${i}`} className="font-display font-bold uppercase text-[0.7rem] tracking-[0.06em] text-ash self-center leading-none" aria-hidden="true">{l}</span>
            ))}
            {weeks.flat().map((date, i) => {
              if (!date) return <span key={i} />
              const d = days[dayKey(date)]
              return <span key={i} title={describe(date, d)} className="aspect-square rounded-[2px]" style={shade(d)} />
            })}
          </div>
        </div>
      </div>
      <figcaption className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-[0.8rem] text-ash">
        {LEGEND.map((l) => (
          <span key={l.label} className="inline-flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-[2px]" style={shade(l.d)} aria-hidden="true" />{l.label}
          </span>
        ))}
      </figcaption>
    </figure>
  )
}
