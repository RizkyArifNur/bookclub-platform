import { Hono } from 'hono'
import { zValidator } from '@hono/zod-validator'
import { z } from 'zod'
import { prisma }                     from '../lib/prisma'
import { requireAuth, requireActive, requireAdmin, optionalAuth } from '../middleware/auth'

export const eventRoutes = new Hono()

eventRoutes.get('/', optionalAuth, async (c) => {
  const { status = 'upcoming' } = c.req.query()
  const isPast = status === 'past'

  const now = new Date()
  const events = await prisma.event.findMany({
    where: isPast
      ? { OR: [{ status: { in: ['PAST', 'CANCELLED'] } }, { startTime: { lt: now } }] }
      : { status: 'UPCOMING', startTime: { gte: now } },
    include: { _count: { select: { rsvps: true } } },
    orderBy: { startTime: isPast ? 'desc' : 'asc' },
  })

  const userId = c.get('userId') as string | undefined
  if (!userId || events.length === 0) return c.json(events.map(e => ({ ...e, myRsvp: null })))

  const rsvps = await prisma.eventRsvp.findMany({
    where:  { eventId: { in: events.map(e => e.id) }, userId },
    select: { eventId: true, bookToBring: true, departureKecamatan: true, createdAt: true },
  })
  const rsvpMap = Object.fromEntries(rsvps.map(r => [r.eventId, r]))
  return c.json(events.map(e => ({ ...e, myRsvp: rsvpMap[e.id] ?? null })))
})

eventRoutes.get('/:id', optionalAuth, async (c) => {
  const event = await prisma.event.findUnique({
    where:   { id: c.req.param('id') },
    include: { createdBy: { select: { id: true, name: true } }, _count: { select: { rsvps: true } } },
  })
  if (!event) return c.notFound()

  const userId = c.get('userId') as string | undefined
  const myRsvp = userId
    ? await prisma.eventRsvp.findUnique({
        where:  { eventId_userId: { eventId: event.id, userId } },
        select: { bookToBring: true, departureKecamatan: true, createdAt: true },
      })
    : null

  return c.json({ ...event, myRsvp: myRsvp ?? null })
})

eventRoutes.post('/:id/rsvp', requireAuth, requireActive, async (c) => {
  const eventId = c.req.param('id')
  const userId  = c.get('userId')

  const event = await prisma.event.findUnique({
    where:   { id: eventId },
    include: { _count: { select: { rsvps: true } } },
  })
  if (!event) return c.notFound()
  if (event.maxRsvp && event._count.rsvps >= event.maxRsvp) {
    return c.json({ error: 'Acara sudah penuh' }, 409)
  }

  const body = await c.req.json().catch(() => ({})) as Record<string, string>
  const rsvp = await prisma.eventRsvp.upsert({
    where:  { eventId_userId: { eventId, userId } },
    create: { eventId, userId, bookToBring: body.bookToBring, departureKecamatan: body.departureKecamatan },
    update: { bookToBring: body.bookToBring, departureKecamatan: body.departureKecamatan },
  })
  return c.json(rsvp, 201)
})

eventRoutes.delete('/:id/rsvp', requireAuth, async (c) => {
  const eventId = c.req.param('id')
  const userId  = c.get('userId')
  await prisma.eventRsvp.deleteMany({ where: { eventId, userId } })
  return c.json({ ok: true })
})

eventRoutes.get('/:id/rsvps', requireAuth, requireAdmin, async (c) => {
  const rsvps = await prisma.eventRsvp.findMany({
    where:   { eventId: c.req.param('id') },
    include: { user: { select: { id: true, name: true, kecamatan: true, avatarUrl: true } } },
    orderBy: { createdAt: 'asc' },
  })
  return c.json(rsvps)
})
