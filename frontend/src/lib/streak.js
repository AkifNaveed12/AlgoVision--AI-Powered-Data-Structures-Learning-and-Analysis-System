// Practice activity bucketed by the student's local day.

export const dayKey = (d) => {
  const x = new Date(d)
  return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`
}

/** { 'YYYY-MM-DD': { solved, attempts } } from the profile's activity list. */
export function bucketActivity(activity = []) {
  const days = {}
  for (const a of activity) {
    const k = dayKey(a.attempted_at)
    const d = (days[k] ||= { solved: 0, attempts: 0 })
    d.attempts += 1
    if (a.status === 'Accepted') d.solved += 1
  }
  return days
}

/**
 * Current streak: consecutive active days ending today, or ending yesterday
 * (a streak stays alive until the day is over). Longest: best run in the data.
 */
export function computeStreaks(days, today = new Date()) {
  const has = (d) => !!days[dayKey(d)]
  const cursor = new Date(today.getFullYear(), today.getMonth(), today.getDate())
  if (!has(cursor)) cursor.setDate(cursor.getDate() - 1)
  let current = 0
  while (has(cursor)) { current += 1; cursor.setDate(cursor.getDate() - 1) }

  let longest = 0, run = 0, prev = null
  for (const k of Object.keys(days).sort()) {
    const t = new Date(`${k}T00:00:00`)
    run = prev && Math.round((t - prev) / 86400000) === 1 ? run + 1 : 1
    longest = Math.max(longest, run)
    prev = t
  }
  return { current, longest: Math.max(longest, current), activeToday: has(today) }
}
