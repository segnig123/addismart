import { useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../services/api'
import { errorMessage } from '../utils/errors'

function ForgotPassword() {
  const [email, setEmail] = useState('')
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  const submit = async (e) => {
    e.preventDefault()
    setBusy(true)
    setError('')
    setMessage('')
    try {
      const { data } = await api.post('/api/accounts/password-reset/', { email })
      setMessage(data.message)
    } catch (err) {
      setError(errorMessage(err))
    }
    setBusy(false)
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <h1>Forgot password</h1>
        <p className="auth-subtitle">We will e-mail you a link to choose a new one.</p>
        <form onSubmit={submit}>
          <div className="form-group">
            <label htmlFor="email">Email</label>
            <input id="email" type="email" autoComplete="email" required
              value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          {error && <p className="auth-error" role="alert">{error}</p>}
          {message && <p className="cart-success" role="status">{message}</p>}
          <button className="auth-button" disabled={busy}>
            {busy ? 'Sending...' : 'Send reset link'}
          </button>
        </form>
        <p className="auth-footer"><Link to="/login">Back to login</Link></p>
      </div>
    </div>
  )
}

export default ForgotPassword
