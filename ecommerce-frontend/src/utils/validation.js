export function newPasswordError(password, confirmation) {
  if (password.length < 8) return 'The new password needs at least 8 characters.'
  if (/^\d+$/.test(password)) return 'The new password cannot be only numbers.'
  if (password !== confirmation) return 'The new passwords do not match.'
  return ''
}

// Only return to pages inside this app
export function redirectTarget(from) {
  const path = from?.pathname
  if (!path?.startsWith('/') || path.startsWith('//') || path === '/login') return '/'
  return `${path}${from.search || ''}${from.hash || ''}`
}
