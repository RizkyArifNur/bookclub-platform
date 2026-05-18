import { describe, it, expect, beforeAll, afterAll } from 'bun:test'
import { app } from '../index'
import { createTestUser, tokenFor, cleanupUser } from './helpers'

describe('Admin routes — auth guard', () => {
  let memberId: string
  let memberToken: string
  let adminId: string
  let adminToken: string

  beforeAll(async () => {
    const member = await createTestUser({ role: 'MEMBER' })
    memberId    = member.id
    memberToken = await tokenFor(memberId, 'MEMBER')

    const admin = await createTestUser({ role: 'ADMIN' })
    adminId    = admin.id
    adminToken = await tokenFor(adminId, 'ADMIN')
  })

  afterAll(async () => {
    await cleanupUser(memberId)
    await cleanupUser(adminId)
  })

  it('GET /admin/users — returns 403 for MEMBER', async () => {
    const res = await app.request('/api/v1/admin/users', {
      headers: { Authorization: `Bearer ${memberToken}` },
    })
    expect(res.status).toBe(403)
  })

  it('GET /admin/users — returns 200 for ADMIN', async () => {
    const res = await app.request('/api/v1/admin/users', {
      headers: { Authorization: `Bearer ${adminToken}` },
    })
    expect(res.status).toBe(200)
    const body = await res.json() as any
    expect(body.users).toBeArray()
  })

  it('GET /admin/map — returns kecamatan counts', async () => {
    const res = await app.request('/api/v1/admin/map', {
      headers: { Authorization: `Bearer ${adminToken}` },
    })
    expect(res.status).toBe(200)
    const data = await res.json() as any[]
    expect(data.length).toBe(16)
    expect(data[0]).toHaveProperty('name')
    expect(data[0]).toHaveProperty('count')
  })
})
