import { describe, it, expect, mock, beforeAll, afterAll } from 'bun:test'
import { app } from '../index'
import { createTestUser, cleanupUser } from './helpers'

// Mock Google verification so tests don't hit the real API
const mockVerify = mock(async (token: string) => {
  if (token === 'valid-google-token') {
    return { sub: 'g-test-sub-auth', email: 'auth@test.com', name: 'Auth Test', picture: undefined }
  }
  throw new Error('Invalid token')
})
mock.module('../lib/google', () => ({ verifyGoogleToken: mockVerify }))

describe('Auth routes', () => {
  let userId: string

  afterAll(async () => {
    if (userId) await cleanupUser(userId)
    // Also cleanup by firebaseUid if test user was created
    const { prisma } = await import('../lib/prisma')
    await prisma.user.deleteMany({ where: { firebaseUid: 'g-test-sub-auth' } })
  })

  it('POST /auth/google — creates new user and returns JWT', async () => {
    const res = await app.request('/api/v1/auth/google', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ idToken: 'valid-google-token' }),
    })
    expect(res.status).toBe(200)
    const body = await res.json() as any
    expect(body.accessToken).toBeString()
    expect(body.user.name).toBe('Auth Test')
    expect(body.user.role).toBe('MEMBER')
    userId = body.user.id
  })

  it('POST /auth/google — returns 400 for invalid token', async () => {
    const res = await app.request('/api/v1/auth/google', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ idToken: 'bad-token' }),
    })
    expect(res.status).toBe(400)
  })

  it('POST /auth/google — returns 400 when body missing idToken', async () => {
    const res = await app.request('/api/v1/auth/google', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({}),
    })
    expect(res.status).toBe(400)
  })
})
