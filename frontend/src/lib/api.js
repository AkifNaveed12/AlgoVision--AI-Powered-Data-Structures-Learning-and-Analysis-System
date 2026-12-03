import axios from 'axios'
import supabase from './supabaseClient'

// Production talks to the Render backend. VITE_BACKEND_URL overrides it;
// older env names (VITE_API_URL) are ignored on purpose because the Vercel
// project still carries a dead Railway URL under that name.
const PROD_API = 'https://algovision-api-qza2.onrender.com'
export const API_BASE_URL =
  import.meta.env.VITE_BACKEND_URL ||
  (import.meta.env.DEV ? import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000' : PROD_API)

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 60000, // Render's free tier can take ~50s to wake from sleep
})

api.interceptors.request.use(async (config) => {
  const { data: { session } } = await supabase.auth.getSession()
  if (session) config.headers.Authorization = `Bearer ${session.access_token}`
  return config
})

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      await supabase.auth.signOut()
      if (!window.location.pathname.startsWith('/login')) window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

export async function getAccessToken() {
  const { data: { session } } = await supabase.auth.getSession()
  return session?.access_token
}

// Wake the backend early so the first real request isn't the slow one.
export const warmUpBackend = () => fetch(`${API_BASE_URL}/health`).catch(() => {})

export default api
