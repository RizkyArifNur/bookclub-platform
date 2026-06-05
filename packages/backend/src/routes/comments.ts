import { Hono } from 'hono'
import { zValidator } from '@hono/zod-validator'
import { z } from 'zod'
import { prisma }                     from '../lib/prisma'
import { requireAuth, requireActive } from '../middleware/auth'

export const commentRoutes = new Hono()

const commentSchema = z.object({
  content:  z.string().min(1).max(2000).optional(),
  reaction: z.enum(['INDAH', 'MEMBUKA', 'HANGAT', 'MEMBUAT_BERPIKIR', 'PILU']).optional(),
  parentId: z.string().uuid().optional(),
}).refine(d => d.content || d.reaction, { message: 'content or reaction required' })

commentRoutes.get('/:id/comments', async (c) => {
  const story = await prisma.story.findUnique({
    where: { id: c.req.param('id') }, select: { status: true },
  })
  if (!story || story.status === 'HIDDEN') return c.notFound()

  const comments = await prisma.storyComment.findMany({
    where:   { storyId: c.req.param('id'), parentId: null },
    include: {
      user:    { select: { id: true, name: true, avatarUrl: true } },
      replies: {
        include: { user: { select: { id: true, name: true, avatarUrl: true } } },
        orderBy: { createdAt: 'asc' },
      },
    },
    orderBy: { createdAt: 'desc' },
  })
  return c.json(comments)
})

commentRoutes.post(
  '/:id/comments',
  requireAuth,
  requireActive,
  zValidator('json', commentSchema),
  async (c) => {
    const storyId = c.req.param('id')
    const story = await prisma.story.findUnique({
      where: { id: storyId }, select: { authorId: true },
    })
    if (!story) return c.notFound()

    const comment = await prisma.storyComment.create({
      data: { storyId, userId: c.get('userId'), ...c.req.valid('json') },
      include: { user: { select: { id: true, name: true, avatarUrl: true } } },
    })

    // Notify story author (not self)
    if (story.authorId !== c.get('userId')) {
      await prisma.notification.create({
        data: { userId: story.authorId, actorId: c.get('userId'), type: 'COMMENT', storyId },
      })
    }
    return c.json(comment, 201)
  }
)

commentRoutes.delete('/:id/comments/:cid', requireAuth, async (c) => {
  const comment = await prisma.storyComment.findUnique({ where: { id: c.req.param('cid') } })
  if (!comment) return c.notFound()
  if (comment.userId !== c.get('userId')) return c.json({ error: 'Forbidden' }, 403)
  await prisma.storyComment.delete({ where: { id: comment.id } })
  return c.json({ ok: true })
})

commentRoutes.post(
  '/:id/comments/:cid/report',
  requireAuth,
  requireActive,
  zValidator('json', z.object({ reason: z.string().min(1).max(500) })),
  async (c) => {
    const comment = await prisma.storyComment.findUnique({ where: { id: c.req.param('cid') }, select: { id: true, storyId: true } })
    if (!comment || comment.storyId !== c.req.param('id')) return c.notFound()
    try {
      await prisma.report.create({
        data: {
          reporterId: c.get('userId'),
          targetType: 'COMMENT',
          targetId:   comment.id,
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
