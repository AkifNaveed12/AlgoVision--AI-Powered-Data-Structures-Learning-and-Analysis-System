import { Link } from 'react-router-dom'
import { AlertCircle, CheckCircle2, Info } from 'lucide-react'

export function LogoMark({ size = 34 }) {
  return (
    <svg viewBox="0 0 32 32" width={size} height={size} aria-hidden="true" className="shrink-0">
      <rect width="32" height="32" rx="4" fill="#eb5e28" />
      <g stroke="#252422" strokeWidth="1.6"><path d="M16 9 10 17M16 9l6 8M10 17l-3 6M10 17l3 6" /></g>
      <g fill="#f8f9fa" stroke="#252422" strokeWidth="1.4">
        <circle cx="16" cy="8.5" r="3" /><circle cx="10" cy="17" r="2.6" /><circle cx="22" cy="17" r="2.6" />
        <circle cx="7" cy="23.5" r="2.2" /><circle cx="13" cy="23.5" r="2.2" />
      </g>
    </svg>
  )
}

export function Logo({ to = '/', compact = false }) {
  return (
    <Link to={to} className="flex items-center gap-2.5 shrink-0 rounded-[3px]" aria-label="AlgoVision home">
      <LogoMark />
      {!compact && <span className="font-display font-extrabold uppercase text-[1.45rem] tracking-[0.02em] leading-none">AlgoVision</span>}
    </Link>
  )
}

/** Page header for workspace screens: title, one line of purpose, optional controls on the right. */
export function PageHeader({ title, description, children }) {
  return (
    <header className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between mb-7">
      <div className="max-w-2xl">
        <h1 className="page-title">{title}</h1>
        {description && <p className="muted mt-2 text-[1rem]">{description}</p>}
      </div>
      {children && <div className="flex flex-wrap items-center gap-3">{children}</div>}
    </header>
  )
}

/** A strip of paper tabs. options: [{value, label}] */
export function Segmented({ value, onChange, options, label, full = false }) {
  return (
    <div className={`seg ${full ? 'seg-full' : ''}`} role="tablist" aria-label={label}>
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          role="tab"
          aria-selected={value === o.value}
          className="seg-item"
          onClick={() => onChange(o.value)}
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}

export function Field({ label, htmlFor, hint, error, children }) {
  return (
    <div>
      {label && <label htmlFor={htmlFor} className="label">{label}</label>}
      {children}
      {error ? (
        <p className="text-rust text-[0.82rem] mt-1.5 flex items-center gap-1" role="alert"><AlertCircle size={13} aria-hidden="true" />{error}</p>
      ) : hint ? (
        <p className="muted text-[0.82rem] mt-1.5">{hint}</p>
      ) : null}
    </div>
  )
}

export function Notice({ kind = 'error', children }) {
  const Icon = kind === 'ok' ? CheckCircle2 : kind === 'info' ? Info : AlertCircle
  return (
    <div className={`notice notice-${kind}`} role={kind === 'error' ? 'alert' : 'status'}>
      <Icon size={16} className="mt-0.5 shrink-0" aria-hidden="true" />
      <div>{children}</div>
    </div>
  )
}

export function Spinner({ size = 16 }) {
  return (
    <span
      className="inline-block rounded-full border-2 border-current border-t-transparent animate-spin"
      style={{ width: size, height: size }}
      aria-hidden="true"
    />
  )
}

/** Measurement list: label left, mono value right. */
export function Readout({ items }) {
  return (
    <dl className="divide-y divide-kraft-deep/60">
      {items.map(({ label, value }) => (
        <div key={label} className="flex items-baseline justify-between py-2 first:pt-0 last:pb-0">
          <dt className="label mb-0">{label}</dt>
          <dd className="font-mono text-[0.9rem] tabular">{value}</dd>
        </div>
      ))}
    </dl>
  )
}

/** Visualizer legend: a swatch drawn exactly as the state looks, plus its name. */
export function Legend({ items }) {
  return (
    <ul className="flex flex-wrap items-center gap-x-4 gap-y-2" aria-label="Legend">
      {items.map(({ label, swatch }) => (
        <li key={label} className="flex items-center gap-1.5 text-[0.85rem] text-ash">
          <span className="inline-block w-3.5 h-3.5 rounded-[2px]" style={swatch} aria-hidden="true" />
          {label}
        </li>
      ))}
    </ul>
  )
}

/** Workspace frame: control panel on the left, stage on the right. */
export function Workbench({ controls, children }) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-[18.5rem_minmax(0,1fr)] gap-5 items-start">
      <aside className="space-y-4 lg:sticky lg:top-[7.5rem]">{controls}</aside>
      <div className="space-y-4 min-w-0">{children}</div>
    </div>
  )
}

export function Panel({ title, children, className = '' }) {
  return (
    <section className={`sheet p-4 ${className}`}>
      {title && <h2 className="section-title mb-3.5">{title}</h2>}
      {children}
    </section>
  )
}

/** The paper stage visualizers sit on. */
export function Stage({ children, minH = 380 }) {
  return (
    <div className="sheet relative flex items-center justify-center overflow-hidden" style={{ minHeight: minH }}>
      {children}
    </div>
  )
}

export function Page({ children, wide = false }) {
  return <div className={`${wide ? 'max-w-[1400px]' : 'max-w-6xl'} mx-auto px-4 sm:px-6 py-8 sm:py-10`}>{children}</div>
}

export function EmptyStage({ icon: Icon, title, children }) {
  return (
    <div className="flex flex-col items-center justify-center text-center px-6 py-12 max-w-sm mx-auto">
      {Icon && <Icon size={34} strokeWidth={1.5} className="text-kraft-dark mb-3" aria-hidden="true" />}
      <p className="section-title mb-1.5">{title}</p>
      <p className="muted text-[0.92rem]">{children}</p>
    </div>
  )
}
