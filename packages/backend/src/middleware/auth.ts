import { createMiddleware } from 'hono/factory'
import { HTTPException } from 'hono/http-exception'
import { verifyJwt } from '../lib/jwt'
import { prisma } from '../lib/prisma'

type AuthVars = {
  Variables: {
    userId: string
    role: 'MEMBER' | 'ADMIN'
    userStatus: 'ACTIVE' | 'FROZEN' | 'BANNED'
  }
}

export const requireAuth = createMiddleware<AuthVars>(async (c, next) => {
  const auth = c.req.header('Authorization')
  if (!auth?.startsWith('Bearer ')) {
    throw new HTTPException(401, { message: 'Authorization header required' })
  }

  let payload
  try {
    payload = await verifyJwt(auth.slice(7))
  } catch {
    throw new HTTPException(401, { message: 'Invalid or expired token' })
  }

  const user = await prisma.user.findUnique({
    where:  { id: payload.sub },
    select: { id: true, role: true, status: true },
  })
  if (!user || user.status === 'BANNED') {
    throw new HTTPException(403, { message: 'Forbidden' })
  }

  c.set('userId',     user.id)
  c.set('role',       user.role)
  c.set('userStatus', user.status)
  await next()
})

export const requireAdmin = createMiddleware<AuthVars>(async (c, next) => {
  if (c.get('role') !== 'ADMIN') {
    throw new HTTPException(403, { message: 'Admin access required' })
  }
  await next()
})

// Blocks write operations for FROZEN users
export const requireActive = createMiddleware<AuthVars>(async (c, next) => {
  if (c.get('userStatus') === 'FROZEN') {
    throw new HTTPException(403, { message: 'Akun kamu sedang dibekukan sementara' })
  }
  await next()
})

// Sets userId/role if a valid token is present, but does not reject unauthenticated requests
export const optionalAuth = createMiddleware(async (c, next) => {
  const auth = c.req.header('Authorization')
  if (auth?.startsWith('Bearer ')) {
    try {
      const payload = await verifyJwt(auth.slice(7))
      const user = await prisma.user.findUnique({
        where:  { id: payload.sub },
        select: { id: true, role: true, status: true },
      })
      if (user && user.status !== 'BANNED') {
        c.set('userId',     user.id)
        c.set('role',       user.role)
        c.set('userStatus', user.status)
      }
    } catch {
      // ignore invalid/expired token — treat as unauthenticated
    }
  }
  await next()
})
