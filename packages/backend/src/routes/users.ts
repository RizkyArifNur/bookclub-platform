import { Hono } from 'hono'
import { zValidator } from '@hono/zod-validator'
import { z } from 'zod'
import { prisma }      from '../lib/prisma'
import { requireAuth, requireActive } from '../middleware/auth'

export const userRoutes = new Hono()

userRoutes.get('/me', requireAuth, async (c) => {
  const user = await prisma.user.findUnique({
    where:  { id: c.get('userId') },
    select: {
      id: true, name: true, email: true, avatarUrl: true, bio: true,
      kecamatan: true, role: true, status: true, createdAt: true,
      onboardedAt: true,
      _count: { select: { stories: true, bookReads: true } },
    },
  })
  return c.json(user)
})

userRoutes.get('/me/stories', requireAuth, async (c) => {
  const stories = await prisma.story.findMany({
    where:   { authorId: c.get('userId') },
    select: {
      id: true, title: true, type: true, status: true,
      visibility: true, isAnonymous: true, publishedAt: true, createdAt: true,
      _count: { select: { reactions: true, comments: true } },
    },
    orderBy: { createdAt: 'desc' },
  })
  return c.json(stories)
})

userRoutes.patch(
  '/me',
  requireAuth,
  zValidator('json', z.object({
    name:      z.string().min(1).max(100).optional(),
    bio:       z.string().max(300).optional(),
    kecamatan: z.string().max(100).optional(),
  })),
  async (c) => {
    const user = await prisma.user.update({
      where:  { id: c.get('userId') },
      data:   c.req.valid('json'),
      select: { id: true, name: true, bio: true, kecamatan: true },
    })
    return c.json(user)
  }
)

userRoutes.post('/me/onboard', requireAuth, requireActive, async (c) => {
  const user = await prisma.user.findUnique({
    where: { id: c.get('userId') }, select: { onboardedAt: true },
  })
  if (!user) return c.notFound()
  if (!user.onboardedAt) {
    await prisma.user.update({
      where: { id: c.get('userId') },
      data:  { onboardedAt: new Date() },
    })
  }
  return c.json({ ok: true })
})

userRoutes.get('/:id', async (c) => {
  const user = await prisma.user.findUnique({
    where:  { id: c.req.param('id') },
    select: {
      id: true, name: true, avatarUrl: true, bio: true, kecamatan: true, createdAt: true,
      _count: { select: { stories: true, bookReads: true, storyReads: true } },
    },
  })
  if (!user) return c.notFound()
  return c.json(user)
})

userRoutes.get('/:id/stories', async (c) => {
  const stories = await prisma.story.findMany({
    where:   { authorId: c.req.param('id'), status: 'PUBLISHED' },
    include: { _count: { select: { reactions: true, comments: true } } },
    orderBy: { publishedAt: 'desc' },
  })
  return c.json(stories)
})

userRoutes.get('/:id/shelf', async (c) => {
  const userId = c.req.param('id')
  const [books, storyReads] = await Promise.all([
    prisma.bookRead.findMany({ where: { userId }, orderBy: { createdAt: 'desc' } }),
    prisma.storyRead.findMany({
      where:   { userId },
      include: {
        story: {
          select: { id: true, title: true, isAnonymous: true, author: { select: { name: true } }, type: true, readMinutes: true },
        },
      },
      orderBy: { readAt: 'desc' },
    }),
  ])
  const maskedStoryReads = storyReads.map(r => ({
    ...r,
    story: { ...r.story, author: r.story.isAnonymous ? { name: 'Anonim' } : r.story.author },
  }))
  return c.json({ books, storyReads: maskedStoryReads })
})

userRoutes.get('/:id/followers', requireAuth, async (c) => {
  const followers = await prisma.userFollow.findMany({
    where:   { followingId: c.req.param('id') },
    include: { follower: { select: { id: true, name: true, avatarUrl: true, kecamatan: true } } },
  })
  return c.json(followers.map(f => f.follower))
})

userRoutes.post('/:id/follow', requireAuth, async (c) => {
  const followerId  = c.get('userId')
  const followingId = c.req.param('id')
  if (followerId === followingId) return c.json({ error: 'Cannot follow yourself' }, 400)

  await prisma.userFollow.upsert({
    where:  { followerId_followingId: { followerId, followingId } },
    create: { followerId, followingId },
    update: {},
  })
  await prisma.notification.create({
    data: { userId: followingId, actorId: followerId, type: 'FOLLOW' },
  })
  return c.json({ following: true })
})

userRoutes.delete('/:id/follow', requireAuth, async (c) => {
  const followerId  = c.get('userId')
  const followingId = c.req.param('id')
  await prisma.userFollow.deleteMany({ where: { followerId, followingId } })
  return c.json({ following: false })
})
