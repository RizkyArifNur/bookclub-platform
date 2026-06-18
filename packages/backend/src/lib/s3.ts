import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3'
import { getSignedUrl } from '@aws-sdk/s3-request-presigner'
import { randomUUID } from 'crypto'

export const s3 = new S3Client({
  region: 'auto',
  endpoint: process.env.S3_ENDPOINT!,
  credentials: {
    accessKeyId:     process.env.S3_ACCESS_KEY_ID!,
    secretAccessKey: process.env.S3_SECRET_ACCESS_KEY!,
  },
  // MinIO requires path-style; R2 does not
  forcePathStyle: (process.env.S3_ENDPOINT ?? '').includes('minio'),
})

export async function getUploadUrl(
  // Keep in sync with the Zod enum in routes/media.ts
  folder: 'avatars' | 'posters' | 'story-images',
  contentType: string
): Promise<{ uploadUrl: string; publicUrl: string; key: string }> {
  const ext = contentType.split('/')[1] ?? 'bin'
  const key = `${folder}/${randomUUID()}.${ext}`

  const command = new PutObjectCommand({
    Bucket:      process.env.S3_BUCKET!,
    Key:         key,
    ContentType: contentType,
  })

  const rawUrl    = await getSignedUrl(s3, command, { expiresIn: 300 })
  const uploadUrl = process.env.S3_PRESIGN_BASE
    ? rawUrl.replace(process.env.S3_ENDPOINT!, process.env.S3_PRESIGN_BASE)
    : rawUrl
  const publicUrl = `${process.env.S3_PUBLIC_URL}/${key}`

  return { uploadUrl, publicUrl, key }
}
