import { useCallback, useEffect, useRef, useState } from 'react'

/** Step playback shared by every visualizer: a list of states, a cursor, a timer. */
export default function usePlayback(initialSpeed = 800) {
  const [states, setStatesRaw] = useState([])
  const [step, setStep] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [speed, setSpeed] = useState(initialSpeed)
  const timer = useRef(null)

  useEffect(() => {
    if (!playing) return undefined
    if (step >= states.length - 1) { setPlaying(false); return undefined }
    timer.current = setTimeout(() => setStep((s) => s + 1), speed)
    return () => clearTimeout(timer.current)
  }, [playing, step, states.length, speed])

  const load = useCallback((next, autoplay = true) => {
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
  }

  return { states, step, current: states[step], load, clear, controls }
}
