import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/auth-context'

function ProtectedRoute({ children }) {
  const { isAuthenticated, loading, signedOut } = useAuth()
  const location = useLocation()

  if (loading) {
    return <h2>Checking authentication...</h2>
  }

  if (!isAuthenticated) {
    if (signedOut) return <Navigate to="/" replace />

    return <Navigate to="/login" replace state={{ from: location }} />
  }

  return children
}

export default ProtectedRoute