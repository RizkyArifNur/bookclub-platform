import { Hono } from 'hono'
import { zValidator } from '@hono/zod-validator'
import { z } from 'zod'
import { prisma }                                    from '../lib/prisma'
import { requireAuth, requireActive, optionalAuth }  from '../middleware/auth'
import { markEditedHighlights }                      from '../lib/highlights'
import { calcReadMinutes }                           from '../lib/story-content'

const tiptapDoc = z.object({
  type:    z.literal('doc'),
  content: z.array(z.any()).optional(),
})

const ANON_AUTHOR = { id: null, name: 'Anonim', avatarUrl: null, kecamatan: null }

function maskStory(story: any) {
  return story.isAnonymous ? { ...story, author: ANON_AUTHOR } : story
}

export const storyRoutes = new Hono()

storyRoutes.get('/', optionalAuth, async (c) => {
  const userId = (c as any).get('userId') as string | undefined
  const { cursor, limit = '20', type } = c.req.query()
  const take = Math.min(parseInt(limit), 50)
  const stories = await prisma.story.findMany({
    where: {
      status: 'PUBLISHED',
      ...(userId ? {} : { visibility: 'PUBLIC' }),
      ...(type && { type: type as any }),
      ...(cursor && { publishedAt: { lt: new Date(cursor) } }),
    },
    include: {
      author: { select: { id: true, name: true, avatarUrl: true, kecamatan: true } },
      _count:  { select: { reactions: true, comments: true, highlights: true } },
    },
    orderBy: { publishedAt: 'desc' },
    take,
  })
  const nextCursor = stories.length === take
    ? stories[stories.length - 1].publishedAt?.toISOString() ?? null
    : null
  return c.json({ stories: stories.map(maskStory), nextCursor })
})

storyRoutes.post(
  '/',
  requireAuth,
  requireActive,
  zValidator('json', z.object({
    title:       z.string().min(1).max(200),
    content:     tiptapDoc,
    type:        z.enum(['CERPEN', 'PUISI', 'ESAI', 'LAINNYA']).default('CERPEN'),
    visibility:  z.enum(['PUBLIC', 'INTERNAL']).default('PUBLIC'),
    isAnonymous: z.boolean().default(false),
  })),
  async (c) => {
    const { title, content, type, visibility, isAnonymous } = c.req.valid('json')
    const story = await prisma.story.create({
      data: { title, content, type, visibility, isAnonymous, readMinutes: calcReadMinutes(content), authorId: c.get('userId') },
    })
    return c.json(story, 201)
  }
)

storyRoutes.get('/:id', optionalAuth, async (c) => {
  const userId = (c as any).get('userId') as string | undefined
  const story = await prisma.story.findUnique({
    where:   { id: c.req.param('id') },
    include: {
      author: { select: { id: true, name: true, avatarUrl: true, kecamatan: true } },
      _count:  { select: { reactions: true, comments: true, highlights: true } },
    },
  })
  if (!story || story.status === 'HIDDEN') return c.notFound()
  if (story.visibility === 'INTERNAL' && !userId) {
    return c.json({ error: 'Masuk untuk membaca tulisan ini', requiresAuth: true }, 403)
  }
  return c.json({ ...maskStory(story), isOwnedByMe: userId ? story.authorId === userId : false })
})

storyRoutes.patch(
  '/:id',
  requireAuth,
  requireActive,
  zValidator('json', z.object({
    title:       z.string().min(1).max(200).optional(),
    content:     tiptapDoc.optional(),
    type:        z.enum(['CERPEN', 'PUISI', 'ESAI', 'LAINNYA']).optional(),
    visibility:  z.enum(['PUBLIC', 'INTERNAL']).optional(),
    isAnonymous: z.boolean().optional(),
  })),
  async (c) => {
    const storyId = c.req.param('id')
    const story = await prisma.story.findUnique({ where: { id: storyId } })
    if (!story) return c.notFound()
    if (story.authorId !== c.get('userId')) return c.json({ error: 'Forbidden' }, 403)

    const body = c.req.valid('json')

    if (body.content && JSON.stringify(body.content) !== JSON.stringify(story.content)) {
      await markEditedHighlights(storyId, story.content, body.content)
    }

    const updated = await prisma.story.update({
      where: { id: storyId },
      data: {
        ...(body.title       !== undefined && { title:       body.title }),
        ...(body.content     !== undefined && { content:     body.content }),
        ...(body.type        !== undefined && { type:        body.type }),
        ...(body.visibility  !== undefined && { visibility:  body.visibility }),
        ...(body.isAnonymous !== undefined && { isAnonymous: body.isAnonymous }),
        ...(body.content     !== undefined && { readMinutes: calcReadMinutes(body.content) }),
      },
    })
    return c.json(updated)
  }
)

storyRoutes.delete('/:id', requireAuth, requireActive, async (c) => {
  const story = await prisma.story.findUnique({ where: { id: c.req.param('id') } })
  if (!story) return c.notFound()
  if (story.authorId !== c.get('userId')) return c.json({ error: 'Forbidden' }, 403)
  await prisma.story.delete({ where: { id: story.id } })
  return c.json({ ok: true })
})

storyRoutes.post('/:id/publish', requireAuth, requireActive, async (c) => {
  const story = await prisma.story.findUnique({ where: { id: c.req.param('id') } })
  if (!story) return c.notFound()
  if (story.authorId !== c.get('userId')) return c.json({ error: 'Forbidden' }, 403)
  const updated = await prisma.story.update({
    where: { id: story.id },
    data:  { status: 'PUBLISHED', publishedAt: new Date() },
  })
  return c.json(updated)
})

storyRoutes.post('/:id/read', requireAuth, async (c) => {
  const userId  = c.get('userId')
  const storyId = c.req.param('id')
  const story = await prisma.story.findUnique({ where: { id: storyId }, select: { authorId: true } })
  if (!story) return c.notFound()
  if (story.authorId !== userId) {
    await prisma.storyRead.upsert({
      where:  { userId_storyId: { userId, storyId } },
      create: { userId, storyId },
      update: { readAt: new Date() },
    })
  }
  return c.json({ ok: true })
})

storyRoutes.post('/:id/react', requireAuth, requireActive, async (c) => {
  const userId  = c.get('userId')
  const storyId = c.req.param('id')
  const story = await prisma.story.findUnique({ where: { id: storyId }, select: { authorId: true } })
  if (!story) return c.notFound()
  const existing = await prisma.storyReaction.findUnique({ where: { userId_storyId: { userId, storyId } } })
  if (existing) {
    await prisma.storyReaction.delete({ where: { userId_storyId: { userId, storyId } } })
    return c.json({ reacted: false })
  }
  await prisma.storyReaction.create({ data: { userId, storyId } })
  if (story.authorId !== userId) {
    await prisma.notification.create({
      data: { userId: story.authorId, actorId: userId, type: 'REACTION', storyId },
    })
  }
  return c.json({ reacted: true })
})

storyRoutes.post(
  '/:id/report',
  requireAuth,
  requireActive,
  zValidator('json', z.object({ reason: z.string().min(1).max(500) })),
  async (c) => {
    const story = await prisma.story.findUnique({ where: { id: c.req.param('id') }, select: { id: true } })
    if (!story) return c.notFound()
    try {
      await prisma.report.create({
        data: {
          reporterId: c.get('userId'),
          targetType: 'STORY',
          targetId:   story.id,
          reason:     c.req.valid('json').reason,
        },
      })
      return c.json({ ok: true }, 201)
    } catch (e: any) {
      if (e?.code === 'P2002') return c.json({ ok: true })
      throw e
    }
  }
)
