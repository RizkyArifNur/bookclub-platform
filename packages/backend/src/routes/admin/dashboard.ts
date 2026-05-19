import { Hono } from 'hono'
import { prisma } from '../../lib/prisma'

export const adminDashboardRoutes = new Hono()

adminDashboardRoutes.get('/stats', async (c) => {
  const now = new Date()
  const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)

  const [
    totalUsers,
    newUsersThisWeek,
    publishedStories,
    newStoriesThisWeek,
    activeEvents,
    pendingReports,
  ] = await Promise.all([
    prisma.user.count(),
    prisma.user.count({ where: { createdAt: { gte: weekAgo } } }),
    prisma.story.count({ where: { status: 'PUBLISHED' } }),
    prisma.story.count({ where: { status: 'PUBLISHED', publishedAt: { gte: weekAgo } } }),
    prisma.event.count({ where: { status: 'UPCOMING' } }),
    prisma.report.count({ where: { status: 'PENDING' } }),
  ])

  return c.json({ totalUsers, newUsersThisWeek, publishedStories, newStoriesThisWeek, activeEvents, pendingReports })
})

adminDashboardRoutes.get('/activity', async (c) => {
  const [recentStories, recentReports] = await Promise.all([
    prisma.story.findMany({
      where: { status: 'PUBLISHED' },
      orderBy: { publishedAt: 'desc' },
      take: 6,
      select: { id: true, title: true, publishedAt: true, author: { select: { name: true } } },
    }),
    prisma.report.findMany({
      where: { status: 'PENDING' },
      orderBy: { createdAt: 'desc' },
      take: 6,
      select: { id: true, reason: true, targetType: true, targetId: true, createdAt: true, reporter: { select: { name: true } } },
    }),
  ])

  type ActivityItem = {
    id: string
    actorName: string
    action: string
    target: string
    createdAt: string
    isReport: boolean
  }

  const activity: ActivityItem[] = [
    ...recentStories.map(s => ({
      id: s.id,
      actorName: s.author.name,
      action: 'menerbitkan cerita',
      target: s.title,
      createdAt: (s.publishedAt ?? new Date()).toISOString(),
      isReport: false,
    })),
    ...recentReports.map(r => ({
      id: r.id,
      actorName: r.reporter.name,
      action: 'melaporkan',
      target: `${r.targetType.toLowerCase()} (${r.targetId.slice(0, 8)}…)`,
      createdAt: r.createdAt.toISOString(),
      isReport: true,
    })),
  ]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 10)

  return c.json(activity)
})

adminDashboardRoutes.get('/upcoming-event', async (c) => {
  const event = await prisma.event.findFirst({
    where: { status: 'UPCOMING', startTime: { gte: new Date() } },
    orderBy: { startTime: 'asc' },
    include: { _count: { select: { rsvps: true } } },
  })

  if (!event) return c.json(null)

  return c.json({
    id: event.id,
    title: event.title,
    location: event.location,
    startTime: event.startTime.toISOString(),
    rsvpCount: event._count.rsvps,
    maxRsvp: event.maxRsvp,
  })
})
