import { useSyncExternalStore } from 'react'

// Site preferences live in this browser only; nothing here needs to follow the account.
const KEY = 'algovision:settings'
export const DEFAULT_SETTINGS = {
  narration: false,     // speak each animation step
  aiVoice: true,        // Groq voice first, browser voice as fallback
  voiceRate: 1,
  playbackSpeed: 800,   // ms between steps
  autoplay: true,       // start playing as soon as a run returns
  reduceMotion: false,
}

const listeners = new Set()
let current = load()

function load() {
  try { return { ...DEFAULT_SETTINGS, ...JSON.parse(localStorage.getItem(KEY) || '{}') } } catch { return { ...DEFAULT_SETTINGS } }
}

function apply(s) { document.documentElement.classList.toggle('reduce-motion', !!s.reduceMotion) }
apply(current)

export function getSettings() { return current }

export function updateSettings(patch) {
  current = { ...current, ...patch }
  try { localStorage.setItem(KEY, JSON.stringify(current)) } catch { /* private mode: keep in memory */ }
  apply(current)
  listeners.forEach((l) => l())
}

export function resetSettings() { updateSettings(DEFAULT_SETTINGS) }

const subscribe = (l) => { listeners.add(l); return () => listeners.delete(l) }

export function useSettings() {
  return [useSyncExternalStore(subscribe, getSettings), updateSettings]
}
