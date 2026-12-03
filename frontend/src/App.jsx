import { Suspense, lazy, useEffect } from 'react'
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import { warmUpBackend } from './lib/api'
import Navbar from './components/Navbar'
import { LogoMark } from './components/ui'

import Home from './pages/Home'
import Login from './pages/Login'
import Signup from './pages/Signup'
// Workspace pages load on demand so the landing page stays light.
const Visualizer = lazy(() => import('./pages/Visualizer'))
const Compiler = lazy(() => import('./pages/Compiler'))
const AITutor = lazy(() => import('./pages/AITutor'))
const Practice = lazy(() => import('./pages/Practice'))
const Performance = lazy(() => import('./pages/Performance'))
const Reports = lazy(() => import('./pages/Reports'))
const TreesGraphs = lazy(() => import('./pages/TreesGraphs'))
const SortingSearch = lazy(() => import('./pages/SortingSearch'))
const Profile = lazy(() => import('./pages/Profile'))
const Settings = lazy(() => import('./pages/Settings'))

function Loading() {
  return (
    <div className="flex flex-col items-center justify-center gap-3 h-[70vh]" role="status">
      <LogoMark size={40} />
      <p className="muted text-[0.9rem]">Loading your workspace…</p>
    </div>
  )
}

function ProtectedRoute({ children }) {
  const { user, loading } = useAuth()
  const location = useLocation()
  if (loading) return <Loading />
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />
  return children
}

// Signed-in visitors skip the landing and auth pages.
function PublicOnly({ children }) {
  const { user, loading } = useAuth()
  if (loading) return <Loading />
  if (user) return <Navigate to="/visualizer" replace />
  return children
}

function ScrollToTop() {
  const { pathname, hash } = useLocation()
  useEffect(() => { if (!hash) window.scrollTo(0, 0) }, [pathname, hash])
  return null
}

function AppRoutes() {
  const p = (el) => <ProtectedRoute><Suspense fallback={<Loading />}>{el}</Suspense></ProtectedRoute>
  return (
    <div className="min-h-screen bg-paper text-ink">
      <ScrollToTop />
      <Navbar />
      <main id="main">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<PublicOnly><Login /></PublicOnly>} />
          <Route path="/signup" element={<PublicOnly><Signup /></PublicOnly>} />
          <Route path="/visualizer" element={p(<Visualizer />)} />
          <Route path="/trees-graphs" element={p(<TreesGraphs />)} />
          <Route path="/sorting" element={p(<SortingSearch />)} />
          <Route path="/compiler" element={p(<Compiler />)} />
          <Route path="/ai-tutor" element={p(<AITutor />)} />
          <Route path="/practice" element={p(<Practice />)} />
          <Route path="/performance" element={p(<Performance />)} />
          <Route path="/reports" element={p(<Reports />)} />
          <Route path="/profile" element={p(<Profile />)} />
          <Route path="/settings" element={p(<Settings />)} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  )
}

export default function App() {
  useEffect(() => { warmUpBackend() }, [])
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  )
}
