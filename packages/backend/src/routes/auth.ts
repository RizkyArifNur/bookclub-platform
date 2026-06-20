import { Hono } from 'hono'
import { zValidator } from '@hono/zod-validator'
import { z } from 'zod'
import { prisma }              from '../lib/prisma'
import { firebaseAuth }        from '../lib/firebase'
import { signJwt }             from '../lib/jwt'
import { requireAuth }         from '../middleware/auth'
import { isAllowedAdminEmail } from '../lib/admin-allowlist'

export const authRoutes = new Hono()

authRoutes.post(
  '/firebase',
  zValidator('json', z.object({ idToken: z.string().min(1) })),
  async (c) => {
    const { idToken } = c.req.valid('json')

    let decoded
    try {
      decoded = await firebaseAuth.verifyIdToken(idToken)
    } catch {
      return c.json({ error: 'Invalid Firebase token' }, 400)
    }

    if (!decoded.email) {
      return c.json({ error: 'Sign-in provider must supply an email address' }, 400)
    }

    let user = await prisma.user.findUnique({ where: { firebaseUid: decoded.uid } })

    if (!user) {
      user = await prisma.user.create({
        data: {
          firebaseUid: decoded.uid,
          email:       decoded.email,
          name:        (decoded.name as string | undefined) ?? decoded.email,
          avatarUrl:   decoded.picture ?? null,
        },
      })
    }

    if (user.status === 'BANNED') {
      return c.json({ error: 'Akun kamu telah dibanned' }, 403)
    }

    const accessToken = await signJwt({ sub: user.id, role: user.role })
    return c.json({ accessToken, user: { id: user.id, name: user.name, role: user.role, status: user.status } })
  }
)

authRoutes.post(
  '/firebase/admin',
  zValidator('json', z.object({ idToken: z.string().min(1) })),
  async (c) => {
    const { idToken } = c.req.valid('json')

    let decoded
    try {
      decoded = await firebaseAuth.verifyIdToken(idToken)
    } catch {
      return c.json({ error: 'Invalid Firebase token' }, 400)
    }

    if (!decoded.email) {
      return c.json({ error: 'Sign-in provider must supply an email address' }, 400)
    }

    if (!isAllowedAdminEmail(decoded.email)) {
      return c.json({ error: 'Email ini tidak terdaftar sebagai admin' }, 403)
    }

    let user = await prisma.user.findUnique({ where: { firebaseUid: decoded.uid } })

    if (!user) {
      user = await prisma.user.create({
        data: {
          firebaseUid: decoded.uid,
          email:       decoded.email,
          name:        (decoded.name as string | undefined) ?? decoded.email,
          avatarUrl:   decoded.picture ?? null,
          role:        'ADMIN',
        },
      })
    } else if (user.role !== 'ADMIN') {
      user = await prisma.user.update({ where: { id: user.id }, data: { role: 'ADMIN' } })
    }

    if (user.status === 'BANNED') {
      return c.json({ error: 'Akun kamu telah dibanned' }, 403)
    }

    const accessToken = await signJwt({ sub: user.id, role: user.role })
    return c.json({ accessToken, user: { id: user.id, name: user.name, role: user.role, status: user.status } })
  }
)

authRoutes.post('/refresh', requireAuth, async (c) => {
  const accessToken = await signJwt({ sub: c.get('userId'), role: c.get('role') })
  return c.json({ accessToken })
})

authRoutes.delete('/logout', requireAuth, (c) => c.json({ ok: true }))
