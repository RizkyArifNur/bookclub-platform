import { Hono } from 'hono'
import { logger } from 'hono/logger'

const app = new Hono().basePath('/api/v1')

app.use('*', logger())
app.get('/health', (c) => c.json({ status: 'ok', service: 'pustaka-backend' }))

export default {
  port: parseInt(process.env.PORT ?? '3001'),
  fetch: app.fetch,
}

export { app }
