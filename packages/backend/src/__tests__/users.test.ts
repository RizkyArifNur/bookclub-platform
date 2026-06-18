import { describe, it, expect, afterAll, beforeAll } from 'bun:test'
import { app } from '../index'
import { prisma } from '../lib/prisma'
import { createTestUser, tokenFor, cleanupUser } from './helpers'

describe('GET /users/me — onboardedAt field', () => {
  let userId: string
  let token: string

  beforeAll(async () => {
    const user = await createTestUser()
    userId = user.id
    token = await tokenFor(userId)
  })

  afterAll(async () => { await cleanupUser(userId) })

  it('returns onboardedAt: null for new users', async () => {
    const res = await app.request('/api/v1/users/me', {
      headers: { Authorization: `Bearer ${token}` },
    })
    expect(res.status).toBe(200)
    const body = await res.json() as { onboardedAt: string | null }
    expect(body.onboardedAt).toBeNull()
  })
})

describe('POST /users/me/onboard', () => {
  let userId: string
  let token: string

  beforeAll(async () => {
    const user = await createTestUser()
    userId = user.id
    token = await tokenFor(userId)
  })

  afterAll(async () => { await cleanupUser(userId) })

  it('returns 401 without auth', async () => {
    const res = await app.request('/api/v1/users/me/onboard', { method: 'POST' })
    expect(res.status).toBe(401)
  })

  it('sets onboardedAt on first call', async () => {
    const res = await app.request('/api/v1/users/me/onboard', {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
    })
    expect(res.status).toBe(200)
    const body = await res.json() as { ok: boolean }
    expect(body.ok).toBe(true)
    const user = await prisma.user.findUnique({ where: { id: userId }, select: { onboardedAt: true } })
    expect(user?.onboardedAt).not.toBeNull()
  })

  it('is idempotent — second call also returns 200', async () => {
    const res = await app.request('/api/v1/users/me/onboard', {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
    })
    expect(res.status).toBe(200)
    const body = await res.json() as { ok: boolean }
    expect(body.ok).toBe(true)
  })

  it('GET /users/me reflects onboardedAt after marking', async () => {
    const res = await app.request('/api/v1/users/me', {
      headers: { Authorization: `Bearer ${token}` },
    })
    const body = await res.json() as { onboardedAt: string | null }
    expect(body.onboardedAt).not.toBeNull()
  })
})
