import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { LogOut, Menu, Settings, X } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { Logo } from './ui'
import { Flame, flameState, useStreak } from './Streak'

export const APP_LINKS = [
  { path: '/visualizer', label: 'Arrays & Lists' },
  { path: '/trees-graphs', label: 'Trees & Graphs' },
  { path: '/sorting', label: 'Sorting' },
  { path: '/compiler', label: 'Compiler' },
  { path: '/ai-tutor', label: 'AI Tutor' },
  { path: '/practice', label: 'Practice' },
  { path: '/performance', label: 'Analytics' },
  { path: '/reports', label: 'Reports' },
]

const PUBLIC_LINKS = [
  { href: '/#how-it-moves', label: 'How it moves' },
  { href: '/#structures', label: 'Structures' },
  { href: '/#workbench', label: 'Workbench' },
]

const tabClass = ({ isActive }) =>
  `relative h-10 px-3.5 flex items-center rounded-t-[4px] font-display font-bold uppercase tracking-[0.05em] text-[0.98rem] whitespace-nowrap transition-colors duration-150 ${
    isActive ? 'bg-paper text-ink' : 'text-ash hover:text-ink hover:bg-paper/50'
  }`

export default function Navbar() {
  const { user, logout, displayName } = useAuth()
  const streak = useStreak()
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const [open, setOpen] = useState(false)
  useEffect(() => setOpen(false), [pathname])

  const handleLogout = async () => { await logout(); navigate('/') }

  if (!user) {
    return (
      <header className="sticky top-0 z-40 bg-paper/90 backdrop-blur-md border-b border-line">
        <nav className="max-w-7xl mx-auto px-5 sm:px-8 h-[4.25rem] flex items-center justify-between gap-6" aria-label="Main">
          <Logo />
          <ul className="hidden md:flex items-end self-end gap-1">
            {PUBLIC_LINKS.map((l) => (
              <li key={l.href}>
                <a href={l.href} className="block h-11 leading-[2.75rem] px-4 rounded-t-[5px] bg-kraft hover:bg-kraft-deep font-display font-bold uppercase tracking-[0.05em] text-[1rem] text-ink transition-colors duration-150 shadow-[inset_0_-1px_0_rgba(37,36,34,.12)]">{l.label}</a>
              </li>
            ))}
          </ul>
          <div className="flex items-center gap-2">
            <Link to="/login" className="hidden sm:inline-flex px-3 py-2 font-display font-bold uppercase tracking-[0.05em] text-[1rem] hover:underline">Log in</Link>
            <Link to="/signup" className="tab-btn tab-btn-primary tab-btn-sm">Start learning</Link>
            <button type="button" className="icon-btn md:hidden" onClick={() => setOpen(!open)} aria-expanded={open} aria-controls="public-menu" aria-label={open ? 'Close menu' : 'Open menu'}>
              {open ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </nav>
        {open && (
          <div id="public-menu" className="md:hidden border-t border-line px-5 py-3 flex flex-col">
            {PUBLIC_LINKS.map((l) => <a key={l.href} href={l.href} onClick={() => setOpen(false)} className="py-2.5 font-display font-bold uppercase tracking-[0.05em]">{l.label}</a>)}
            <Link to="/login" className="py-2.5 font-display font-bold uppercase tracking-[0.05em]">Log in</Link>
          </div>
        )}
      </header>
    )
  }

  return (
    <header className="sticky top-0 z-40 kraft-fiber shadow-[0_1px_0_rgba(37,36,34,.12)]">
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6">
        <div className="h-14 flex items-center justify-between gap-4">
          <Logo to="/visualizer" />
          <div className="flex items-center gap-2 min-w-0">
            <Link to="/profile" className="group flex items-center gap-2.5 min-w-0 rounded-[3px] px-1.5 py-1 hover:bg-paper/50 transition-colors duration-150" aria-label={`Your profile: ${displayName}, ${streak.current} day streak`}>
              <span className="w-8 h-8 shrink-0 rounded-[3px] bg-ink text-paper font-display font-extrabold text-[1.05rem] flex items-center justify-center uppercase" aria-hidden="true">{displayName.charAt(0)}</span>
              <span className="min-w-0 hidden sm:block leading-none">
                <span className="block font-display font-bold uppercase tracking-[0.03em] text-[1rem] truncate max-w-[190px]">{displayName}</span>
                <span className="flex items-center gap-1 mt-0.5 text-[0.78rem] text-ash">
                  <Flame size={11} state={flameState(streak)} />
                  <span className="tabular">{streak.ready ? `${streak.current} day streak` : 'Streak loading'}</span>
                </span>
              </span>
            </Link>
            <Link to="/settings" className="icon-btn hidden sm:inline-flex" aria-label="Settings" title="Settings"><Settings size={18} /></Link>
            <button type="button" onClick={handleLogout} className="tab-btn tab-btn-sm hidden sm:inline-flex" style={{ '--notch-bg': 'var(--kraft)' }}>
              <LogOut size={15} aria-hidden="true" /> Sign out
            </button>
            <button type="button" className="icon-btn md:hidden" onClick={() => setOpen(!open)} aria-expanded={open} aria-controls="app-menu" aria-label={open ? 'Close menu' : 'Open menu'}>
              {open ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
        <nav className="hidden md:flex items-end gap-0.5 overflow-x-auto -mb-px" aria-label="Workspace">
          {APP_LINKS.map((l) => <NavLink key={l.path} to={l.path} className={tabClass}>{l.label}</NavLink>)}
        </nav>
      </div>
      {open && (
        <nav id="app-menu" className="md:hidden bg-paper border-t border-line px-4 py-2 grid grid-cols-2 gap-1" aria-label="Workspace">
          {APP_LINKS.map((l) => (
            <NavLink key={l.path} to={l.path} className={({ isActive }) => `px-3 py-2.5 rounded-[3px] font-display font-bold uppercase tracking-[0.05em] ${isActive ? 'bg-kraft' : ''}`}>{l.label}</NavLink>
          ))}
          <NavLink to="/profile" className={({ isActive }) => `px-3 py-2.5 rounded-[3px] font-display font-bold uppercase tracking-[0.05em] ${isActive ? 'bg-kraft' : ''}`}>Profile</NavLink>
          <NavLink to="/settings" className={({ isActive }) => `px-3 py-2.5 rounded-[3px] font-display font-bold uppercase tracking-[0.05em] ${isActive ? 'bg-kraft' : ''}`}>Settings</NavLink>
          <button type="button" onClick={handleLogout} className="col-span-2 mt-1 px-3 py-2.5 text-left font-display font-bold uppercase tracking-[0.05em] text-rust">Sign out</button>
        </nav>
      )}
    </header>
  )
}
