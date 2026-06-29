import { Hono } from 'hono'
import { prisma } from '../../lib/prisma'

const JEPARA_KECAMATAN = [
  'Jepara', 'Tahunan', 'Mlonggo', 'Bangsri', 'Kembang',
  'Keling', 'Donorojo', 'Pakis Aji', 'Batealit', 'Pecangaan',
  'Kalinyamatan', 'Welahan', 'Mayong', 'Nalumsari', 'Kedung',
  'Karimunjawa',
]

export const adminMapRoutes = new Hono()

adminMapRoutes.get('/', async (c) => {
  const users = await prisma.user.findMany({
    where:  { kecamatan: { not: null } },
    select: { kecamatan: true },
  })

  const counts: Record<string, number> = {}
  for (const k of JEPARA_KECAMATAN) counts[k] = 0
  for (const u of users) {
    if (u.kecamatan && counts[u.kecamatan] !== undefined) {
      counts[u.kecamatan]++
    }
  }

  const data = JEPARA_KECAMATAN.map(name => ({ kecamatan: name, count: counts[name] ?? 0 }))
  return c.json(data)
})
