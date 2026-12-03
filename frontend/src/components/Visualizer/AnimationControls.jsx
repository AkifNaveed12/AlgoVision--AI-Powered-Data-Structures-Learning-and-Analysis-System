import { Pause, Play, RotateCcw, StepBack, StepForward, Volume2, VolumeX } from 'lucide-react'
import { Spinner } from '../ui'
import Crank from '../Crank'

// Delay between steps in ms, labelled honestly in steps per second.
export const SPEEDS = [
  { ms: 1500, label: '0.7' },
  { ms: 800, label: '1.25' },
  { ms: 400, label: '2.5' },
  { ms: 150, label: '6.7' },
]

export default function AnimationControls({
  isPlaying, onPlayPause, onStepForward, onStepBack, onReset,
  speed, onSpeedChange, currentStep, totalSteps, hasStarted,
  voiceOn = null, voicePreparing = false, onVoiceToggle,
}) {
  const atEnd = currentStep >= totalSteps - 1
  return (
    <div className="kraft-panel kraft-fiber p-3 sm:p-4 flex flex-col sm:flex-row sm:items-center gap-4">
      <div className="flex items-center gap-3">
        <Crank
          step={currentStep}
          total={totalSteps}
          disabled={!hasStarted}
          onStep={(d) => (d > 0 ? onStepForward() : onStepBack())}
          size={76}
        />
        <div className="flex items-center gap-0.5">
          <button type="button" className="icon-btn" onClick={onStepBack} disabled={!hasStarted || currentStep <= 0} aria-label="Previous step"><StepBack size={19} /></button>
          <button
            type="button"
            className="tab-btn tab-btn-primary tab-btn-sm w-[7.5rem]"
            onClick={onPlayPause}
            disabled={!hasStarted || totalSteps < 2}
          >
            {isPlaying ? <><Pause size={16} aria-hidden="true" /> Pause</> : atEnd && hasStarted ? <><RotateCcw size={16} aria-hidden="true" /> Replay</> : <><Play size={16} aria-hidden="true" /> Play</>}
          </button>
          <button type="button" className="icon-btn" onClick={onStepForward} disabled={!hasStarted || atEnd} aria-label="Next step"><StepForward size={19} /></button>
          <button type="button" className="icon-btn" onClick={onReset} disabled={!hasStarted} aria-label="Back to first step"><RotateCcw size={18} /></button>
          {voiceOn !== null && (
            <button
              type="button"
              className={`icon-btn ${voiceOn ? '!bg-sheet shadow-press' : ''}`}
              onClick={onVoiceToggle}
              aria-pressed={voiceOn}
              aria-label={voiceOn ? 'Turn voice explanation off' : 'Turn voice explanation on'}
              title={voicePreparing ? 'Writing the explanation…' : voiceOn ? 'Voice explanation on' : 'Explain each step aloud'}
            >
              {voicePreparing ? <Spinner size={16} /> : voiceOn ? <Volume2 size={19} /> : <VolumeX size={19} />}
            </button>
          )}
        </div>
      </div>

      {/* Step strip: one paper notch per step, the current one in signal */}
      <div className="flex-1 min-w-0">
        <div className="flex items-baseline justify-between mb-1.5">
          <span className="label mb-0">{voicePreparing ? 'Step · preparing voice' : voiceOn && hasStarted ? 'Step · voice on' : 'Step'}</span>
          <span className="font-mono text-[0.9rem] tabular" aria-live="polite">
            {totalSteps ? `${currentStep + 1} / ${totalSteps}` : '0 / 0'}
          </span>
        </div>
        <div className="h-2.5 rounded-full bg-sheet shadow-slot overflow-hidden">
          <div
            className="h-full bg-ink rounded-full transition-[width] duration-300 ease-out"
            style={{ width: `${totalSteps ? ((currentStep + 1) / totalSteps) * 100 : 0}%` }}
          />
        </div>
      </div>

      <div>
        <span className="label">Steps per second</span>
        <div className="seg !bg-kraft-deep/50" role="radiogroup" aria-label="Playback speed in steps per second">
          {SPEEDS.map((s) => (
            <button
              key={s.ms}
              type="button"
              role="radio"
              aria-checked={speed === s.ms}
              className="seg-item !h-8 !px-2.5 font-mono !text-[0.82rem] !normal-case !tracking-normal"
              onClick={() => onSpeedChange(s.ms)}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
