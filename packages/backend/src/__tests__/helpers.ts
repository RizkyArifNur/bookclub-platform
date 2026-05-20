import { signJwt } from '../lib/jwt'
import { prisma } from '../lib/prisma'

export async function createTestUser(overrides?: {
  role?: 'MEMBER' | 'ADMIN'
  status?: 'ACTIVE' | 'FROZEN' | 'BANNED'
}) {
  const suffix = Math.random().toString(36).slice(2, 8)
  return prisma.user.create({
    data: {
      firebaseUid: `firebase-${suffix}`,
      email:       `test-${suffix}@example.com`,
      name:        `Test User ${suffix}`,
      role:        overrides?.role   ?? 'MEMBER',
      status:      overrides?.status ?? 'ACTIVE',
    },
  })
}

export async function tokenFor(userId: string, role: 'MEMBER' | 'ADMIN' = 'MEMBER') {
  return signJwt({ sub: userId, role })
}

export async function cleanupUser(id: string) {
  await prisma.user.delete({ where: { id } }).catch(() => {})
}
