import { createContext, useContext, useState, useEffect } from 'react'
import supabase from '../lib/supabaseClient'
import api from '../lib/api'

const AuthContext = createContext(null)

function friendlyAuthError(message = '') {
  const m = message.toLowerCase()
  if (m.includes('invalid login') || m.includes('invalid email or password')) return 'Incorrect email or password.'
  if (m.includes('not confirmed')) return 'This email has not been confirmed yet.'
  if (m.includes('rate limit') || m.includes('too many')) return 'Too many attempts. Wait a minute and try again.'
  if (m.includes('failed to fetch') || m.includes('network')) return 'Could not reach the server. Check your connection.'
  return message || 'Something went wrong. Please try again.'
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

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
    const { data, error } = await supabase.auth.signInWithPassword({ email, password })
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
      if (!err.response) throw new Error('The server is waking up or unreachable. Please try again in a few seconds.')
      throw new Error(typeof detail === 'string' ? detail : 'Could not create your account.')
    }
    return login(email, password)
  }

  const logout = async () => {
    await supabase.auth.signOut()
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, loading, signup, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
