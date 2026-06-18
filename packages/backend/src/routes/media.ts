import { Hono } from 'hono'
import { zValidator } from '@hono/zod-validator'
import { z } from 'zod'
import { getUploadUrl } from '../lib/s3'
import { requireAuth }  from '../middleware/auth'

export const mediaRoutes = new Hono()

mediaRoutes.post(
  '/upload-url',
  requireAuth,
  zValidator('json', z.object({
    // Keep in sync with getUploadUrl in lib/s3.ts
    folder:      z.enum(['avatars', 'posters', 'story-images']),
    contentType: z.enum(['image/jpeg', 'image/png', 'image/webp']),
  })),
  async (c) => {
    const { folder, contentType } = c.req.valid('json')
    const result = await getUploadUrl(folder, contentType)
    return c.json(result)
  }
)
