import { Hono } from 'hono'
import { zValidator } from '@hono/zod-validator'
import { z } from 'zod'
import { prisma } from '../../lib/prisma'

export const adminReportRoutes = new Hono()

adminReportRoutes.get('/', async (c) => {
  const { status = 'PENDING' } = c.req.query()
  const reports = await prisma.report.findMany({
    where:   { status: status as any },
    include: { reporter: { select: { id: true, name: true } } },
    orderBy: { createdAt: 'desc' },
  })
  return c.json({ reports, total: reports.length })
})

adminReportRoutes.patch(
  '/:id',
  zValidator('json', z.object({ status: z.enum(['RESOLVED', 'DISMISSED']) })),
  async (c) => {
    const report = await prisma.report.update({
      where: { id: c.req.param('id') },
      data:  { status: c.req.valid('json').status },
    })
    return c.json(report)
  }
)
