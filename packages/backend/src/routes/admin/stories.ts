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
  const storyIds = stories.map(s => s.id)
  const reportCounts = storyIds.length > 0
    ? await prisma.report.groupBy({
        by: ['targetId'],
        where: { targetType: 'STORY', targetId: { in: storyIds } },
        _count: { _all: true },
      })
    : []
  const reportMap = Object.fromEntries(reportCounts.map(r => [r.targetId, r._count._all]))
  const result = stories.map(s => ({ ...s, _count: { ...s._count, reports: reportMap[s.id] ?? 0 } }))
  return c.json({ stories: result, total: result.length, pages: 1 })
})

adminStoryRoutes.get('/:id', async (c) => {
  const id = c.req.param('id')
  const [story, reportCount] = await Promise.all([
    prisma.story.findUnique({
      where: { id },
      include: {
        author: { select: { id: true, name: true } },
        _count: { select: { reactions: true, comments: true } },
      },
    }),
    prisma.report.count({ where: { targetType: 'STORY', targetId: id } }),
  ])
  if (!story) return c.notFound()
  return c.json({ ...story, _count: { ...story._count, reports: reportCount } })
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
