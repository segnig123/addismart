import assert from 'node:assert/strict'
import test from 'node:test'

import { errorMessage, loginErrorMessage } from '../src/utils/errors.js'
import { canCancel, canPay } from '../src/utils/orders.js'
import { fetchAll } from '../src/utils/pagination.js'
import { newPasswordError, redirectTarget } from '../src/utils/validation.js'

const failure = (status, data) => ({ response: { status, data } })

test('login errors are not all blamed on the password', () => {
  assert.match(loginErrorMessage(failure(401, { detail: 'No active account' })), /Incorrect/)
  assert.match(loginErrorMessage({}), /Cannot reach/)
  assert.match(loginErrorMessage(failure(429, { detail: 'Expected available in 30 seconds.' })), /30 seconds/)
  assert.match(loginErrorMessage(failure(500, '<html>')), /server had a problem/)
  assert.equal(loginErrorMessage(failure(400, { username: ['Required.'] })), 'Required.')
  assert.equal(errorMessage(failure(409, { error: 'Being confirmed.' })), 'Being confirmed.')
})

test('every page is fetched once, without duplicates', async () => {
  const pages = {
    '/api/categories/': { results: [{ id: 1 }, { id: 2 }], next: 'http://x.test/api/categories/?page=2' },
    '/api/categories/?page=2': { results: [{ id: 2 }, { id: 3 }], next: null },
  }
  const client = { get: async (url) => ({ data: pages[url] }) }
  assert.deepEqual((await fetchAll(client, '/api/categories/')).map((c) => c.id), [1, 2, 3])
})

test('order actions match backend rules', () => {
  assert.ok(canPay({ status: 'pending', payment_status: 'unpaid' }))
  assert.ok(!canPay({ status: 'pending', payment_status: 'succeeded' }))
  assert.ok(!canCancel({ status: 'confirmed' }))
})

test('password rules and safe redirects', () => {
  assert.ok(newPasswordError('short', 'short'))
  assert.ok(newPasswordError('12345678', '12345678'))
  assert.ok(newPasswordError('long-enough-1', 'different'))
  assert.equal(newPasswordError('long-enough-1', 'long-enough-1'), '')
  assert.equal(redirectTarget({ pathname: '/orders/3', search: '?a=1' }), '/orders/3?a=1')
  assert.equal(redirectTarget({ pathname: '//evil.example' }), '/')
  assert.equal(redirectTarget(undefined), '/')
})
