import { describe, it, expect, beforeAll, afterAll } from 'bun:test'
import { app } from '../index'
import { createTestUser, tokenFor, cleanupUser } from './helpers'
import { prisma } from '../lib/prisma'

describe('Story routes', () => {
  let userId: string
  let token: string
  let storyId: string

  beforeAll(async () => {
    const user = await createTestUser()
    userId = user.id
    token  = await tokenFor(userId)
  })

  afterAll(async () => {
    await prisma.story.deleteMany({ where: { authorId: userId } })
    await cleanupUser(userId)
  })

  it('POST /stories — creates a draft story', async () => {
    const res = await app.request('/api/v1/stories', {
      method:  'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body:    JSON.stringify({ title: 'Cerita Test', content: { type: 'doc', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Ini isi cerita test yang cukup panjang untuk dihitung.' }] }] }, type: 'CERPEN' }),
    })
    expect(res.status).toBe(201)
    const body = await res.json() as any
    expect(body.status).toBe('DRAFT')
    expect(body.title).toBe('Cerita Test')
    storyId = body.id
  })

  it('GET /stories/:id — returns published story', async () => {
    await app.request(`/api/v1/stories/${storyId}/publish`, {
      method:  'POST',
      headers: { Authorization: `Bearer ${token}` },
    })
    const res = await app.request(`/api/v1/stories/${storyId}`)
    expect(res.status).toBe(200)
    const body = await res.json() as any
    expect(body.status).toBe('PUBLISHED')
  })

  it('POST /stories/:id/read — skips author', async () => {
    const res = await app.request(`/api/v1/stories/${storyId}/read`, {
      method:  'POST',
      headers: { Authorization: `Bearer ${token}` },
    })
    expect(res.status).toBe(200)
    const count = await prisma.storyRead.count({ where: { storyId, userId } })
    expect(count).toBe(0)
  })

  it('PATCH /stories/:id — marks highlights as edited when content changes', async () => {
    const highlight = await prisma.highlight.create({
      data: { storyId, userId, startOffset: 0, endOffset: 4, text: 'Ini ' },
    })
    const res = await app.request(`/api/v1/stories/${storyId}`, {
      method:  'PATCH',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body:    JSON.stringify({ content: { type: 'doc', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Baru isi cerita yang sudah diubah.' }] }] } }),
    })
    expect(res.status).toBe(200)
    const updated = await prisma.highlight.findUnique({ where: { id: highlight.id } })
    expect(updated?.isEdited).toBe(true)
    await prisma.highlight.delete({ where: { id: highlight.id } })
  })
})
