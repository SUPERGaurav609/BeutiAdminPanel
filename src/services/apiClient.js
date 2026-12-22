const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/+$/, '')
const BACKEND_ORIGIN = API_BASE_URL.replace(/\/api\/?$/, '')

export const AUTH_TOKEN_KEY = 'outline_belle_admin_token'
export const AUTH_USER_KEY = 'outline_belle_admin_user'

export function resolveMediaUrl(relativePath) {
  if (!relativePath) return ''
  if (/^(https?:\/\/|data:)/i.test(relativePath)) return relativePath
  const normalized = relativePath.startsWith('/') ? relativePath : `/${relativePath}`
  return `${BACKEND_ORIGIN}${normalized}`
}

export function getStoredToken() {
  return localStorage.getItem(AUTH_TOKEN_KEY)
}

export function getStoredAdmin() {
  try {
    const raw = localStorage.getItem(AUTH_USER_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

export function setAuthSession({ token, admin }) {
  if (token) localStorage.setItem(AUTH_TOKEN_KEY, token)
  if (admin) localStorage.setItem(AUTH_USER_KEY, JSON.stringify(admin))
}

export function clearAuthSession() {
  localStorage.removeItem(AUTH_TOKEN_KEY)
  localStorage.removeItem(AUTH_USER_KEY)
}

export async function apiRequest(endpoint, { method = 'GET', body, auth = true } = {}) {
  if (!API_BASE_URL) {
    throw new Error('VITE_API_BASE_URL is not configured in .env')
  }

  const isFormData = body instanceof FormData
  const headers = {}

  if (!isFormData) {
    headers['Content-Type'] = 'application/json'
  }

  if (auth) {
    const token = getStoredToken()
    if (token) {
      headers.Authorization = `Bearer ${token}`
    }
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    method,
    headers,
    ...(body !== undefined && { body: isFormData ? body : JSON.stringify(body) }),
  })

  const payload = await response.json().catch(() => ({}))

  if (!response.ok) {
    const message = payload.message || `Request failed (${response.status})`
    const error = new Error(message)
    error.status = response.status
    throw error
  }

  return payload
}
