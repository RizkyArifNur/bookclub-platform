import { Hono } from 'hono'
import { zValidator } from '@hono/zod-validator'
import { z } from 'zod'
import { prisma }                     from '../lib/prisma'
import { requireAuth, requireActive } from '../middleware/auth'

export const highlightRoutes = new Hono()

highlightRoutes.get('/:id/highlights', async (c) => {
  const story = await prisma.story.findUnique({
    where: { id: c.req.param('id') }, select: { status: true },
  })
  if (!story || story.status === 'HIDDEN') return c.notFound()

  const highlights = await prisma.highlight.findMany({
    where:   { storyId: c.req.param('id') },
    include: {
      user:  { select: { id: true, name: true, avatarUrl: true } },
      _count: { select: { comments: true } },
    },
    orderBy: { startOffset: 'asc' },
  })
  return c.json(highlights)
})

highlightRoutes.post(
  '/:id/highlights',
  requireAuth,
  requireActive,
  zValidator('json', z.object({
    startOffset: z.number().int().min(0),
    endOffset:   z.number().int().min(1),
    text:        z.string().min(1).max(2000),
  })),
  async (c) => {
    const storyId = c.req.param('id')
    const story = await prisma.story.findUnique({
      where: { id: storyId }, select: { authorId: true },
    })
    if (!story) return c.notFound()

    const highlight = await prisma.highlight.create({
      data: { storyId, userId: c.get('userId'), ...c.req.valid('json') },
      include: { user: { select: { id: true, name: true, avatarUrl: true } } },
    })

    if (story.authorId !== c.get('userId')) {
      await prisma.notification.create({
        data: { userId: story.authorId, actorId: c.get('userId'), type: 'HIGHLIGHT_COMMENT', storyId, highlightId: highlight.id },
      })
    }
    return c.json(highlight, 201)
  }
)

highlightRoutes.delete('/:id/highlights/:hid', requireAuth, async (c) => {
  const highlight = await prisma.highlight.findUnique({ where: { id: c.req.param('hid') } })
  if (!highlight) return c.notFound()
  if (highlight.userId !== c.get('userId')) return c.json({ error: 'Forbidden' }, 403)
  await prisma.highlight.delete({ where: { id: highlight.id } })
  return c.json({ ok: true })
})

const hCommentSchema = z.object({
  content:  z.string().min(1).max(2000).optional(),
  reaction: z.enum(['RESONANSI', 'TERCERAHKAN', 'CINTA', 'PERTANYAAN', 'PILU']).optional(),
  parentId: z.string().uuid().optional(),
}).refine(d => d.content || d.reaction, { message: 'content or reaction required' })

highlightRoutes.get('/:id/highlights/:hid/comments', async (c) => {
  const comments = await prisma.highlightComment.findMany({
    where:   { highlightId: c.req.param('hid'), parentId: null },
    include: {
      user:    { select: { id: true, name: true, avatarUrl: true } },
      replies: { include: { user: { select: { id: true, name: true, avatarUrl: true } } }, orderBy: { createdAt: 'asc' } },
    },
    orderBy: { createdAt: 'desc' },
  })
  return c.json(comments)
})

highlightRoutes.post(
  '/:id/highlights/:hid/comments',
  requireAuth,
  requireActive,
  zValidator('json', hCommentSchema),
  async (c) => {
    const highlightId = c.req.param('hid')
    const highlight = await prisma.highlight.findUnique({
      where: { id: highlightId }, select: { userId: true, storyId: true },
    })
    if (!highlight) return c.notFound()

    const comment = await prisma.highlightComment.create({
      data: { highlightId, userId: c.get('userId'), ...c.req.valid('json') },
      include: { user: { select: { id: true, name: true, avatarUrl: true } } },
    })

    if (highlight.userId !== c.get('userId')) {
      await prisma.notification.create({
        data: { userId: highlight.userId, actorId: c.get('userId'), type: 'HIGHLIGHT_COMMENT', storyId: highlight.storyId, highlightId },
      })
    }
    return c.json(comment, 201)
  }
)

highlightRoutes.delete('/:id/highlights/:hid/comments/:cid', requireAuth, async (c) => {
  const comment = await prisma.highlightComment.findUnique({ where: { id: c.req.param('cid') } })
  if (!comment) return c.notFound()
  if (comment.userId !== c.get('userId')) return c.json({ error: 'Forbidden' }, 403)
  await prisma.highlightComment.delete({ where: { id: comment.id } })
  return c.json({ ok: true })
})
