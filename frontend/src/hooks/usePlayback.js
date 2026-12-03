import { useCallback, useEffect, useRef, useState } from 'react'
import api from '../lib/api'
import { getSettings, useSettings } from '../lib/settings'
import { prefetchSpeech, speak, stopSpeaking } from '../lib/voice'

const MAX_NARRATED = 80 // the narrate endpoint's limit; later steps read their raw message
const VOICE_GAP = 350   // pause after a spoken line before the next step

const topicOf = (states) => {
  const s = states[0] || {}
  return String(s.operation || s.algorithm || s.type || 'data structure operation').replace(/_/g, ' ').slice(0, 120)
}

/** Step playback shared by every visualizer: a list of states, a cursor, a timer, and optional voice. */
export default function usePlayback(initialSpeed, { narrate = true } = {}) {
  const [settings, setSettings] = useSettings()
  const [states, setStatesRaw] = useState([])
  const [step, setStep] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [speed, setSpeed] = useState(initialSpeed ?? getSettings().playbackSpeed)
  const [lines, setLines] = useState(null)
  const [speaking, setSpeaking] = useState(false)
  const timer = useRef(null)
  const voice = narrate && settings.narration && states.length > 0

  // Ask the tutor model for one short spoken line per step.
  useEffect(() => {
    setLines(null)
    if (!voice) return undefined
    let live = true
    const steps = states.map((s) => String(s.message || '').trim() || 'Next step.')
    api.post('/ai/narrate', { topic: topicOf(states), steps: steps.slice(0, MAX_NARRATED) })
      .then((r) => live && setLines([...r.data.lines, ...steps.slice(MAX_NARRATED)]))
      .catch(() => live && setLines(steps))
    return () => { live = false }
  }, [states, voice])

  const lineFor = useCallback((i) => (lines ? `Step ${i + 1}. ${lines[i] ?? ''}` : ''), [lines])

  // Speak the current step; moving the cursor cuts the old line off.
  useEffect(() => {
    if (!voice || !lines) return undefined
    let live = true
    setSpeaking(true)
    speak(lineFor(step)).finally(() => live && setSpeaking(false))
    prefetchSpeech(lineFor(step + 1))
    return () => { live = false; stopSpeaking() }
  }, [voice, lines, step, lineFor])

  // Advance: on a timer, or after the line is spoken when voice is on.
  useEffect(() => {
    if (!playing) return undefined
    if (step >= states.length - 1) { setPlaying(false); return undefined }
    if (voice && (!lines || speaking)) return undefined
    timer.current = setTimeout(() => setStep((s) => s + 1), voice ? VOICE_GAP : speed)
    return () => clearTimeout(timer.current)
  }, [playing, step, states.length, speed, voice, lines, speaking])

  const load = useCallback((next, autoplay = getSettings().autoplay) => {
    setStatesRaw(next || [])
    setStep(0)
    setPlaying(autoplay && (next?.length || 0) > 1)
  }, [])

  const clear = useCallback(() => { setStatesRaw([]); setStep(0); setPlaying(false) }, [])

  const controls = {
    isPlaying: playing,
    onPlayPause: () => {
      if (!playing && step >= states.length - 1) setStep(0)
      setPlaying((p) => !p)
    },
    onStepForward: () => { setPlaying(false); setStep((s) => Math.min(states.length - 1, s + 1)) },
    onStepBack: () => { setPlaying(false); setStep((s) => Math.max(0, s - 1)) },
    onReset: () => { setPlaying(false); setStep(0) },
    speed,
    onSpeedChange: setSpeed,
    currentStep: step,
    totalSteps: states.length,
    hasStarted: states.length > 0,
    voiceOn: narrate ? settings.narration : null,
    voicePreparing: voice && !lines,
    onVoiceToggle: () => { if (settings.narration) stopSpeaking(); setSettings({ narration: !settings.narration }) },
  }

  return { states, step, current: states[step], load, clear, controls }
}
