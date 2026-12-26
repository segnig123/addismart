import { useState } from 'react'
import api from '../services/api'
import { errorMessage } from '../utils/errors'
import { newPasswordError } from '../utils/validation'

const EMPTY = { old_password: '', new_password: '', confirm: '' }
const FIELDS = [
  ['old_password', 'Current password', 'current-password'],
  ['new_password', 'New password', 'new-password'],
  ['confirm', 'Confirm new password', 'new-password'],
]

function ChangePasswordForm() {
  const [form, setForm] = useState(EMPTY)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [busy, setBusy] = useState(false)

  const change = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
    setError('')
    setSuccess('')
  }

  const submit = async (e) => {
    e.preventDefault()
    const invalid = newPasswordError(form.new_password, form.confirm) ||
      (form.old_password === form.new_password
        ? 'Choose a password different from the current one.' : '')
    if (invalid) return setError(invalid)

    setBusy(true)
    try {
      await api.post('/api/accounts/change-password/', {
        old_password: form.old_password,
        new_password: form.new_password,
      })
      setForm(EMPTY)
      setSuccess('Your password was changed.')
    } catch (err) {
      setError(errorMessage(err, 'Could not change your password.'))
    }
    setBusy(false)
  }

  return (
    <form onSubmit={submit} className="password-form">
      <h2>Change password</h2>
      {FIELDS.map(([name, label, autoComplete]) => (
        <div className="form-group" key={name}>
          <label htmlFor={name}>{label}</label>
          <input id={name} name={name} type="password" autoComplete={autoComplete}
            value={form[name]} onChange={change} required />
        </div>
      ))}
      {error && <p className="auth-error" role="alert">{error}</p>}
      {success && <p className="cart-success" role="status">{success}</p>}
      <button className="auth-button" disabled={busy}>
        {busy ? 'Saving...' : 'Change password'}
      </button>
    </form>
  )
}

export default ChangePasswordForm
