import { Hono } from 'hono'
import { zValidator } from '@hono/zod-validator'
import { z } from 'zod'
import { prisma } from '../../lib/prisma'

export const adminUserRoutes = new Hono()

adminUserRoutes.get('/', async (c) => {
  const { status, page = '1' } = c.req.query()
  const take = 20
  const skip = (parseInt(page) - 1) * take

  const [users, total] = await Promise.all([
    prisma.user.findMany({
      where:   status ? { status: status as any } : undefined,
      select: {
        id: true, name: true, email: true, kecamatan: true, role: true, status: true, createdAt: true,
        _count: { select: { stories: true, bookReads: true } },
      },
      orderBy: { createdAt: 'desc' },
      take,
      skip,
    }),
    prisma.user.count({ where: status ? { status: status as any } : undefined }),
  ])
  return c.json({ users, total, page: parseInt(page), pages: Math.ceil(total / take) })
})

adminUserRoutes.get('/:id', async (c) => {
  const userId = c.req.param('id')
  const [user, targetedReports] = await Promise.all([
    prisma.user.findUnique({
      where:   { id: userId },
      include: {
        stories:      { select: { id: true, title: true, status: true, createdAt: true }, orderBy: { createdAt: 'desc' } },
        adminActions: { orderBy: { createdAt: 'desc' }, take: 20 },
      },
    }),
    prisma.report.findMany({
      where:   { targetType: 'USER', targetId: userId },
      orderBy: { createdAt: 'desc' },
    }),
  ])
  if (!user) return c.notFound()
  return c.json({ ...user, targetedReports })
})

adminUserRoutes.patch(
  '/:id/status',
  zValidator('json', z.object({
    status: z.enum(['ACTIVE', 'FROZEN', 'BANNED']),
    reason: z.string().max(500).optional(),
  })),
  async (c) => {
    const { status, reason } = c.req.valid('json')
    const targetId = c.req.param('id')

    const actionMap = {
      ACTIVE:  'ACTIVATE_USER',
      FROZEN:  'FREEZE_USER',
      BANNED:  'BAN_USER',
    } as const

    await Promise.all([
      prisma.user.update({ where: { id: targetId }, data: { status } }),
      prisma.adminAction.create({
        data: { adminId: (c as any).get('userId'), targetUserId: targetId, action: actionMap[status], reason },
      }),
    ])
    return c.json({ ok: true, status })
  }
)
