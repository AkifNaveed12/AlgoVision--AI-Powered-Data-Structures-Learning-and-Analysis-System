import { useEffect, useRef, useState } from 'react'
import { ArrowUp, MessageCircleQuestion, Mic, Square } from 'lucide-react'
import api from '../lib/api'
import Markdown from './Markdown'
import { LogoMark, Spinner } from './ui'

const GREETING = 'Ask me about any data structure, algorithm or piece of code you are working on. I explain step by step, with complexity and a small example.'

export default function AIChat({ initialContext = null, suggestions = [] }) {
  const [messages, setMessages] = useState([{ role: 'assistant', content: GREETING }])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [followUps, setFollowUps] = useState([])
  const scroller = useRef(null)
  const inputRef = useRef(null)
  const [mic, setMic] = useState('idle') // idle | recording | transcribing
  const [micError, setMicError] = useState('')
  const recorder = useRef(null)
  const micSupported = typeof window !== 'undefined' && !!navigator.mediaDevices?.getUserMedia && typeof MediaRecorder !== 'undefined'

  useEffect(() => () => recorder.current?.state === 'recording' && recorder.current.stop(), [])

  // Voice input: record in the browser, transcribe with Whisper on the server, then send.
  const toggleMic = async () => {
    setMicError('')
    if (mic === 'recording') { recorder.current?.stop(); return }
    if (mic !== 'idle') return
    let stream
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true })
    } catch {
      setMicError('Microphone access was blocked. Allow it in the address bar, or type your question.')
      return
    }
    const chunks = []
    const rec = new MediaRecorder(stream)
    recorder.current = rec
    const cutoff = setTimeout(() => rec.state === 'recording' && rec.stop(), 60000)
    rec.ondataavailable = (e) => e.data.size && chunks.push(e.data)
    rec.onstop = async () => {
      clearTimeout(cutoff)
      stream.getTracks().forEach((t) => t.stop())
      const blob = new Blob(chunks, { type: rec.mimeType || 'audio/webm' })
      if (blob.size < 1200) { setMic('idle'); setMicError('That was too short. Tap the mic, ask, then tap again.'); return }
      setMic('transcribing')
      try {
        const form = new FormData()
        form.append('audio', blob, `question.${(rec.mimeType || 'audio/webm').includes('mp4') ? 'mp4' : 'webm'}`)
        const { data } = await api.post('/ai/transcribe', form)
        setMic('idle')
        handleSend(data.text)
      } catch (err) {
        setMic('idle')
        setMicError(err.response?.data?.detail || 'Could not hear that. Try again or type your question.')
      }
    }
    rec.start()
    setMic('recording')
  }

  useEffect(() => {
    const el = scroller.current
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
  }, [messages, loading, followUps])

  const handleSend = async (text) => {
    if (!text.trim() || loading) return
    const next = [...messages, { role: 'user', content: text.trim() }]
    setMessages(next)
    setInput('')
    setFollowUps([])
    setLoading(true)
    try {
      const res = await api.post('/ai/query', { question: text.trim(), context: initialContext })
      setMessages([...next, { role: 'assistant', content: res.data.answer }])
      setFollowUps(res.data.follow_up_questions || [])
    } catch (err) {
      setMessages([...next, {
        role: 'assistant',
        content: err.response?.data?.detail || 'The tutor could not be reached. If the site was idle, the server may still be waking up; send your question again in a few seconds.',
        isError: true,
      }])
    } finally {
      setLoading(false)
      inputRef.current?.focus()
    }
  }

  const fresh = messages.length === 1

  return (
    <div className="sheet flex flex-col h-[min(42rem,calc(100vh-15rem))] min-h-[28rem] overflow-hidden">
      <div ref={scroller} className="flex-1 overflow-y-auto px-4 sm:px-6 py-5 space-y-5" aria-live="polite">
        {messages.map((msg, i) => (
          msg.role === 'user' ? (
            <div key={i} className="flex justify-end">
              <div className="max-w-[85%] bg-ink text-paper rounded-[4px] px-4 py-2.5 text-[0.95rem] leading-relaxed whitespace-pre-wrap">{msg.content}</div>
            </div>
          ) : (
            <div key={i} className="flex gap-3 items-start">
              <LogoMark size={28} />
              <div className={`min-w-0 max-w-[92%] ${msg.isError ? 'notice notice-error' : ''}`}>
                <Markdown content={msg.content} />
              </div>
            </div>
          )
        ))}

        {fresh && suggestions.length > 0 && (
          <div className="pl-10">
            <p className="label">Try one of these</p>
            <div className="flex flex-col gap-2 items-start">
              {suggestions.map((s) => (
                <button key={s} type="button" onClick={() => handleSend(s)} className="text-left text-[0.92rem] bg-paper hover:bg-kraft border border-line rounded-[3px] px-3 py-2 transition-colors duration-150 inline-flex items-start gap-2">
                  <MessageCircleQuestion size={16} className="mt-0.5 shrink-0 text-ash" aria-hidden="true" /> {s}
                </button>
              ))}
            </div>
          </div>
        )}

        {loading && (
          <div className="flex gap-3 items-center" role="status">
            <LogoMark size={28} />
            <span className="flex gap-1" aria-label="The tutor is thinking">
              {[0, 1, 2].map((d) => <span key={d} className="w-2 h-2 rounded-full bg-kraft-dark animate-pulse" style={{ animationDelay: `${d * 180}ms` }} />)}
            </span>
          </div>
        )}

        {followUps.length > 0 && !loading && (
          <div className="pl-10 flex flex-wrap gap-2">
            {followUps.map((q) => (
              <button key={q} type="button" onClick={() => handleSend(q)} className="text-left text-[0.86rem] bg-kraft hover:bg-kraft-deep rounded-[3px] px-3 py-1.5 transition-colors duration-150">{q}</button>
            ))}
          </div>
        )}
      </div>

      <form onSubmit={(e) => { e.preventDefault(); handleSend(input) }} className="border-t border-line bg-paper p-3 sm:p-4">
        <div className="flex items-end gap-2 bg-sheet border border-line rounded-[4px] p-1.5 focus-within:border-ink transition-colors">
          <label htmlFor="tutor-input" className="sr-only">Your question</label>
          <textarea
            id="tutor-input"
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(input) } }}
            placeholder="Why is quicksort O(n²) in the worst case?"
            rows={1}
            className="flex-1 bg-transparent px-2.5 py-2 text-[0.95rem] max-h-32 min-h-[2.5rem] resize-none focus:outline-none"
          />
          {micSupported && (
            <button
              type="button"
              onClick={toggleMic}
              disabled={loading || mic === 'transcribing'}
              className={`w-10 h-10 shrink-0 rounded-[3px] flex items-center justify-center transition-colors duration-150 disabled:opacity-40 ${mic === 'recording' ? 'bg-rust text-paper rec-dot' : 'text-ink hover:bg-kraft'}`}
              aria-label={mic === 'recording' ? 'Stop recording and send' : 'Ask with your voice'}
              aria-pressed={mic === 'recording'}
            >
              {mic === 'transcribing' ? <Spinner /> : mic === 'recording' ? <Square size={15} fill="currentColor" /> : <Mic size={19} />}
            </button>
          )}
          <button type="submit" disabled={!input.trim() || loading} className="w-10 h-10 shrink-0 rounded-[3px] bg-signal text-ink flex items-center justify-center hover:bg-[#f06a36] transition-colors disabled:opacity-40" aria-label="Send question">
            <ArrowUp size={19} />
          </button>
        </div>
        {micError
          ? <p className="text-[0.78rem] text-rust mt-1.5 px-1" role="alert">{micError}</p>
          : <p className="text-[0.75rem] text-ash mt-1.5 px-1" aria-live="polite">{mic === 'recording' ? 'Listening… tap the square to send' : mic === 'transcribing' ? 'Writing down what you said…' : `Enter sends · Shift+Enter adds a line${micSupported ? ' · Mic asks by voice' : ''}`}</p>}
      </form>
    </div>
  )
}
