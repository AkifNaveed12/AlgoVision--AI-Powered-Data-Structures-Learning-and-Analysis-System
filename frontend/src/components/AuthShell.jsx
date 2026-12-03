import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Eye, EyeOff } from 'lucide-react'
import { Logo, Spinner } from './ui'
import { useAuth } from '../context/AuthContext'

const FRAMES = [
  { n: 1, title: 'Load', text: 'Drop in an array, a tree or a graph.' },
  { n: 2, title: 'Turn', text: 'Each turn of the crank is one step.' },
  { n: 3, title: 'Ask', text: 'Stuck on a step? The tutor knows which one.' },
]

export default function AuthShell({ title, subtitle, children, footer }) {
  return (
    <div className="min-h-[calc(100vh-4.25rem)] grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
      <aside className="hidden lg:flex kraft-fiber flex-col justify-center gap-12 p-12 xl:p-16" aria-label="How AlgoVision works">
        <p className="font-stencil font-extrabold uppercase text-[4.2rem] leading-[0.88] max-w-md">
          One crank.<br />Every<br />algorithm.
        </p>
        <ol className="grid gap-3 max-w-md">
          {FRAMES.map((f) => (
            <li key={f.n} className="sheet flex items-start gap-4 p-4" style={{ '--notch-bg': 'var(--kraft)' }}>
              <span className="font-stencil font-extrabold text-[2.2rem] leading-none text-signal w-7 tabular">{f.n}</span>
              <span>
                <span className="block font-display font-extrabold uppercase text-[1.15rem] leading-none mb-1">{f.title}</span>
                <span className="text-[0.92rem] text-ash">{f.text}</span>
              </span>
            </li>
          ))}
        </ol>
      </aside>

      <section className="flex items-center justify-center px-5 py-12 sm:py-16">
        <div className="w-full max-w-[25rem]">
          <div className="lg:hidden mb-8"><Logo /></div>
          <h1 className="font-display font-extrabold uppercase text-[2.6rem] leading-[0.92]">{title}</h1>
          {subtitle && <p className="muted mt-2 mb-7">{subtitle}</p>}
          {children}
          {footer && <div className="mt-7 pt-5 border-t border-line text-[0.92rem] text-ash">{footer}</div>}
          <p className="mt-4 text-[0.85rem]"><Link to="/" className="text-ash hover:text-ink underline">Back to the home page</Link></p>
        </div>
      </section>
    </div>
  )
}

/** Password input with a show/hide toggle. Forwards react-hook-form register props. */
export function PasswordInput({ id, invalid, describedBy, autoComplete, placeholder, registration }) {
  const [show, setShow] = useState(false)
  return (
    <div className="relative">
      <input
        id={id}
        type={show ? 'text' : 'password'}
        autoComplete={autoComplete}
        placeholder={placeholder}
        aria-invalid={invalid}
        aria-describedby={describedBy}
        className={`field pr-11 ${invalid ? 'field-error' : ''}`}
        {...registration}
      />
      <button
        type="button"
        onClick={() => setShow((v) => !v)}
        className="absolute right-1.5 top-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center rounded-[3px] text-ash hover:text-ink"
        aria-label={show ? 'Hide password' : 'Show password'}
      >
        {show ? <EyeOff size={17} /> : <Eye size={17} />}
      </button>
    </div>
  )
}

/** Google's own mark, drawn to its published proportions. */
function GoogleMark() {
  return (
    <svg viewBox="0 0 48 48" width="19" height="19" aria-hidden="true">
      <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 13 4 4 13 4 24s9 20 20 20 20-9 20-20c0-1.3-.1-2.4-.4-3.5z" />
      <path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
      <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z" />
      <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
    </svg>
  )
}

/** "Continue with Google" plus the rule that separates it from the email form. */
export function GoogleSignIn({ onError }) {
  const [busy, setBusy] = useState(false)
  const { loginWithGoogle } = useAuth()
  const go = async () => {
    setBusy(true)
    try { await loginWithGoogle() } catch (err) { onError?.(err.message); setBusy(false) }
  }
  return (
    <>
      <button type="button" onClick={go} disabled={busy} className="tab-btn tab-btn-lg w-full" style={{ '--notch-bg': 'var(--paper)' }}>
        {busy ? <Spinner /> : <GoogleMark />} Continue with Google
      </button>
      <div className="flex items-center gap-3 my-6" role="separator" aria-label="or use your email">
        <span className="h-px flex-1 bg-line" />
        <span className="label mb-0">or with email</span>
        <span className="h-px flex-1 bg-line" />
      </div>
    </>
  )
}
