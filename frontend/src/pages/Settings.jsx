import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { LogOut, Volume2 } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { resetSettings, useSettings } from '../lib/settings'
import { speak, stopSpeaking } from '../lib/voice'
import { SPEEDS } from '../components/Visualizer/AnimationControls'
import { Page, PageHeader, Spinner } from '../components/ui'

const RATES = [
  { value: 0.85, label: 'Slow' },
  { value: 1, label: 'Normal' },
  { value: 1.15, label: 'Brisk' },
  { value: 1.3, label: 'Fast' },
]

/** A paper toggle: the knob slides into the slot. */
function Switch({ id, checked, onChange, labelledBy }) {
  return (
    <button
      id={id}
      type="button"
      role="switch"
      aria-checked={checked}
      aria-labelledby={labelledBy}
      onClick={() => onChange(!checked)}
      className={`relative w-12 h-7 shrink-0 rounded-full shadow-slot transition-colors duration-200 ${checked ? 'bg-ink' : 'bg-kraft-deep'}`}
    >
      <span className={`absolute top-1 left-1 w-5 h-5 rounded-full bg-sheet shadow-press transition-transform duration-200 ease-out ${checked ? 'translate-x-5' : ''}`} />
    </button>
  )
}

function Row({ id, title, children, control }) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-8 py-4 first:pt-0 last:pb-0">
      <div className="max-w-md">
        <p id={id} className="font-display font-bold uppercase tracking-[0.03em] text-[1.1rem] leading-tight">{title}</p>
        {children && <p className="muted text-[0.9rem] mt-1">{children}</p>}
      </div>
      <div className="shrink-0">{control}</div>
    </div>
  )
}

function Options({ label, value, options, onChange }) {
  return (
    <div className="seg" role="radiogroup" aria-label={label}>
      {options.map((o) => (
        <button key={o.value} type="button" role="radio" aria-checked={value === o.value} className="seg-item" onClick={() => onChange(o.value)}>{o.label}</button>
      ))}
    </div>
  )
}

function Section({ title, children }) {
  return (
    <section className="sheet p-5 sm:p-6" aria-label={title}>
      <h2 className="section-title mb-4">{title}</h2>
      <div className="divide-y divide-line">{children}</div>
    </section>
  )
}

export default function Settings() {
  const [s, set] = useSettings()
  const { logout } = useAuth()
  const navigate = useNavigate()
  const [testing, setTesting] = useState(false)

  const testVoice = async () => {
    if (testing) { stopSpeaking(); setTesting(false); return }
    setTesting(true)
    await speak('Step one. We compare the target with the middle value. Step two. Thirty one is found at index five.')
    setTesting(false)
  }

  return (
    <Page>
      <PageHeader title="Settings" description="How the workbench plays, speaks and moves. Saved in this browser.">
        <Link to="/profile" className="tab-btn tab-btn-sm">Profile and password</Link>
      </PageHeader>

      <div className="max-w-3xl space-y-5">
        <Section title="Playback">
          <Row id="set-speed" title="Starting speed" control={
            <Options label="Steps per second" value={s.playbackSpeed} onChange={(v) => set({ playbackSpeed: v })} options={SPEEDS.map((x) => ({ value: x.ms, label: `${x.label}/s` }))} />
          }>Steps per second when a visualizer opens. You can still change it on the playback bar.</Row>
          <Row id="set-autoplay" title="Play as soon as a run returns" control={<Switch checked={s.autoplay} onChange={(v) => set({ autoplay: v })} labelledBy="set-autoplay" />}>
            Turn off to start every run paused on step one and crank through it yourself.
          </Row>
        </Section>

        <Section title="Voice">
          <Row id="set-narration" title="Explain each step aloud" control={<Switch checked={s.narration} onChange={(v) => set({ narration: v })} labelledBy="set-narration" />}>
            The tutor writes one short line per step, then reads it as the animation plays. Playback waits for each line.
          </Row>
          <Row id="set-aivoice" title="Use the AI voice" control={<Switch checked={s.aiVoice} onChange={(v) => set({ aiVoice: v })} labelledBy="set-aivoice" />}>
            A natural voice from the server. Off, or while it is unavailable, your browser&rsquo;s built-in voice reads instead.
          </Row>
          <Row id="set-rate" title="Speaking pace" control={<Options label="Speaking pace" value={s.voiceRate} onChange={(v) => set({ voiceRate: v })} options={RATES} />} />
          <Row id="set-test" title="Hear a sample" control={
            <button type="button" onClick={testVoice} className="tab-btn tab-btn-sm" aria-pressed={testing}>
              {testing ? <><Spinner /> Stop</> : <><Volume2 size={15} aria-hidden="true" /> Play sample</>}
            </button>
          }>Checks the voice and pace you picked.</Row>
        </Section>

        <Section title="Display">
          <Row id="set-motion" title="Reduce motion" control={<Switch checked={s.reduceMotion} onChange={(v) => set({ reduceMotion: v })} labelledBy="set-motion" />}>
            Stops the flame flicker and other decorative movement, and steps change without sliding. Your system setting is respected either way.
          </Row>
        </Section>

        <Section title="This browser">
          <Row id="set-reset" title="Restore defaults" control={<button type="button" onClick={resetSettings} className="tab-btn tab-btn-sm">Restore</button>}>
            Puts every setting on this page back to how it started.
          </Row>
          <Row id="set-signout" title="Sign out" control={
            <button type="button" onClick={async () => { await logout(); navigate('/') }} className="tab-btn tab-btn-sm"><LogOut size={15} aria-hidden="true" /> Sign out</button>
          }>Ends your session on this device.</Row>
        </Section>
      </div>
    </Page>
  )
}
