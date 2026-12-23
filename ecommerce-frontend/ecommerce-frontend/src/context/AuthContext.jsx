import { createContext, useContext, useEffect, useState } from 'react'
import api from '../services/api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  // Check whether the user is already authenticated
  useEffect(() => {
    const initializeAuth = async () => {
      const accessToken = localStorage.getItem('access')

      if (!accessToken) {
        setLoading(false)
        return
      }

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

    } catch (error) {
      localStorage.removeItem('access')
      localStorage.removeItem('refresh')

      throw error
    }
  }

  // Logout user
  const logout = () => {
    localStorage.removeItem('access')
    localStorage.removeItem('refresh')

    setUser(null)
  }

  const value = {
    user,
    loading,
    register,
    login,
    logout,
    isAuthenticated: Boolean(user),
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}

// Custom hook
export function useAuth() {
  return useContext(AuthContext)
}