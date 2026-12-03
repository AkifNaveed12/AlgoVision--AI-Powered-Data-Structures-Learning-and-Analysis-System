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

const wait = (ms) => new Promise((r) => setTimeout(r, ms))

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const cfg = error.config || {}
    const status = error.response?.status

    if (status === 401) {
      await supabase.auth.signOut()
      if (!window.location.pathname.startsWith('/login')) window.location.href = '/login'
      return Promise.reject(error)
    }

    // One quiet retry when the server is waking up or briefly overloaded. Only for
    // requests that are safe to repeat: GETs, or a connection that never opened.
    const neverConnected = !error.response && error.code === 'ERR_NETWORK'
    const gateway = [502, 503, 504].includes(status) && (cfg.method === 'get' || status === 502)
    if (!cfg._retried && (neverConnected || gateway)) {
      cfg._retried = true
      await wait(2500)
      return api(cfg)
    }

    // Give every failure a sentence the page can show as-is.
    if (status === 429) {
      const secs = Number(error.response.headers?.['retry-after']) || 30
      error.response.data = { detail: error.response.data?.detail || `Too many requests. Try again in ${secs} seconds.` }
    } else if (!error.response) {
      error.response = { status: 0, data: { detail: error.code === 'ECONNABORTED'
        ? 'The server took too long to answer. It may be waking up; try again in a moment.'
        : 'Could not reach the server. Check your connection and try again.' } }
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
