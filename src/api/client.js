import axios from 'axios'

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3001'

export const apiClient = axios.create({
  baseURL: `${API_BASE}/api`,
  withCredentials: true, // Required for httpOnly refresh token cookie
  headers: {
    'Content-Type': 'application/json',
  },
})

// Attach access token to every request
apiClient.interceptors.request.use((config) => {
  const token = getAccessToken()
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Token storage (in-memory for security, with sessionStorage fallback for persistence)
let _accessToken = null

export function setAccessToken(token) {
  _accessToken = token
  if (token) {
    sessionStorage.setItem('pi_access_token', token)
  } else {
    sessionStorage.removeItem('pi_access_token')
  }
}

export function getAccessToken() {
  if (_accessToken) return _accessToken
  // Restore from sessionStorage on page reload
  const stored = sessionStorage.getItem('pi_access_token')
  if (stored) {
    _accessToken = stored
    return stored
  }
  return null
}

export function clearAccessToken() {
  _accessToken = null
  sessionStorage.removeItem('pi_access_token')
}

// Auto-refresh on 401
let isRefreshing = false
let refreshSubscribers = []

function onRefreshed(token) {
  refreshSubscribers.forEach((cb) => cb(token))
  refreshSubscribers = []
}

apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config

    if (error.response?.status === 401 && !originalRequest._retry) {
      if (isRefreshing) {
        return new Promise((resolve) => {
          refreshSubscribers.push((token) => {
            originalRequest.headers.Authorization = `Bearer ${token}`
            resolve(apiClient(originalRequest))
          })
        })
      }

      originalRequest._retry = true
      isRefreshing = true

      try {
        const { data } = await axios.post(
          `${API_BASE}/api/v1/auth/refresh`,
          {},
          { withCredentials: true }
        )
        const newToken = data.data.accessToken
        setAccessToken(newToken)
        onRefreshed(newToken)
        originalRequest.headers.Authorization = `Bearer ${newToken}`
        return apiClient(originalRequest)
      } catch {
        clearAccessToken()
        window.location.href = '/login'
        return Promise.reject(error)
      } finally {
        isRefreshing = false
      }
    }

    return Promise.reject(error)
  }
)

export default apiClient
