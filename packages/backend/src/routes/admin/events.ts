import { Hono } from 'hono'
import { zValidator } from '@hono/zod-validator'
import { z } from 'zod'
import { prisma } from '../../lib/prisma'

export const adminEventRoutes = new Hono()

const eventSchema = z.object({
  title:       z.string().min(1).max(200),
  description: z.string().min(1),
  location:    z.string().min(1).max(300),
  posterUrl:   z.string().url().optional(),
  startTime:   z.string().datetime(),
  maxRsvp:     z.number().int().positive().optional(),
  status:      z.enum(['UPCOMING', 'PAST', 'CANCELLED']).optional(),
})

adminEventRoutes.get('/', async (c) => {
  const events = await prisma.event.findMany({
    include: { _count: { select: { rsvps: true } } },
    orderBy: { startTime: 'desc' },
  })
  return c.json(events)
})

adminEventRoutes.post('/', zValidator('json', eventSchema), async (c) => {
  const { startTime, ...rest } = c.req.valid('json')
  const event = await prisma.event.create({
    data: { ...rest, startTime: new Date(startTime), createdById: (c as any).get('userId') },
  })
  return c.json(event, 201)
})

adminEventRoutes.patch('/:id', zValidator('json', eventSchema.partial()), async (c) => {
  const body = c.req.valid('json')
  const event = await prisma.event.update({
    where: { id: c.req.param('id') },
    data:  { ...body, ...(body.startTime && { startTime: new Date(body.startTime) }) },
  })
  return c.json(event)
})

adminEventRoutes.delete('/:id', async (c) => {
  await prisma.event.delete({ where: { id: c.req.param('id') } })
  return c.json({ ok: true })
})
