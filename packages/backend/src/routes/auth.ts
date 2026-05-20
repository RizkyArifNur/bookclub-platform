import { Hono } from 'hono'
import { zValidator } from '@hono/zod-validator'
import { z } from 'zod'
import { prisma }           from '../lib/prisma'
import { verifyGoogleToken } from '../lib/google'
import { signJwt }          from '../lib/jwt'
import { requireAuth }      from '../middleware/auth'

export const authRoutes = new Hono()

authRoutes.post(
  '/google',
  zValidator('json', z.object({ idToken: z.string().min(1) })),
  async (c) => {
    const { idToken } = c.req.valid('json')

    let googleUser
    try {
      googleUser = await verifyGoogleToken(idToken)
    } catch {
      return c.json({ error: 'Invalid Google token' }, 400)
    }

    let user = await prisma.user.findUnique({ where: { firebaseUid: googleUser.sub } })

    if (!user) {
      user = await prisma.user.create({
        data: {
          firebaseUid: googleUser.sub,
          email:       googleUser.email,
          name:        googleUser.name,
          avatarUrl:   googleUser.picture,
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

authRoutes.post('/refresh', requireAuth, async (c) => {
  const accessToken = await signJwt({ sub: c.get('userId'), role: c.get('role') })
  return c.json({ accessToken })
})

authRoutes.delete('/logout', requireAuth, (c) => c.json({ ok: true }))
