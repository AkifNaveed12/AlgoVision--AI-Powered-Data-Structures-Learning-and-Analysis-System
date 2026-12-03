import { Link } from 'react-router-dom'
import { useMemo } from 'react'
import { useAuth } from '../context/AuthContext'
import { bucketActivity, computeStreaks } from '../lib/streak'

/** Streak numbers from the signed-in student's practice history. */
export function useStreak() {
  const { profile } = useAuth()
  return useMemo(() => {
    const days = bucketActivity(profile?.activity)
    return { days, ...computeStreaks(days), ready: !!profile }
  }, [profile])
}

/**
 * A drawn flame. Lit (signal orange, flickering) when today already counts;
 * kraft when the streak is alive but today is still open; grey at zero.
 */
export function Flame({ size = 18, state = 'lit' }) {
  const fill = state === 'lit' ? '#eb5e28' : state === 'warm' ? '#b9a57d' : '#dcd5c8'
  const core = state === 'lit' ? '#fbe3d6' : '#f8f9fa'
  return (
    <svg viewBox="0 0 24 28" width={size} height={size * 28 / 24} aria-hidden="true" className={`shrink-0 overflow-visible ${state === 'lit' ? 'flame-lit' : ''}`}>
      <path className="flame-outer" d="M12 1.5c.6 4.2 3.2 6.3 5.4 8.9 2.4 2.8 3.6 5.4 3.6 8.4A9 9 0 0 1 3 18.8c0-3.4 1.6-6 3.6-7.9.3 2 1.2 3.4 2.6 4.1-.5-4.9.6-9.6 2.8-13.5Z" fill={fill} stroke="#252422" strokeWidth="1.4" strokeLinejoin="round" />
      <path className="flame-core" d="M12.2 13.2c1.9 2 3.6 3.6 3.6 6.1a3.8 3.8 0 0 1-7.6 0c0-1.6.7-2.8 1.8-3.8.2 1 .7 1.6 1.3 1.9-.3-1.5.1-2.9.9-4.2Z" fill={core} stroke="#252422" strokeWidth="1.1" strokeLinejoin="round" />
    </svg>
  )
}

export const flameState = ({ current, activeToday }) => (activeToday ? 'lit' : current > 0 ? 'warm' : 'out')

/** Greeting strip on the first screen after sign-in: who you are and how the streak stands. */
export function StreakBanner() {
  const { displayName } = useAuth()
  const streak = useStreak()
  const first = displayName.split(' ')[0]
  return (
    <div className="kraft-panel kraft-fiber flex flex-wrap items-center justify-between gap-x-6 gap-y-3 px-4 sm:px-5 py-3.5 mb-7">
      <div className="flex items-center gap-3.5 min-w-0">
        <Flame size={30} state={flameState(streak)} />
        <div className="min-w-0">
          <p className="font-display font-extrabold uppercase text-[1.35rem] leading-none truncate">Welcome back, {first}</p>
          <p className="text-[0.9rem] text-ash mt-1">
            {!streak.ready ? 'Checking your streak…'
              : <><span className="font-semibold text-ink tabular">{streak.current} day streak</span>{streak.activeToday ? ' · today already counts' : streak.current ? ' · practise today to keep it' : ' · solve one problem to start one'}</>}
          </p>
        </div>
      </div>
      <div className="flex items-center gap-2">
        {streak.ready && !streak.activeToday && <Link to="/practice" className="tab-btn tab-btn-primary tab-btn-sm" style={{ '--notch-bg': 'var(--kraft)' }}>Practise today</Link>}
        <Link to="/profile" className="tab-btn tab-btn-sm" style={{ '--notch-bg': 'var(--kraft)' }}>Your progress</Link>
      </div>
    </div>
  )
}
