import axios from 'axios'

const TOKEN_KEY = 'sweety.token'

export const tokenStore = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (token) => localStorage.setItem(TOKEN_KEY, token),
  clear: () => localStorage.removeItem(TOKEN_KEY),
}

/** Error thrown by every API call: a readable `message`, the HTTP `status` and per-field `fields`. */
export class ApiError extends Error {
  constructor(message, { status = 0, fields = {} } = {}) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.fields = fields
  }
}

// Relative '/api': Vite proxies it in development, nginx proxies it in Docker.
// 60 s timeout: a sleeping free-tier server can take that long to answer its first request.
export const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || '/api', timeout: 60_000 })

api.interceptors.request.use((config) => {
  const token = tokenStore.get()
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

let handleUnauthorized = () => {}
/** The auth provider registers how to react when the session expires. */
export const onUnauthorized = (fn) => {
  handleUnauthorized = fn
}

api.interceptors.response.use(
  (res) => res,
  (err) => {
    const status = err.response?.status ?? 0
    const body = err.response?.data?.error
    if (status === 401 && !err.config?.url?.startsWith('/auth/')) handleUnauthorized()
    const message =
      body?.message ?? (status ? 'Something went wrong. Please try again.' : 'Cannot reach the server. Is it running?')
    return Promise.reject(new ApiError(message, { status, fields: body?.fields ?? {} }))
  },
)

/** Unwraps `{ data }` responses. */
export const unwrap = (promise) => promise.then((res) => res.data.data)
