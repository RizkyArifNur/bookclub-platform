import { Hono } from 'hono'
import { prisma }      from '../lib/prisma'
import { requireAuth } from '../middleware/auth'

export const notificationRoutes = new Hono()

notificationRoutes.get('/', requireAuth, async (c) => {
  const notifications = await prisma.notification.findMany({
    where:   { userId: c.get('userId') },
    orderBy: { createdAt: 'desc' },
    take:    50,
  })
  return c.json(notifications)
})

notificationRoutes.patch('/read-all', requireAuth, async (c) => {
  await prisma.notification.updateMany({
    where: { userId: c.get('userId'), read: false },
    data:  { read: true },
  })
  return c.json({ ok: true })
})

notificationRoutes.patch('/:id/read', requireAuth, async (c) => {
  const n = await prisma.notification.findUnique({ where: { id: c.req.param('id') } })
  if (!n || n.userId !== c.get('userId')) return c.notFound()
  await prisma.notification.update({ where: { id: n.id }, data: { read: true } })
  return c.json({ ok: true })
})
