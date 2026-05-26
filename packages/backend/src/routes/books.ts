import { Hono } from 'hono'
import { zValidator } from '@hono/zod-validator'
import { z } from 'zod'
import { prisma }       from '../lib/prisma'
import { requireAuth }  from '../middleware/auth'

export const bookRoutes = new Hono()

const bookSchema = z.object({
  title:  z.string().min(1).max(200),
  author: z.string().max(200).optional(),
  rating: z.number().int().min(1).max(5).optional(),
  year:   z.number().int().min(1000).max(2100).optional(),
})

bookRoutes.get('/me/books', requireAuth, async (c) => {
  const books = await prisma.bookRead.findMany({
    where:   { userId: c.get('userId') },
    orderBy: { createdAt: 'desc' },
  })
  return c.json(books)
})

bookRoutes.post('/me/books', requireAuth, zValidator('json', bookSchema), async (c) => {
  const book = await prisma.bookRead.create({
    data: { ...c.req.valid('json'), userId: c.get('userId') },
  })
  return c.json(book, 201)
})

bookRoutes.patch(
  '/me/books/:id',
  requireAuth,
  zValidator('json', bookSchema.partial()),
  async (c) => {
    const book = await prisma.bookRead.findUnique({ where: { id: c.req.param('id') } })
    if (!book || book.userId !== c.get('userId')) return c.notFound()
    const updated = await prisma.bookRead.update({ where: { id: book.id }, data: c.req.valid('json') })
    return c.json(updated)
  }
)

bookRoutes.delete('/me/books/:id', requireAuth, async (c) => {
  const book = await prisma.bookRead.findUnique({ where: { id: c.req.param('id') } })
  if (!book || book.userId !== c.get('userId')) return c.notFound()
  await prisma.bookRead.delete({ where: { id: book.id } })
  return c.json({ ok: true })
})
