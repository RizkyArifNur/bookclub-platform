import { Hono } from 'hono'
import { cors } from 'hono/cors'
import { logger } from 'hono/logger'
import { HTTPException } from 'hono/http-exception'

import { authRoutes }         from './routes/auth'
import { userRoutes }         from './routes/users'
import { bookRoutes }         from './routes/books'
import { storyRoutes }        from './routes/stories'
import { commentRoutes }      from './routes/comments'
import { highlightRoutes }    from './routes/highlights'
import { eventRoutes }        from './routes/events'
import { notificationRoutes } from './routes/notifications'
import { mediaRoutes }        from './routes/media'
import { adminRoutes }        from './routes/admin/index'

const app = new Hono().basePath('/api/v1')

app.use('*', logger())
app.use('*', cors({
  origin: (origin) => {
    const allowed = [
      process.env.MEMBER_WEB_URL ?? 'http://localhost:3000',
      process.env.ADMIN_WEB_URL  ?? 'http://localhost:3002',
    ]
    if (allowed.includes(origin ?? '')) return origin
    // Allow Cloudflare quick-tunnel origins in development for remote testing
    if (process.env.NODE_ENV === 'development' && origin?.endsWith('.trycloudflare.com')) return origin
    return null
  },
  allowHeaders:  ['Authorization', 'Content-Type'],
  allowMethods:  ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
  credentials:   true,
  maxAge:        86400,
}))

app.get('/health', (c) => c.json({ status: 'ok' }))

app.route('/auth',          authRoutes)
app.route('/users',         userRoutes)
app.route('/users',         bookRoutes)
app.route('/stories',       storyRoutes)
app.route('/stories',       commentRoutes)
app.route('/stories',       highlightRoutes)
app.route('/events',        eventRoutes)
app.route('/notifications', notificationRoutes)
app.route('/media',         mediaRoutes)
app.route('/admin',         adminRoutes)

// Global error handler
app.onError((err, c) => {
  if (err instanceof HTTPException) {
    return c.json({ error: err.message }, err.status)
  }
  console.error(err)
  return c.json({ error: 'Internal server error' }, 500)
})

export default {
  port: parseInt(process.env.PORT ?? '3001'),
  fetch: app.fetch,
}

export { app }
