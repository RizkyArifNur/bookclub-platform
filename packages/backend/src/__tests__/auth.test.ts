import { describe, it, expect, mock, afterAll } from 'bun:test'
import { app } from '../index'
import { prisma } from '../lib/prisma'
import { cleanupUser } from './helpers'

const mockVerifyIdToken = mock(async (token: string) => {
  if (token === 'valid-firebase-token') {
    return { uid: 'firebase-uid-auth-test', email: 'auth@test.com', name: 'Auth Test', picture: undefined }
  }
  throw new Error('Invalid Firebase token')
})
mock.module('../lib/firebase', () => ({ firebaseAuth: { verifyIdToken: mockVerifyIdToken } }))

describe('Auth routes', () => {
  let userId: string

  afterAll(async () => {
    if (userId) await cleanupUser(userId)
    await prisma.user.deleteMany({ where: { firebaseUid: 'firebase-uid-auth-test' } })
  })

  it('POST /auth/firebase — creates new user and returns JWT', async () => {
    const res = await app.request('/api/v1/auth/firebase', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ idToken: 'valid-firebase-token' }),
    })
    expect(res.status).toBe(200)
    const body = await res.json() as { accessToken: string; user: { id: string; name: string; role: string } }
    expect(body.accessToken).toBeString()
    expect(body.user.name).toBe('Auth Test')
    expect(body.user.role).toBe('MEMBER')
    userId = body.user.id
  })

  it('POST /auth/firebase — returns existing user on second sign-in (no duplicate)', async () => {
    // First sign-in
    await app.request('/api/v1/auth/firebase', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ idToken: 'valid-firebase-token' }),
    })
    // Second sign-in
    const res = await app.request('/api/v1/auth/firebase', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ idToken: 'valid-firebase-token' }),
    })
    expect(res.status).toBe(200)
    const count = await prisma.user.count({ where: { firebaseUid: 'firebase-uid-auth-test' } })
    expect(count).toBe(1)
  })

  it('POST /auth/firebase — returns 400 for invalid token', async () => {
    const res = await app.request('/api/v1/auth/firebase', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ idToken: 'bad-token' }),
    })
    expect(res.status).toBe(400)
    const body = await res.json() as { error: string }
    expect(body.error).toMatch(/invalid/i)
  })

  it('POST /auth/firebase — returns 400 when idToken is missing', async () => {
    const res = await app.request('/api/v1/auth/firebase', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({}),
    })
    expect(res.status).toBe(400)
  })

  it('POST /auth/firebase — returns 403 for banned user', async () => {
    await prisma.user.upsert({
      where: { firebaseUid: 'firebase-uid-auth-test' },
      update: { status: 'BANNED' },
      create: {
        firebaseUid: 'firebase-uid-auth-test',
        email: 'auth@test.com',
        name: 'Auth Test',
        status: 'BANNED',
      },
    })
    const res = await app.request('/api/v1/auth/firebase', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ idToken: 'valid-firebase-token' }),
    })
    expect(res.status).toBe(403)
  })
})
