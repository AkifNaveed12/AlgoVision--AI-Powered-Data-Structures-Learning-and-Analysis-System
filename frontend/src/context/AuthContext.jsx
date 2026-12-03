import { createContext, useCallback, useContext, useState, useEffect } from 'react'
import supabase from '../lib/supabaseClient'
import api from '../lib/api'

const AuthContext = createContext(null)

function friendlyAuthError(message = '') {
  const m = message.toLowerCase()
  if (m.includes('invalid login') || m.includes('invalid email or password')) return 'Incorrect email or password.'
  if (m.includes('not confirmed')) return 'This email has not been confirmed yet.'
  if (m.includes('rate limit') || m.includes('too many')) return 'Too many attempts. Wait a minute and try again.'
  if (m.includes('failed to fetch') || m.includes('network')) return 'Could not reach the sign-in service. Check your connection and try again in a moment.'
  return message || 'Something went wrong. Please try again.'
}

function displayName(user, profile) {
  if (!user) return ''
  const meta = user.user_metadata || {}
  return profile?.full_name || meta.full_name || meta.name || user.email.split('@')[0]
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [profile, setProfile] = useState(null)

  const refreshProfile = useCallback(async () => {
    try {
      const { data } = await api.get('/auth/profile')
      setProfile(data)
      return data
    } catch {
      return null // the header falls back to the session's own name
    }
  }, [])

  const userId = user?.id
  useEffect(() => {
    setProfile(null)
    if (userId) refreshProfile()
  }, [userId, refreshProfile])

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null)
      setLoading(false)
    })
    // Fires on sign-in, sign-out and token refresh; supabase-js persists the session itself.
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null)
    })
    return () => subscription.unsubscribe()
  }, [])

  const login = async (email, password) => {
    let { data, error } = await supabase.auth.signInWithPassword({ email, password })
    // A dropped connection (busy network, auth server waking) gets one more try before we give up.
    if (error && /fetch|network/i.test(error.message)) {
      await new Promise((r) => setTimeout(r, 1500));
      ({ data, error } = await supabase.auth.signInWithPassword({ email, password }))
    }
    if (error) throw new Error(friendlyAuthError(error.message))
    setUser(data.user)
    return data
  }

  // The backend creates the account pre-confirmed, then we sign in normally.
  const signup = async (email, password, fullName) => {
    try {
      await api.post('/auth/signup', { email, password, full_name: fullName || undefined })
    } catch (err) {
      const detail = err.response?.data?.detail
      if (err.response?.status === 409) throw new Error('An account with this email already exists. Try signing in.')
      throw new Error(typeof detail === 'string' ? detail : 'Could not create your account.')
    }
    return login(email, password)
  }

  // Supabase sends the browser to Google and back to /visualizer with the session in the URL.
  const loginWithGoogle = async () => {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: `${window.location.origin}/visualizer` },
    })
    if (error) throw new Error(friendlyAuthError(error.message))
  }

  const logout = async () => {
    await supabase.auth.signOut()
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, loading, profile, refreshProfile, setProfile, displayName: displayName(user, profile), signup, login, loginWithGoogle, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
