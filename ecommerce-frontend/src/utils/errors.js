// Turn any API failure into an accurate message for the customer
export function errorMessage(error, fallback = 'Something went wrong. Please try again.') {
  const response = error?.response

  if (!response) {
    return 'Cannot reach the server. Check your connection and try again.'
  }

  const { status, data } = response

  if (status === 429) {
    const seconds = /(\d+) second/.exec(data?.detail || '')?.[1]
    const wait = seconds ? `${seconds} seconds` : 'a moment'
    return `Too many attempts. Please wait ${wait} and try again.`
  }

  const isObject = data && typeof data === 'object'
  const detail = isObject ? data.detail || data.error : ''

  if (detail) return detail

  if (status >= 500) {
    return 'The server had a problem. Please try again shortly.'
  }

  return (isObject && Object.values(data).flat().join(' ')) || fallback
}

export function loginErrorMessage(error) {
  if (error?.response?.status === 401) {
    return 'Incorrect username or password.'
  }
  return errorMessage(error, 'Login failed. Please try again.')
}
