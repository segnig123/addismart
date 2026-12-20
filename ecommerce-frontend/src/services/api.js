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
        const response = await axios.post(
          `${baseURL}/api/accounts/token/refresh/`,
          { refresh: refreshToken }
        )

        const newAccessToken = response.data.access

        localStorage.setItem('access', newAccessToken)

        if (response.data.refresh) {
          localStorage.setItem('refresh', response.data.refresh)
        }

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