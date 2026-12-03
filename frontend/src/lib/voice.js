import api from './api'
import { getSettings } from './settings'

// One voice at a time. The AI voice (Groq) is tried first; if the server says it is
// unavailable, the browser's own speech engine takes over for the rest of the visit.
const cache = new Map()
let aiDown = false
let audio = null
let token = 0

async function aiClip(text) {
  if (!cache.has(text)) {
    const p = api.post('/ai/speak', { text }, { responseType: 'blob', timeout: 20000 })
      .then((r) => URL.createObjectURL(r.data))
    cache.set(text, p)
    p.catch(() => cache.delete(text))
  }
  return cache.get(text)
}

const useAi = () => getSettings().aiVoice && !aiDown

/** Fetch the clip for a line before it is needed. */
export function prefetchSpeech(text) {
  if (text && useAi()) aiClip(text).catch(() => {})
}

export function stopSpeaking() {
  token += 1
  if (audio) { audio.pause(); audio = null }
  if (typeof window !== 'undefined' && window.speechSynthesis) window.speechSynthesis.cancel()
}

function browserSpeak(text, rate, mine) {
  return new Promise((resolve) => {
    const synth = window.speechSynthesis
    if (!synth || mine !== token) return resolve()
    const u = new SpeechSynthesisUtterance(text)
    u.rate = rate
    u.lang = 'en-US'
    // Some engines never fire onend (no voices installed, long lines in Chrome); never let playback hang on them.
    const guard = setTimeout(resolve, 1500 + (text.split(/\s+/).length * 400) / rate)
    u.onend = () => { clearTimeout(guard); resolve() }
    u.onerror = u.onend
    synth.speak(u)
  })
}

/** Speak a line; resolves when it finishes, fails or is interrupted. */
export async function speak(text) {
  stopSpeaking()
  const mine = token
  const { voiceRate } = getSettings()
  if (!text) return
  if (useAi()) {
    try {
      const url = await aiClip(text)
      if (mine !== token) return
      await new Promise((resolve) => {
        audio = new Audio(url)
        audio.playbackRate = voiceRate
        audio.onended = resolve
        audio.onerror = resolve
        audio.onpause = resolve
        audio.play().catch(resolve)
      })
      return
    } catch (err) {
      if (err.response?.status === 503) aiDown = true
    }
  }
  await browserSpeak(text, voiceRate, mine)
}

export const voiceSupported = () => typeof window !== 'undefined' && ('speechSynthesis' in window || getSettings().aiVoice)
