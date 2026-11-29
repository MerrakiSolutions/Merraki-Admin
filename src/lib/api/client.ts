import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios'

const BASE_URL = '/api'

export const apiClient = axios.create({
  baseURL: BASE_URL,
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' },
  timeout: 30000,
})

let accessToken: string | null = null
let isRefreshing = false
let refreshQueue: Array<{
  resolve: (token: string) => void
  reject: (err: unknown) => void
}> = []

export const setAccessToken = (token: string | null) => { accessToken = token }
export const getAccessToken = () => accessToken

const processRefreshQueue = (error: unknown, token: string | null) => {
  refreshQueue.forEach(({ resolve, reject }) => {
    if (error) reject(error)
    else resolve(token!)
  })
  refreshQueue = []
}

// ── Auth endpoints that should NEVER trigger silent refresh ───────
const AUTH_SKIP_URLS = [
  '/admin/auth/login',
  '/admin/auth/refresh',
  '/admin/auth/forgot-password',
  '/admin/auth/reset-password',
  '/admin/auth/accept-invite',
]

const isAuthSkipUrl = (url?: string): boolean => {
  if (!url) return false
  return AUTH_SKIP_URLS.some((skip) => url.includes(skip))
}

// ── Request interceptor ───────────────────────────────────────────
apiClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    if (accessToken) {
      config.headers.Authorization = `Bearer ${accessToken}`
    }
    return config
  },
  (error) => Promise.reject(error)
)

// ── Response interceptor ──────────────────────────────────────────
apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as InternalAxiosRequestConfig & {
      _retry?: boolean
    }

    // Skip silent refresh for auth endpoints — let errors bubble up directly
    if (isAuthSkipUrl(originalRequest?.url)) {
      return Promise.reject(error)
    }

    if (error.response?.status === 401 && !originalRequest._retry) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          refreshQueue.push({ resolve, reject })
        }).then((token) => {
          originalRequest.headers.Authorization = `Bearer ${token}`
          return apiClient(originalRequest)
        })
      }

      originalRequest._retry = true
      isRefreshing = true

      try {
        const { data } = await apiClient.post<{
          success: boolean
          accessToken: string
        }>('/admin/auth/refresh')

        const newToken = data.accessToken
        setAccessToken(newToken)
        processRefreshQueue(null, newToken)
        originalRequest.headers.Authorization = `Bearer ${newToken}`
        return apiClient(originalRequest)
      } catch (refreshError) {
        processRefreshQueue(refreshError, null)
        setAccessToken(null)
        if (typeof window !== 'undefined') {
          window.location.href = '/login'
        }
        return Promise.reject(refreshError)
      } finally {
        isRefreshing = false
      }
    }

    return Promise.reject(error)
  }
)

export default apiClient