import axios from 'axios'

const baseURL = import.meta.env.VITE_API_BASE_URL

const api = axios.create({
  baseURL,
})

// Attach access token to requests
api.interceptors.request.use((config) => {
  const accessToken = localStorage.getItem('access')

  if (accessToken) {
    config.headers.Authorization = `Bearer ${accessToken}`
  }

  return config
})

// The API rotates refresh tokens and blacklists the old one, so requests
// that fail together must share a single refresh call.
let refreshing = null

function refreshAccessToken() {
  refreshing ??= axios
    .post(`${baseURL}/api/accounts/token/refresh/`, {
      refresh: localStorage.getItem('refresh'),
    })
    .then(({ data }) => {
      localStorage.setItem('access', data.access)

      if (data.refresh) {
        localStorage.setItem('refresh', data.refresh)
      }

      return data.access
    })
    .catch((error) => {
      // Log out only if the token was rejected, not on a network error
      if (error.response?.status === 401) {
        localStorage.removeItem('access')
        localStorage.removeItem('refresh')
        window.dispatchEvent(new Event('auth:expired'))
      }

      throw error
    })
    .finally(() => {
      refreshing = null
    })

  return refreshing
}

// Handle expired access tokens
api.interceptors.response.use(
  (response) => response,

  async (error) => {
    const originalRequest = error.config

    if (
      error.response?.status === 401 &&
      originalRequest &&
      !originalRequest._retry &&
      !originalRequest.url.includes('/api/accounts/token/') &&
      !originalRequest.url.includes('/api/accounts/token/refresh/')
    ) {
      if (!localStorage.getItem('refresh')) {
        return Promise.reject(error)
      }

      originalRequest._retry = true

      // Another request may already have replaced the expired token
      const current = localStorage.getItem('access')
      const stale =
        originalRequest.headers.Authorization !== `Bearer ${current}`
      const newAccessToken =
        current && stale ? current : await refreshAccessToken()

      originalRequest.headers.Authorization = `Bearer ${newAccessToken}`

      return api(originalRequest)
    }

    return Promise.reject(error)
  }
)

export default api