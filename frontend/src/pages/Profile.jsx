import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Check, KeyRound, Trophy } from 'lucide-react'
import api from '../lib/api'
import supabase from '../lib/supabaseClient'
import { useAuth } from '../context/AuthContext'
import ActivityMap from '../components/ActivityMap'
import { Flame, flameState, useStreak } from '../components/Streak'
import { EmptyStage, Field, Notice, Page, Panel, Readout, Spinner } from '../components/ui'

const joined = (iso) => (iso ? new Date(iso).toLocaleDateString(undefined, { month: 'long', year: 'numeric' }) : '')
const solvedOn = (iso) => new Date(iso).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
const CHIP = { easy: 'chip-easy', medium: 'chip-medium', hard: 'chip-hard' }

function streakNote({ current, activeToday }) {
  if (activeToday) return 'Today counts. Come back tomorrow to keep it going.'
  if (current > 0) return 'Submit one practice solution today to keep the streak alive.'
  return 'Submit a practice solution to start a streak.'
}

function NameForm({ profile, onSaved }) {
  const [name, setName] = useState(profile.full_name || '')
  const [state, setState] = useState({ busy: false, error: '', ok: false })
  useEffect(() => setName(profile.full_name || ''), [profile.full_name])

  const save = async (e) => {
    e.preventDefault()
    const v = name.trim()
    if (!v) return setState({ busy: false, error: 'Enter the name you want shown.', ok: false })
    if (v.length > 60) return setState({ busy: false, error: 'Keep it under 60 characters.', ok: false })
    setState({ busy: true, error: '', ok: false })
    try {
      const { data } = await api.patch('/auth/profile', { full_name: v })
      onSaved(data.full_name)
      setState({ busy: false, error: '', ok: true })
    } catch (err) {
      setState({ busy: false, error: err.response?.data?.detail?.[0]?.msg || err.response?.data?.detail || 'Could not save your name. Try again.', ok: false })
    }
  }

  const unchanged = name.trim() === (profile.full_name || '')
  return (
    <form onSubmit={save} noValidate className="space-y-3">
      <Field label="Display name" htmlFor="profile-name" error={state.error} hint="Shown in the header and on your reports.">
        <input id="profile-name" type="text" autoComplete="name" maxLength={60} value={name} onChange={(e) => { setName(e.target.value); setState((s) => ({ ...s, ok: false })) }} className={`field ${state.error ? 'field-error' : ''}`} />
      </Field>
      <button type="submit" disabled={state.busy || unchanged} className="tab-btn tab-btn-sm">
        {state.busy ? <><Spinner /> Saving…</> : state.ok && unchanged ? <><Check size={15} aria-hidden="true" /> Saved</> : 'Save name'}
      </button>
    </form>
  )
}

function PasswordForm({ email, hasPassword }) {
  const [f, setF] = useState({ current: '', next: '', confirm: '' })
  const [errors, setErrors] = useState({})
  const [state, setState] = useState({ busy: false, error: '', ok: false })
  const set = (k) => (e) => { setF({ ...f, [k]: e.target.value }); setErrors({ ...errors, [k]: '' }); setState({ busy: false, error: '', ok: false }) }

  const submit = async (e) => {
    e.preventDefault()
    const errs = {}
    if (hasPassword && !f.current) errs.current = 'Enter your current password.'
    if (f.next.length < 6) errs.next = 'Use at least 6 characters.'
    else if (f.next.length > 72) errs.next = 'Use 72 characters or fewer.'
    else if (hasPassword && f.next === f.current) errs.next = 'Choose a password different from the current one.'
    if (f.confirm !== f.next) errs.confirm = 'The two passwords differ.'
    setErrors(errs)
    if (Object.keys(errs).length) return

    setState({ busy: true, error: '', ok: false })
    try {
      if (hasPassword) {
        // Re-check the current password before changing it.
        const { error } = await supabase.auth.signInWithPassword({ email, password: f.current })
        if (error) { setErrors({ current: 'That is not your current password.' }); setState({ busy: false, error: '', ok: false }); return }
      }
      const { error } = await supabase.auth.updateUser({ password: f.next })
      if (error) throw error
      setF({ current: '', next: '', confirm: '' })
      setState({ busy: false, error: '', ok: true })
    } catch (err) {
      setState({ busy: false, error: err.message || 'Could not change the password. Try again.', ok: false })
    }
  }

  return (
    <form onSubmit={submit} noValidate className="space-y-3">
      {!hasPassword && <p className="muted text-[0.9rem]">You sign in with Google. Set a password to also sign in with your email.</p>}
      {hasPassword && (
        <Field label="Current password" htmlFor="pw-current" error={errors.current}>
          <input id="pw-current" type="password" autoComplete="current-password" value={f.current} onChange={set('current')} className={`field ${errors.current ? 'field-error' : ''}`} />
        </Field>
      )}
      <Field label="New password" htmlFor="pw-new" error={errors.next} hint="At least 6 characters.">
        <input id="pw-new" type="password" autoComplete="new-password" value={f.next} onChange={set('next')} className={`field ${errors.next ? 'field-error' : ''}`} />
      </Field>
      <Field label="Confirm new password" htmlFor="pw-confirm" error={errors.confirm}>
        <input id="pw-confirm" type="password" autoComplete="new-password" value={f.confirm} onChange={set('confirm')} className={`field ${errors.confirm ? 'field-error' : ''}`} />
      </Field>
      {state.error && <Notice>{state.error}</Notice>}
      {state.ok && <Notice kind="ok">Password changed. Use the new one next time you sign in.</Notice>}
      <button type="submit" disabled={state.busy} className="tab-btn tab-btn-sm">
        {state.busy ? <><Spinner /> Changing…</> : <><KeyRound size={15} aria-hidden="true" /> {hasPassword ? 'Change password' : 'Set password'}</>}
      </button>
    </form>
  )
}

export default function Profile() {
  const { user, profile, refreshProfile, setProfile, displayName } = useAuth()
  const streak = useStreak()
  const [failed, setFailed] = useState(false)

  useEffect(() => { refreshProfile().then((p) => setFailed(!p)) }, [refreshProfile])

  if (!profile) {
    return (
      <Page>
        <div className="sheet min-h-[22rem] flex items-center justify-center">
          {failed
            ? <EmptyStage title="Profile unavailable">The server did not answer. It may still be waking up; <button type="button" className="underline" onClick={() => refreshProfile().then((p) => setFailed(!p))}>try again</button>.</EmptyStage>
            : <p className="muted inline-flex items-center gap-2" role="status"><Spinner /> Loading your profile…</p>}
        </div>
      </Page>
    )
  }

  const { stats } = profile
  const hasPassword = user?.identities ? user.identities.some((i) => i.provider === 'email') : profile.provider === 'email'
  const acceptance = stats.attempts ? Math.round((stats.accepted / stats.attempts) * 100) : 0

  return (
    <Page>
      <header className="flex items-center gap-4 sm:gap-5 mb-8">
        {profile.avatar_url
          ? <img src={profile.avatar_url} alt="" referrerPolicy="no-referrer" className="w-16 h-16 sm:w-20 sm:h-20 rounded-[4px] shadow-lift object-cover" />
          : <span className="w-16 h-16 sm:w-20 sm:h-20 rounded-[4px] bg-ink text-paper shadow-lift font-stencil font-extrabold text-[2.4rem] sm:text-[3rem] flex items-center justify-center uppercase" aria-hidden="true">{displayName.charAt(0)}</span>}
        <div className="min-w-0">
          <h1 className="page-title truncate">{displayName}</h1>
          <p className="muted mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[0.92rem]">
            <span className="truncate">{profile.email}</span>
            <span aria-hidden="true" className="text-kraft-dark">/</span>
            <span>Joined {joined(profile.created_at)}</span>
            <span className="chip chip-medium">{profile.provider === 'google' ? 'Google account' : 'Email account'}</span>
          </p>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_20rem] gap-5 items-start">
        <div className="space-y-5 min-w-0">
          <section className="sheet p-5 sm:p-6" aria-labelledby="record-title">
            <h2 id="record-title" className="section-title mb-5">Practice record</h2>
            <div className="flex flex-col sm:flex-row sm:items-center gap-5 sm:gap-8 mb-6">
              <div className="flex items-center gap-3.5">
                <Flame size={42} state={flameState(streak)} />
                <div>
                  <p className="font-stencil font-extrabold text-[3.4rem] leading-[0.85] tabular">{streak.current}</p>
                  <p className="label mb-0 mt-1">day streak</p>
                </div>
              </div>
              <p className="text-[0.95rem] text-ash max-w-xs">{streakNote(streak)}</p>
            </div>
            <ActivityMap days={streak.days} />
          </section>

          <section className="sheet p-5 sm:p-6" aria-labelledby="solved-title">
            <div className="flex items-baseline justify-between gap-3 mb-4">
              <h2 id="solved-title" className="section-title">Solved problems</h2>
              <span className="font-mono text-[0.9rem] tabular text-ash">{stats.solved} / {stats.problems_total}</span>
            </div>
            <div className="h-2 rounded-full bg-paper shadow-slot overflow-hidden mb-5" role="progressbar" aria-label="Problems solved" aria-valuemin={0} aria-valuemax={stats.problems_total} aria-valuenow={stats.solved}>
              <div className="h-full bg-leaf rounded-full" style={{ width: `${stats.problems_total ? (stats.solved / stats.problems_total) * 100 : 0}%` }} />
            </div>
            {profile.solved.length ? (
              <ul className="divide-y divide-line">
                {profile.solved.map((p) => (
                  <li key={p.id} className="flex items-center justify-between gap-3 py-2.5">
                    <span className="flex items-center gap-2.5 min-w-0">
                      <Check size={16} className="text-leaf shrink-0" aria-hidden="true" />
                      <span className="truncate">{p.title}</span>
                    </span>
                    <span className="flex items-center gap-3 shrink-0">
                      <span className={`chip ${CHIP[p.difficulty?.toLowerCase()] || 'chip-medium'}`}>{p.difficulty}</span>
                      <span className="text-[0.85rem] text-ash w-14 text-right">{solvedOn(p.solved_at)}</span>
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <EmptyStage icon={Trophy} title="Nothing solved yet">
                Your first accepted solution lands here. <Link to="/practice" className="underline text-ink">Open the practice set</Link>.
              </EmptyStage>
            )}
          </section>
        </div>

        <aside className="space-y-4">
          <Panel title="Totals">
            <Readout items={[
              { label: 'Longest streak', value: `${streak.longest} days` },
              { label: 'Submissions', value: stats.attempts },
              { label: 'Accepted', value: `${stats.accepted} (${acceptance}%)` },
              { label: 'Visualizer runs', value: stats.runs },
            ]} />
          </Panel>
          <Panel title="Your name">
            <NameForm profile={profile} onSaved={(full_name) => setProfile((p) => ({ ...p, full_name }))} />
          </Panel>
          <Panel title="Password">
            <PasswordForm email={profile.email} hasPassword={hasPassword} />
          </Panel>
        </aside>
      </div>
    </Page>
  )
}
