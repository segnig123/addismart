import { useEffect, useState } from 'react'
import api, { revokeSession } from '../services/api'
import { AuthContext } from './auth-context'

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(
    () => Boolean(localStorage.getItem('access'))
  )
  // Tells protected pages that the customer left on purpose
  const [signedOut, setSignedOut] = useState(false)

  // Check whether the user is already authenticated
  useEffect(() => {
    const initializeAuth = async () => {
      const accessToken = localStorage.getItem('access')

      if (!accessToken) return

      try {
        const response = await api.get('/api/accounts/profile/')

        setUser(response.data)

      } catch (error) {
        console.error('Authentication initialization failed:', error)

        // Keep the tokens if the API was only unreachable
        if (error.response?.status === 401) {
          localStorage.removeItem('access')
          localStorage.removeItem('refresh')
        }

        setUser(null)

      } finally {
        setLoading(false)
      }
    }

    initializeAuth()
  }, [])

  // The API layer reports when the session can no longer be refreshed
  useEffect(() => {
    const handleExpired = () => setUser(null)

    window.addEventListener('auth:expired', handleExpired)
    return () => window.removeEventListener('auth:expired', handleExpired)
  }, [])

  // Register user
  const register = async (userData) => {
    const response = await api.post(
      '/api/accounts/register/',
      userData
    )

    return response.data
  }

  // Login user
  const login = async (credentials) => {
    const response = await api.post(
      '/api/accounts/token/',
      credentials
    )

    const { access, refresh } = response.data

    localStorage.setItem('access', access)
    localStorage.setItem('refresh', refresh)

    try {
      const profileResponse = await api.get('/api/accounts/profile/')

      setUser(profileResponse.data)
      setSignedOut(false)

    } catch (error) {
      localStorage.removeItem('access')
      localStorage.removeItem('refresh')

      throw error
    }
  }

  // Sign out here at once, then revoke the refresh token on the server
  const logout = () => {
    const access = localStorage.getItem('access')
    const refresh = localStorage.getItem('refresh')

    localStorage.removeItem('access')
    localStorage.removeItem('refresh')
    setSignedOut(true)
    setUser(null)

    return revokeSession(access, refresh)
  }

  const value = {
    user,
    loading,
    register,
    login,
    logout,
    signedOut,
    isAuthenticated: Boolean(user),
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}
