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

// Requests that fail together must share one refresh:
// Django blacklists a refresh token after its first use
let refreshing = null

function refreshTokens(refresh) {
  refreshing ??= axios
    .post(`${baseURL}/api/accounts/token/refresh/`, { refresh })
    .then(({ data }) => {
      localStorage.setItem('access', data.access)
      if (data.refresh) localStorage.setItem('refresh', data.refresh)
      return data.access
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
      const refreshToken = localStorage.getItem('refresh')

      if (!refreshToken) {
        return Promise.reject(error)
      }

      originalRequest._retry = true

      try {
        const newAccessToken = await refreshTokens(refreshToken)

        originalRequest.headers.Authorization =
          `Bearer ${newAccessToken}`

        return api(originalRequest)

      } catch (refreshError) {
        localStorage.removeItem('access')
        localStorage.removeItem('refresh')

        return Promise.reject(refreshError)
      }
    }

    return Promise.reject(error)
  }
)

export default api