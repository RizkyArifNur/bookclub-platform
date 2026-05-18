import { Hono } from 'hono'
import { zValidator } from '@hono/zod-validator'
import { z } from 'zod'
import { prisma } from '../../lib/prisma'

export const adminStoryRoutes = new Hono()

adminStoryRoutes.get('/', async (c) => {
  const { status } = c.req.query()
  const stories = await prisma.story.findMany({
    where:   status ? { status: status as any } : undefined,
    include: {
      author: { select: { id: true, name: true } },
      _count: { select: { reactions: true, comments: true } },
    },
    orderBy: { createdAt: 'desc' },
    take: 50,
  })
  return c.json(stories)
})

adminStoryRoutes.patch(
  '/:id/status',
  zValidator('json', z.object({
    status: z.enum(['PUBLISHED', 'HIDDEN']),
    reason: z.string().max(500).optional(),
  })),
  async (c) => {
    const { status, reason } = c.req.valid('json')
    const storyId = c.req.param('id')

    await Promise.all([
      prisma.story.update({ where: { id: storyId }, data: { status } }),
      prisma.adminAction.create({
        data: {
          adminId:      (c as any).get('userId'),
          targetStoryId: storyId,
          action:        status === 'HIDDEN' ? 'HIDE_STORY' : 'SHOW_STORY',
          reason,
        },
      }),
    ])
    return c.json({ ok: true, status })
  }
)
