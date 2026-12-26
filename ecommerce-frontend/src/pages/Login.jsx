import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'

import { useAuth } from '../context/auth-context'
import { loginErrorMessage } from '../utils/errors'
import { redirectTarget } from '../utils/validation'


function Login() {
  const navigate = useNavigate()

  const { login } = useAuth()
  const { state } = useLocation()

  const [formData, setFormData] = useState({
    username: '',
    password: '',
  })

  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    setError('')
    setLoading(true)

    try {
      await login(formData)

      navigate(redirectTarget(state?.from), { replace: true })

    } catch (err) {
      setError(loginErrorMessage(err))

    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-page">

      <div className="auth-card">

        <h1>Welcome Back</h1>

        <p className="auth-subtitle">
          Login to access your account.
        </p>

        <form onSubmit={handleSubmit}>

          <div className="form-group">
            <label htmlFor="username">Username</label>

            <input
              type="text"
              name="username" id="username"
              placeholder="Enter your username"
              value={formData.username}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Password</label>

            <input
              type="password"
              name="password" id="password"
              placeholder="Enter your password"
              value={formData.password}
              onChange={handleChange}
              required
            />
          </div>

          <p className="auth-link"><Link to="/forgot-password">Forgot password?</Link></p>

          {error && <p className="auth-error" role="alert">{error}</p>}

          <button
            type="submit"
            className="auth-button"
            disabled={loading}
          >
            {loading ? 'Logging in...' : 'Login'}
          </button>

        </form>

        <p className="auth-footer">
          Don't have an account?
          <Link to="/register" state={state}> Register</Link>
        </p>

      </div>

    </div>
  )
}

export default Login