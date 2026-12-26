import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import api from '../services/api'
import { useAuth } from '../context/auth-context'
import { errorMessage } from '../utils/errors'
import { newPasswordError } from '../utils/validation'

function ResetPassword() {
  const { hash, pathname } = useLocation()
  const { isAuthenticated, logout } = useAuth()

  // Keep the token in memory only; it is removed from the address bar below
  const [link] = useState(() => {
    const params = new URLSearchParams(hash.slice(1))
    return { uid: params.get('uid'), token: params.get('token') }
  })
  const complete = Boolean(link.uid && link.token)
  const [status, setStatus] = useState(complete ? 'checking' : 'invalid')
  const [form, setForm] = useState({ password: '', confirm: '' })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    window.history.replaceState(window.history.state, '', pathname)
  }, [pathname])

  useEffect(() => {
    if (!complete) return

    api.post('/api/accounts/password-reset/validate/', link)
      .then(() => setStatus('ready'))
      .catch((err) => {
        if (err.response?.status === 400) return setStatus('invalid')
        // Unreachable or busy: still let the customer try to submit
        setError(errorMessage(err))
        setStatus('ready')
      })
  }, [complete, link])

  const submit = async (e) => {
    e.preventDefault()
    const invalid = newPasswordError(form.password, form.confirm)
    if (invalid) return setError(invalid)

    setBusy(true)
    setError('')
    try {
      await api.post('/api/accounts/password-reset/confirm/', {
        ...link,
        new_password: form.password,
      })
      setForm({ password: '', confirm: '' })
      setStatus('done')
      // The server has revoked every session, including one in this browser
      if (isAuthenticated) logout()
    } catch (err) {
      if (err.response?.data?.token) setStatus('invalid')
      else setError(errorMessage(err))
    }
    setBusy(false)
  }

  const change = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
    setError('')
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <h1>Reset password</h1>

        {status === 'checking' && <p>Checking your link...</p>}

        {status === 'invalid' && (
          <>
            <p className="auth-error" role="alert">This reset link is invalid or has expired.</p>
            <p className="auth-footer"><Link to="/forgot-password">Request a new link</Link></p>
          </>
        )}

        {status === 'done' && (
          <>
            <p className="cart-success" role="status">Your password was reset.</p>
            <p className="auth-footer"><Link to="/login">Log in</Link></p>
          </>
        )}

        {status === 'ready' && (
          <form onSubmit={submit}>
            {[['password', 'New password'], ['confirm', 'Confirm new password']].map(([name, label]) => (
              <div className="form-group" key={name}>
                <label htmlFor={name}>{label}</label>
                <input id={name} name={name} type="password" autoComplete="new-password"
                  value={form[name]} onChange={change} required />
              </div>
            ))}
            {error && <p className="auth-error" role="alert">{error}</p>}
            <button className="auth-button" disabled={busy}>
              {busy ? 'Saving...' : 'Set new password'}
            </button>
          </form>
        )}
      </div>
    </div>
  )
}

export default ResetPassword
