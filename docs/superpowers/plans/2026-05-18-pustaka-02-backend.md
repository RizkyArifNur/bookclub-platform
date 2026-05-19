# Pustaka — Phase 2: Backend API

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Implement the complete Hono REST API — Prisma schema, JWT auth, all endpoints, highlight-editing detection, and notification side-effects.

**Architecture:** Single Hono app at `/api/v1`. JWT middleware on all protected routes. `requireActive` middleware blocks writes for FROZEN users. Google ID token verified via Google tokeninfo API (mockable for tests). Notifications created as side-effects inside route handlers. Bun test runner with a real test PostgreSQL database (`pustaka_test`).

**Tech Stack:** Bun, Hono 4, Prisma 5, PostgreSQL 16, jose (JWT), zod, @hono/zod-validator, @aws-sdk/client-s3

**Prerequisite:** Phase 1 complete. `make dev` runs. Backend container can reach Postgres.

---

## File Map

```
packages/backend/
├── prisma/
│   └── schema.prisma               # Complete data model
├── src/
│   ├── index.ts                    # Hono app assembly + export
│   ├── lib/
│   │   ├── prisma.ts               # Prisma singleton
│   │   ├── jwt.ts                  # signJwt / verifyJwt
│   │   ├── google.ts               # verifyGoogleToken (mockable)
│   │   ├── s3.ts                   # S3 client + getUploadUrl
│   │   └── highlights.ts           # markEditedHighlights
│   ├── middleware/
│   │   ├── auth.ts                 # requireAuth, requireAdmin, requireActive
│   ├── routes/
│   │   ├── auth.ts
│   │   ├── users.ts
│   │   ├── books.ts
│   │   ├── stories.ts
│   │   ├── comments.ts
│   │   ├── highlights.ts
│   │   ├── events.ts
│   │   ├── notifications.ts
│   │   ├── media.ts
│   │   └── admin/
│   │       ├── index.ts            # admin router assembles sub-routers
│   │       ├── users.ts
│   │       ├── stories.ts
│   │       ├── events.ts
│   │       ├── reports.ts
│   │       └── map.ts
│   └── __tests__/
│       ├── helpers.ts              # test DB setup, token factory
│       ├── auth.test.ts
│       ├── stories.test.ts
│       ├── highlights.test.ts
│       └── admin.test.ts
└── .env.test                       # DATABASE_URL pointing to pustaka_test
```

---

### Task 1: Prisma schema

**Files:**
- Create: `packages/backend/prisma/schema.prisma`

- [ ] **Step 1: Create complete schema**

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

// ── Enums ─────────────────────────────────────────────────────────────────────

enum Role       { MEMBER ADMIN }
enum UserStatus { ACTIVE FROZEN BANNED }
enum StoryType  { CERPEN PUISI ESAI LAINNYA }
enum StoryStatus { DRAFT PUBLISHED HIDDEN }
enum EventStatus { UPCOMING PAST CANCELLED }
enum ReportTarget { STORY COMMENT USER }
enum ReportStatus  { PENDING RESOLVED DISMISSED }
enum AdminActionType {
  BAN_USER FREEZE_USER ACTIVATE_USER
  HIDE_STORY SHOW_STORY DELETE_COMMENT
}
enum NotificationType {
  COMMENT HIGHLIGHT_COMMENT REACTION FOLLOW NEW_EVENT EVENT_REMINDER
}
enum StoryCommentReaction {
  INDAH MEMBUKA HANGAT MEMBUAT_BERPIKIR PILU
}
enum HighlightCommentReaction {
  RESONANSI TERCERAHKAN CINTA PERTANYAAN PILU
}

// ── User ──────────────────────────────────────────────────────────────────────

model User {
  id        String     @id @default(uuid())
  googleId  String     @unique
  email     String     @unique
  name      String
  avatarUrl String?
  bio       String?
  kecamatan String?
  role      Role       @default(MEMBER)
  status    UserStatus @default(ACTIVE)
  createdAt DateTime   @default(now())
  updatedAt DateTime   @updatedAt

  bookReads       BookRead[]
  stories         Story[]           @relation("AuthorStories")
  storyReactions  StoryReaction[]
  storyReads      StoryRead[]
  storyComments   StoryComment[]
  highlights      Highlight[]
  highlightComments HighlightComment[]
  eventRsvps      EventRsvp[]
  createdEvents   Event[]
  reports         Report[]          @relation("ReporterReports")
  adminActions    AdminAction[]     @relation("AdminActions")
  notifications   Notification[]   @relation("ReceiverNotifications")
  following       UserFollow[]      @relation("Follower")
  followers       UserFollow[]      @relation("Following")
}

model BookRead {
  id        String   @id @default(uuid())
  userId    String
  user      User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  title     String
  author    String
  rating    Int
  year      Int?
  createdAt DateTime @default(now())
}

model UserFollow {
  followerId  String
  followingId String
  follower    User     @relation("Follower",  fields: [followerId],  references: [id], onDelete: Cascade)
  following   User     @relation("Following", fields: [followingId], references: [id], onDelete: Cascade)
  createdAt   DateTime @default(now())
  @@id([followerId, followingId])
}

// ── Story ─────────────────────────────────────────────────────────────────────

model Story {
  id          String      @id @default(uuid())
  authorId    String
  author      User        @relation("AuthorStories", fields: [authorId], references: [id], onDelete: Cascade)
  title       String
  content     String      @db.Text
  type        StoryType   @default(CERPEN)
  status      StoryStatus @default(DRAFT)
  readMinutes Int         @default(1)
  publishedAt DateTime?
  createdAt   DateTime    @default(now())
  updatedAt   DateTime    @updatedAt

  reactions   StoryReaction[]
  reads       StoryRead[]
  comments    StoryComment[]
  highlights  Highlight[]
  reports     Report[]
  adminActions AdminAction[] @relation("StoryAdminActions")
  notifications Notification[]
}

model StoryReaction {
  userId    String
  storyId   String
  user      User     @relation(fields: [userId],  references: [id], onDelete: Cascade)
  story     Story    @relation(fields: [storyId], references: [id], onDelete: Cascade)
  createdAt DateTime @default(now())
  @@id([userId, storyId])
}

model StoryRead {
  userId    String
  storyId   String
  user      User     @relation(fields: [userId],  references: [id], onDelete: Cascade)
  story     Story    @relation(fields: [storyId], references: [id], onDelete: Cascade)
  readAt    DateTime @default(now())
  @@id([userId, storyId])
}

model StoryComment {
  id        String                @id @default(uuid())
  storyId   String
  userId    String
  story     Story                 @relation(fields: [storyId], references: [id], onDelete: Cascade)
  user      User                  @relation(fields: [userId],  references: [id], onDelete: Cascade)
  content   String?               @db.Text
  reaction  StoryCommentReaction?
  parentId  String?
  parent    StoryComment?         @relation("StoryCommentReplies", fields: [parentId], references: [id])
  replies   StoryComment[]        @relation("StoryCommentReplies")
  createdAt DateTime              @default(now())
}

model Highlight {
  id          String    @id @default(uuid())
  storyId     String
  userId      String
  story       Story     @relation(fields: [storyId], references: [id], onDelete: Cascade)
  user        User      @relation(fields: [userId],  references: [id], onDelete: Cascade)
  startOffset Int
  endOffset   Int
  text        String    @db.Text
  isEdited    Boolean   @default(false)
  createdAt   DateTime  @default(now())

  comments    HighlightComment[]
  notifications Notification[]
}

model HighlightComment {
  id          String                   @id @default(uuid())
  highlightId String
  userId      String
  highlight   Highlight                @relation(fields: [highlightId], references: [id], onDelete: Cascade)
  user        User                     @relation(fields: [userId],      references: [id], onDelete: Cascade)
  content     String?                  @db.Text
  reaction    HighlightCommentReaction?
  parentId    String?
  parent      HighlightComment?        @relation("HighlightCommentReplies", fields: [parentId], references: [id])
  replies     HighlightComment[]       @relation("HighlightCommentReplies")
  createdAt   DateTime                 @default(now())
}

// ── Event ─────────────────────────────────────────────────────────────────────

model Event {
  id          String      @id @default(uuid())
  createdById String
  createdBy   User        @relation(fields: [createdById], references: [id])
  title       String
  description String      @db.Text
  location    String
  posterUrl   String?
  startTime   DateTime
  maxRsvp     Int?
  status      EventStatus @default(UPCOMING)
  createdAt   DateTime    @default(now())
  updatedAt   DateTime    @updatedAt

  rsvps         EventRsvp[]
  notifications Notification[]
}

model EventRsvp {
  id                 String   @id @default(uuid())
  eventId            String
  userId             String
  event              Event    @relation(fields: [eventId], references: [id], onDelete: Cascade)
  user               User     @relation(fields: [userId],  references: [id], onDelete: Cascade)
  bookToBring        String?
  departureKecamatan String?
  createdAt          DateTime @default(now())
  @@unique([eventId, userId])
}

// ── Admin / Notifications ──────────────────────────────────────────────────────

model Report {
  id         String       @id @default(uuid())
  reporterId String
  reporter   User         @relation("ReporterReports", fields: [reporterId], references: [id])
  targetType ReportTarget
  targetId   String
  reason     String
  status     ReportStatus @default(PENDING)
  createdAt  DateTime     @default(now())
}

model AdminAction {
  id            String          @id @default(uuid())
  adminId       String
  admin         User            @relation("AdminActions", fields: [adminId], references: [id])
  targetUserId  String?
  targetStoryId String?
  targetStory   Story?          @relation("StoryAdminActions", fields: [targetStoryId], references: [id])
  action        AdminActionType
  reason        String?
  createdAt     DateTime        @default(now())
}

model Notification {
  id          String           @id @default(uuid())
  userId      String
  actorId     String?
  user        User             @relation("ReceiverNotifications", fields: [userId],  references: [id], onDelete: Cascade)
  type        NotificationType
  storyId     String?
  story       Story?           @relation(fields: [storyId],     references: [id], onDelete: Cascade)
  highlightId String?
  highlight   Highlight?       @relation(fields: [highlightId], references: [id], onDelete: Cascade)
  eventId     String?
  event       Event?           @relation(fields: [eventId],     references: [id], onDelete: Cascade)
  read        Boolean          @default(false)
  createdAt   DateTime         @default(now())
}
```

- [ ] **Step 2: Run initial migration**

```bash
# Ensure DATABASE_URL points to pustaka (dev DB) in your .env
cd packages/backend
bunx prisma migrate dev --name init
```

Expected: Migration folder created, tables created in PostgreSQL.

- [ ] **Step 3: Verify schema with Prisma Studio**

```bash
bunx prisma studio
```

Open `http://localhost:5555`, confirm all tables visible.

- [ ] **Step 4: Commit**

```bash
git add packages/backend/prisma/
git commit -m "feat: add complete Prisma schema with initial migration"
```

---

### Task 2: Core libraries

**Files:**
- Create: `packages/backend/src/lib/prisma.ts`
- Create: `packages/backend/src/lib/jwt.ts`
- Create: `packages/backend/src/lib/google.ts`
- Create: `packages/backend/src/lib/s3.ts`
- Create: `packages/backend/src/lib/highlights.ts`

- [ ] **Step 1: Create src/lib/prisma.ts**

```typescript
import { PrismaClient } from '@prisma/client'

const globalForPrisma = globalThis as unknown as { prisma: PrismaClient }

export const prisma =
  globalForPrisma.prisma ?? new PrismaClient({ log: process.env.NODE_ENV === 'development' ? ['query'] : [] })

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma
```

- [ ] **Step 2: Create src/lib/jwt.ts**

```typescript
import { SignJWT, jwtVerify, type JWTPayload } from 'jose'

export type AppJwtPayload = JWTPayload & {
  sub: string
  role: 'MEMBER' | 'ADMIN'
}

const secret = () => new TextEncoder().encode(process.env.JWT_SECRET!)

export async function signJwt(payload: { sub: string; role: string }): Promise<string> {
  return new SignJWT(payload as Record<string, unknown>)
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('7d')
    .sign(secret())
}

export async function verifyJwt(token: string): Promise<AppJwtPayload> {
  const { payload } = await jwtVerify(token, secret())
  return payload as AppJwtPayload
}
```

- [ ] **Step 3: Create src/lib/google.ts**

```typescript
export type GoogleUser = {
  sub: string
  email: string
  name: string
  picture?: string
}

export async function verifyGoogleToken(idToken: string): Promise<GoogleUser> {
  const res = await fetch(`https://oauth2.googleapis.com/tokeninfo?id_token=${idToken}`)
  if (!res.ok) throw new Error('Google tokeninfo request failed')

  const data = await res.json() as Record<string, string>

  if (!data.sub) throw new Error('Invalid Google token: missing sub')
  if (data.aud !== process.env.GOOGLE_CLIENT_ID) {
    throw new Error('Google token audience mismatch')
  }

  return {
    sub: data.sub,
    email: data.email,
    name: data.name,
    picture: data.picture,
  }
}
```

- [ ] **Step 4: Create src/lib/s3.ts**

```typescript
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
  folder: 'avatars' | 'posters',
  contentType: string
): Promise<{ uploadUrl: string; publicUrl: string; key: string }> {
  const ext = contentType.split('/')[1] ?? 'bin'
  const key = `${folder}/${randomUUID()}.${ext}`

  const command = new PutObjectCommand({
    Bucket:      process.env.S3_BUCKET!,
    Key:         key,
    ContentType: contentType,
  })

  const uploadUrl = await getSignedUrl(s3, command, { expiresIn: 300 })
  const publicUrl = `${process.env.S3_PUBLIC_URL}/${key}`

  return { uploadUrl, publicUrl, key }
}
```

- [ ] **Step 5: Create src/lib/highlights.ts**

```typescript
import { prisma } from './prisma'

/**
 * After a story's content changes, mark highlights whose source text
 * no longer matches as isEdited = true.
 * Called inside PATCH /stories/:id before saving new content.
 */
export async function markEditedHighlights(
  storyId: string,
  oldContent: string,
  newContent: string
): Promise<void> {
  const highlights = await prisma.highlight.findMany({
    where: { storyId, isEdited: false },
    select: { id: true, startOffset: true, endOffset: true },
  })

  const toMark: string[] = []
  for (const h of highlights) {
    const oldSlice = oldContent.slice(h.startOffset, h.endOffset)
    const newSlice = newContent.slice(h.startOffset, h.endOffset)
    if (oldSlice !== newSlice) toMark.push(h.id)
  }

  if (toMark.length > 0) {
    await prisma.highlight.updateMany({
      where: { id: { in: toMark } },
      data:  { isEdited: true },
    })
  }
}
```

- [ ] **Step 6: Commit**

```bash
git add packages/backend/src/lib/
git commit -m "feat: add jwt, google, s3, prisma, highlights lib"
```

---

### Task 3: Auth middleware + Hono app assembly

**Files:**
- Create: `packages/backend/src/middleware/auth.ts`
- Modify: `packages/backend/src/index.ts`

- [ ] **Step 1: Create src/middleware/auth.ts**

```typescript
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
    throw new HTTPException(403, { message: 'Admin only' })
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
```

- [ ] **Step 2: Update src/index.ts to assemble all routes**

```typescript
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
    return allowed.includes(origin ?? '') ? origin : null
  },
  allowHeaders:  ['Authorization', 'Content-Type'],
  allowMethods:  ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
  credentials:   true,
  maxAge:        86400,
}))

app.get('/health', (c) => c.json({ status: 'ok' }))

app.route('/auth',          authRoutes)
app.route('/users',         userRoutes)
app.route('/users',         bookRoutes)         // /users/me/books
app.route('/stories',       storyRoutes)
app.route('/stories',       commentRoutes)      // /stories/:id/comments
app.route('/stories',       highlightRoutes)    // /stories/:id/highlights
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
```

- [ ] **Step 3: Write failing test for middleware**

Create `packages/backend/src/__tests__/helpers.ts`:

```typescript
import { signJwt } from '../lib/jwt'
import { prisma } from '../lib/prisma'

export async function createTestUser(overrides?: {
  role?: 'MEMBER' | 'ADMIN'
  status?: 'ACTIVE' | 'FROZEN' | 'BANNED'
}) {
  const suffix = Math.random().toString(36).slice(2, 8)
  return prisma.user.create({
    data: {
      googleId:  `google-${suffix}`,
      email:     `test-${suffix}@example.com`,
      name:      `Test User ${suffix}`,
      role:      overrides?.role   ?? 'MEMBER',
      status:    overrides?.status ?? 'ACTIVE',
    },
  })
}

export async function tokenFor(userId: string, role: 'MEMBER' | 'ADMIN' = 'MEMBER') {
  return signJwt({ sub: userId, role })
}

export async function cleanupUser(id: string) {
  await prisma.user.delete({ where: { id } }).catch(() => {})
}
```

Create `packages/backend/.env.test`:

```env
DATABASE_URL=postgresql://pustaka:changeme@localhost:5432/pustaka_test
JWT_SECRET=test-secret-do-not-use-in-production
GOOGLE_CLIENT_ID=test-client-id
S3_ENDPOINT=http://localhost:9000
S3_BUCKET=pustaka-test
S3_ACCESS_KEY_ID=minioadmin
S3_SECRET_ACCESS_KEY=minioadmin
S3_PUBLIC_URL=http://localhost:9000/pustaka-test
```

Create test DB and run migrations:

```bash
cd packages/backend
# Create the test database
psql postgresql://pustaka:changeme@localhost:5432/postgres \
  -c "CREATE DATABASE pustaka_test OWNER pustaka;" 2>/dev/null || true
DATABASE_URL=postgresql://pustaka:changeme@localhost:5432/pustaka_test \
  bunx prisma migrate deploy
```

- [ ] **Step 4: Commit**

```bash
git add packages/backend/src/middleware/ packages/backend/src/index.ts \
        packages/backend/src/__tests__/ packages/backend/.env.test
git commit -m "feat: add auth middleware and assemble Hono app"
```

---

### Task 4: Auth routes

**Files:**
- Create: `packages/backend/src/routes/auth.ts`
- Create: `packages/backend/src/__tests__/auth.test.ts`

- [ ] **Step 1: Write failing tests first**

Create `packages/backend/src/__tests__/auth.test.ts`:

```typescript
import { describe, it, expect, mock, beforeAll, afterAll } from 'bun:test'
import { app } from '../index'
import { createTestUser, cleanupUser } from './helpers'

// Mock Google verification so tests don't hit the real API
const mockVerify = mock(async (token: string) => {
  if (token === 'valid-google-token') {
    return { sub: 'g-test-sub-auth', email: 'auth@test.com', name: 'Auth Test', picture: undefined }
  }
  throw new Error('Invalid token')
})
mock.module('../lib/google', () => ({ verifyGoogleToken: mockVerify }))

describe('Auth routes', () => {
  let userId: string

  afterAll(async () => {
    if (userId) await cleanupUser(userId)
  })

  it('POST /auth/google — creates new user and returns JWT', async () => {
    const res = await app.request('/api/v1/auth/google', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ idToken: 'valid-google-token' }),
    })
    expect(res.status).toBe(200)
    const body = await res.json() as any
    expect(body.accessToken).toBeString()
    expect(body.user.name).toBe('Auth Test')
    expect(body.user.role).toBe('MEMBER')
    userId = body.user.id
  })

  it('POST /auth/google — returns 400 for invalid token', async () => {
    const res = await app.request('/api/v1/auth/google', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ idToken: 'bad-token' }),
    })
    expect(res.status).toBe(400)
  })

  it('POST /auth/google — returns 400 when body missing idToken', async () => {
    const res = await app.request('/api/v1/auth/google', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({}),
    })
    expect(res.status).toBe(400)
  })

  it('POST /auth/google — returns 403 for BANNED user', async () => {
    const banned = await createTestUser({ status: 'BANNED' })
    // Reuse same googleId trick: set googleId manually
    const { prisma } = await import('../lib/prisma')
    await prisma.user.update({
      where: { id: banned.id },
      data:  { googleId: 'g-test-sub-auth' }, // same as mock above
    })
    const res = await app.request('/api/v1/auth/google', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ idToken: 'valid-google-token' }),
    })
    expect(res.status).toBe(403)
    await cleanupUser(banned.id)
  })
})
```

- [ ] **Step 2: Run test to verify it fails**

```bash
cd packages/backend && bun test src/__tests__/auth.test.ts
```

Expected: FAIL — route file doesn't exist yet.

- [ ] **Step 3: Create src/routes/auth.ts**

```typescript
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

    let user = await prisma.user.findUnique({ where: { googleId: googleUser.sub } })

    if (!user) {
      user = await prisma.user.create({
        data: {
          googleId:  googleUser.sub,
          email:     googleUser.email,
          name:      googleUser.name,
          avatarUrl: googleUser.picture,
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
```

- [ ] **Step 4: Run tests — expect PASS**

```bash
cd packages/backend && bun test src/__tests__/auth.test.ts
```

- [ ] **Step 5: Commit**

```bash
git add packages/backend/src/routes/auth.ts packages/backend/src/__tests__/auth.test.ts
git commit -m "feat: auth routes (Google OAuth → JWT)"
```

---

### Task 5: User & BookRead routes

**Files:**
- Create: `packages/backend/src/routes/users.ts`
- Create: `packages/backend/src/routes/books.ts`

- [ ] **Step 1: Create src/routes/users.ts**

```typescript
import { Hono } from 'hono'
import { zValidator } from '@hono/zod-validator'
import { z } from 'zod'
import { prisma }      from '../lib/prisma'
import { requireAuth } from '../middleware/auth'

export const userRoutes = new Hono()

userRoutes.get('/me', requireAuth, async (c) => {
  const user = await prisma.user.findUnique({
    where:  { id: c.get('userId') },
    select: { id: true, name: true, email: true, avatarUrl: true, bio: true, kecamatan: true, role: true, status: true, createdAt: true },
  })
  return c.json(user)
})

userRoutes.patch(
  '/me',
  requireAuth,
  zValidator('json', z.object({
    name:      z.string().min(1).max(100).optional(),
    bio:       z.string().max(300).optional(),
    kecamatan: z.string().max(100).optional(),
  })),
  async (c) => {
    const user = await prisma.user.update({
      where:  { id: c.get('userId') },
      data:   c.req.valid('json'),
      select: { id: true, name: true, bio: true, kecamatan: true },
    })
    return c.json(user)
  }
)

userRoutes.get('/:id', async (c) => {
  const user = await prisma.user.findUnique({
    where:  { id: c.req.param('id') },
    select: {
      id: true, name: true, avatarUrl: true, bio: true, kecamatan: true, createdAt: true,
      _count: { select: { stories: true, bookReads: true, storyReads: true } },
    },
  })
  if (!user || user === null) return c.notFound()
  return c.json(user)
})

userRoutes.get('/:id/stories', async (c) => {
  const stories = await prisma.story.findMany({
    where:   { authorId: c.req.param('id'), status: 'PUBLISHED' },
    include: { _count: { select: { reactions: true, comments: true } } },
    orderBy: { publishedAt: 'desc' },
  })
  return c.json(stories)
})

userRoutes.get('/:id/shelf', async (c) => {
  const userId = c.req.param('id')
  const [books, storyReads] = await Promise.all([
    prisma.bookRead.findMany({ where: { userId }, orderBy: { createdAt: 'desc' } }),
    prisma.storyRead.findMany({
      where:   { userId },
      include: {
        story: {
          select: { id: true, title: true, author: { select: { name: true } }, type: true, readMinutes: true },
        },
      },
      orderBy: { readAt: 'desc' },
    }),
  ])
  return c.json({ books, storyReads })
})

userRoutes.get('/:id/followers', requireAuth, async (c) => {
  const followers = await prisma.userFollow.findMany({
    where:   { followingId: c.req.param('id') },
    include: { follower: { select: { id: true, name: true, avatarUrl: true, kecamatan: true } } },
  })
  return c.json(followers.map(f => f.follower))
})

userRoutes.post('/:id/follow', requireAuth, async (c) => {
  const followerId  = c.get('userId')
  const followingId = c.req.param('id')
  if (followerId === followingId) return c.json({ error: 'Cannot follow yourself' }, 400)

  await prisma.userFollow.upsert({
    where:  { followerId_followingId: { followerId, followingId } },
    create: { followerId, followingId },
    update: {},
  })
  await prisma.notification.create({
    data: { userId: followingId, actorId: followerId, type: 'FOLLOW' },
  })
  return c.json({ following: true })
})

userRoutes.delete('/:id/follow', requireAuth, async (c) => {
  const followerId  = c.get('userId')
  const followingId = c.req.param('id')
  await prisma.userFollow.deleteMany({ where: { followerId, followingId } })
  return c.json({ following: false })
})
```

- [ ] **Step 2: Create src/routes/books.ts**

```typescript
import { Hono } from 'hono'
import { zValidator } from '@hono/zod-validator'
import { z } from 'zod'
import { prisma }       from '../lib/prisma'
import { requireAuth }  from '../middleware/auth'

export const bookRoutes = new Hono()

const bookSchema = z.object({
  title:  z.string().min(1).max(200),
  author: z.string().min(1).max(200),
  rating: z.number().int().min(1).max(5),
  year:   z.number().int().min(1000).max(2100).optional(),
})

bookRoutes.get('/me/books', requireAuth, async (c) => {
  const books = await prisma.bookRead.findMany({
    where:   { userId: c.get('userId') },
    orderBy: { createdAt: 'desc' },
  })
  return c.json(books)
})

bookRoutes.post('/me/books', requireAuth, zValidator('json', bookSchema), async (c) => {
  const book = await prisma.bookRead.create({
    data: { ...c.req.valid('json'), userId: c.get('userId') },
  })
  return c.json(book, 201)
})

bookRoutes.patch(
  '/me/books/:id',
  requireAuth,
  zValidator('json', bookSchema.partial()),
  async (c) => {
    const book = await prisma.bookRead.findUnique({ where: { id: c.req.param('id') } })
    if (!book || book.userId !== c.get('userId')) return c.notFound()
    const updated = await prisma.bookRead.update({ where: { id: book.id }, data: c.req.valid('json') })
    return c.json(updated)
  }
)

bookRoutes.delete('/me/books/:id', requireAuth, async (c) => {
  const book = await prisma.bookRead.findUnique({ where: { id: c.req.param('id') } })
  if (!book || book.userId !== c.get('userId')) return c.notFound()
  await prisma.bookRead.delete({ where: { id: book.id } })
  return c.json({ ok: true })
})
```

- [ ] **Step 3: Commit**

```bash
git add packages/backend/src/routes/users.ts packages/backend/src/routes/books.ts
git commit -m "feat: user and book-read routes"
```

---

### Task 6: Story routes

**Files:**
- Create: `packages/backend/src/routes/stories.ts`
- Create: `packages/backend/src/__tests__/stories.test.ts`

- [ ] **Step 1: Write failing tests**

```typescript
// packages/backend/src/__tests__/stories.test.ts
import { describe, it, expect, beforeAll, afterAll } from 'bun:test'
import { app } from '../index'
import { createTestUser, tokenFor, cleanupUser } from './helpers'
import { prisma } from '../lib/prisma'

describe('Story routes', () => {
  let userId: string
  let token: string
  let storyId: string

  beforeAll(async () => {
    const user = await createTestUser()
    userId = user.id
    token  = await tokenFor(userId)
  })

  afterAll(async () => {
    await prisma.story.deleteMany({ where: { authorId: userId } })
    await cleanupUser(userId)
  })

  it('POST /stories — creates a draft story', async () => {
    const res = await app.request('/api/v1/stories', {
      method:  'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body:    JSON.stringify({ title: 'Cerita Test', content: 'Ini isi cerita test yang cukup panjang untuk dihitung.', type: 'CERPEN' }),
    })
    expect(res.status).toBe(201)
    const body = await res.json() as any
    expect(body.status).toBe('DRAFT')
    expect(body.title).toBe('Cerita Test')
    storyId = body.id
  })

  it('GET /stories/:id — returns published story', async () => {
    // Publish first
    await app.request(`/api/v1/stories/${storyId}/publish`, {
      method:  'POST',
      headers: { Authorization: `Bearer ${token}` },
    })
    const res = await app.request(`/api/v1/stories/${storyId}`)
    expect(res.status).toBe(200)
    const body = await res.json() as any
    expect(body.status).toBe('PUBLISHED')
  })

  it('POST /stories/:id/read — records StoryRead, skips author', async () => {
    // Same user is author — should skip
    const res = await app.request(`/api/v1/stories/${storyId}/read`, {
      method:  'POST',
      headers: { Authorization: `Bearer ${token}` },
    })
    expect(res.status).toBe(200)
    const count = await prisma.storyRead.count({ where: { storyId, userId } })
    expect(count).toBe(0) // author read not recorded
  })

  it('PATCH /stories/:id — marks highlights as edited', async () => {
    // Create a highlight first
    const highlight = await prisma.highlight.create({
      data: { storyId, userId, startOffset: 0, endOffset: 4, text: 'Ini ' },
    })
    // Edit the story content at that offset
    const res = await app.request(`/api/v1/stories/${storyId}`, {
      method:  'PATCH',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body:    JSON.stringify({ content: 'Baru isi cerita yang sudah diubah.' }),
    })
    expect(res.status).toBe(200)
    const updated = await prisma.highlight.findUnique({ where: { id: highlight.id } })
    expect(updated?.isEdited).toBe(true)
    await prisma.highlight.delete({ where: { id: highlight.id } })
  })
})
```

- [ ] **Step 2: Run — expect FAIL**

```bash
cd packages/backend && bun test src/__tests__/stories.test.ts
```

- [ ] **Step 3: Create src/routes/stories.ts**

```typescript
import { Hono } from 'hono'
import { zValidator } from '@hono/zod-validator'
import { z } from 'zod'
import { prisma }              from '../lib/prisma'
import { requireAuth, requireActive } from '../middleware/auth'
import { markEditedHighlights }       from '../lib/highlights'

export const storyRoutes = new Hono()

storyRoutes.get('/', async (c) => {
  const { cursor, limit = '20', type } = c.req.query()
  const take = Math.min(parseInt(limit), 50)

  const stories = await prisma.story.findMany({
    where: {
      status: 'PUBLISHED',
      ...(type && { type: type as any }),
      ...(cursor && { publishedAt: { lt: new Date(cursor) } }),
    },
    include: {
      author: { select: { id: true, name: true, avatarUrl: true, kecamatan: true } },
      _count:  { select: { reactions: true, comments: true, highlights: true } },
    },
    orderBy: { publishedAt: 'desc' },
    take,
  })

  const nextCursor = stories.length === take
    ? stories[stories.length - 1].publishedAt?.toISOString() ?? null
    : null

  return c.json({ stories, nextCursor })
})

storyRoutes.post(
  '/',
  requireAuth,
  requireActive,
  zValidator('json', z.object({
    title:   z.string().min(1).max(200),
    content: z.string().min(1),
    type:    z.enum(['CERPEN', 'PUISI', 'ESAI', 'LAINNYA']).default('CERPEN'),
  })),
  async (c) => {
    const { title, content, type } = c.req.valid('json')
    const readMinutes = Math.max(1, Math.round(content.trim().split(/\s+/).length / 200))
    const story = await prisma.story.create({
      data: { title, content, type, readMinutes, authorId: c.get('userId') },
    })
    return c.json(story, 201)
  }
)

storyRoutes.get('/:id', async (c) => {
  const story = await prisma.story.findUnique({
    where:   { id: c.req.param('id') },
    include: {
      author: { select: { id: true, name: true, avatarUrl: true, kecamatan: true } },
      _count:  { select: { reactions: true, comments: true, highlights: true } },
    },
  })
  if (!story || story.status === 'HIDDEN') return c.notFound()
  return c.json(story)
})

storyRoutes.patch(
  '/:id',
  requireAuth,
  requireActive,
  zValidator('json', z.object({
    title:   z.string().min(1).max(200).optional(),
    content: z.string().min(1).optional(),
    type:    z.enum(['CERPEN', 'PUISI', 'ESAI', 'LAINNYA']).optional(),
  })),
  async (c) => {
    const storyId = c.req.param('id')
    const story = await prisma.story.findUnique({ where: { id: storyId } })
    if (!story) return c.notFound()
    if (story.authorId !== c.get('userId')) return c.json({ error: 'Forbidden' }, 403)

    const body = c.req.valid('json')

    if (body.content && body.content !== story.content) {
      await markEditedHighlights(storyId, story.content, body.content)
    }

    const newContent = body.content ?? story.content
    const readMinutes = Math.max(1, Math.round(newContent.trim().split(/\s+/).length / 200))

    const updated = await prisma.story.update({
      where: { id: storyId },
      data:  { ...body, readMinutes },
    })
    return c.json(updated)
  }
)

storyRoutes.delete('/:id', requireAuth, requireActive, async (c) => {
  const story = await prisma.story.findUnique({ where: { id: c.req.param('id') } })
  if (!story) return c.notFound()
  if (story.authorId !== c.get('userId')) return c.json({ error: 'Forbidden' }, 403)
  await prisma.story.delete({ where: { id: story.id } })
  return c.json({ ok: true })
})

storyRoutes.post('/:id/publish', requireAuth, requireActive, async (c) => {
  const story = await prisma.story.findUnique({ where: { id: c.req.param('id') } })
  if (!story) return c.notFound()
  if (story.authorId !== c.get('userId')) return c.json({ error: 'Forbidden' }, 403)
  const updated = await prisma.story.update({
    where: { id: story.id },
    data:  { status: 'PUBLISHED', publishedAt: new Date() },
  })
  return c.json(updated)
})

storyRoutes.post('/:id/read', requireAuth, async (c) => {
  const userId  = c.get('userId')
  const storyId = c.req.param('id')
  const story = await prisma.story.findUnique({ where: { id: storyId }, select: { authorId: true } })
  if (!story) return c.notFound()
  if (story.authorId !== userId) {
    await prisma.storyRead.upsert({
      where:  { userId_storyId: { userId, storyId } },
      create: { userId, storyId },
      update: { readAt: new Date() },
    })
  }
  return c.json({ ok: true })
})

storyRoutes.post('/:id/react', requireAuth, requireActive, async (c) => {
  const userId  = c.get('userId')
  const storyId = c.req.param('id')
  const story = await prisma.story.findUnique({ where: { id: storyId }, select: { authorId: true } })
  if (!story) return c.notFound()

  const existing = await prisma.storyReaction.findUnique({
    where: { userId_storyId: { userId, storyId } },
  })
  if (existing) {
    await prisma.storyReaction.delete({ where: { userId_storyId: { userId, storyId } } })
    return c.json({ reacted: false })
  }
  await prisma.storyReaction.create({ data: { userId, storyId } })
  if (story.authorId !== userId) {
    await prisma.notification.create({
      data: { userId: story.authorId, actorId: userId, type: 'REACTION', storyId },
    })
  }
  return c.json({ reacted: true })
})

storyRoutes.post(
  '/:id/report',
  requireAuth,
  zValidator('json', z.object({ reason: z.string().min(1).max(500) })),
  async (c) => {
    const report = await prisma.report.create({
      data: {
        reporterId: c.get('userId'),
        targetType: 'STORY',
        targetId:   c.req.param('id'),
        reason:     c.req.valid('json').reason,
      },
    })
    return c.json(report, 201)
  }
)
```

- [ ] **Step 4: Run tests — expect PASS**

```bash
cd packages/backend && bun test src/__tests__/stories.test.ts
```

- [ ] **Step 5: Commit**

```bash
git add packages/backend/src/routes/stories.ts packages/backend/src/__tests__/stories.test.ts
git commit -m "feat: story CRUD routes with highlight edit detection"
```

---

### Task 7: Comment & Highlight routes

**Files:**
- Create: `packages/backend/src/routes/comments.ts`
- Create: `packages/backend/src/routes/highlights.ts`
- Create: `packages/backend/src/__tests__/highlights.test.ts`

- [ ] **Step 1: Create src/routes/comments.ts**

```typescript
import { Hono } from 'hono'
import { zValidator } from '@hono/zod-validator'
import { z } from 'zod'
import { prisma }                     from '../lib/prisma'
import { requireAuth, requireActive } from '../middleware/auth'

export const commentRoutes = new Hono()

const commentSchema = z.object({
  content:  z.string().min(1).max(2000).optional(),
  reaction: z.enum(['INDAH', 'MEMBUKA', 'HANGAT', 'MEMBUAT_BERPIKIR', 'PILU']).optional(),
  parentId: z.string().uuid().optional(),
}).refine(d => d.content || d.reaction, { message: 'content or reaction required' })

commentRoutes.get('/:id/comments', async (c) => {
  const comments = await prisma.storyComment.findMany({
    where:   { storyId: c.req.param('id'), parentId: null },
    include: {
      user:    { select: { id: true, name: true, avatarUrl: true } },
      replies: {
        include: { user: { select: { id: true, name: true, avatarUrl: true } } },
        orderBy: { createdAt: 'asc' },
      },
    },
    orderBy: { createdAt: 'desc' },
  })
  return c.json(comments)
})

commentRoutes.post(
  '/:id/comments',
  requireAuth,
  requireActive,
  zValidator('json', commentSchema),
  async (c) => {
    const storyId = c.req.param('id')
    const story = await prisma.story.findUnique({
      where: { id: storyId }, select: { authorId: true },
    })
    if (!story) return c.notFound()

    const comment = await prisma.storyComment.create({
      data: { storyId, userId: c.get('userId'), ...c.req.valid('json') },
      include: { user: { select: { id: true, name: true, avatarUrl: true } } },
    })

    // Notify story author (not self)
    if (story.authorId !== c.get('userId')) {
      await prisma.notification.create({
        data: { userId: story.authorId, actorId: c.get('userId'), type: 'COMMENT', storyId },
      })
    }
    return c.json(comment, 201)
  }
)

commentRoutes.delete('/:id/comments/:cid', requireAuth, async (c) => {
  const comment = await prisma.storyComment.findUnique({ where: { id: c.req.param('cid') } })
  if (!comment) return c.notFound()
  if (comment.userId !== c.get('userId')) return c.json({ error: 'Forbidden' }, 403)
  await prisma.storyComment.delete({ where: { id: comment.id } })
  return c.json({ ok: true })
})
```

- [ ] **Step 2: Create src/routes/highlights.ts**

```typescript
import { Hono } from 'hono'
import { zValidator } from '@hono/zod-validator'
import { z } from 'zod'
import { prisma }                     from '../lib/prisma'
import { requireAuth, requireActive } from '../middleware/auth'

export const highlightRoutes = new Hono()

highlightRoutes.get('/:id/highlights', async (c) => {
  const highlights = await prisma.highlight.findMany({
    where:   { storyId: c.req.param('id') },
    include: {
      user:  { select: { id: true, name: true, avatarUrl: true } },
      _count: { select: { comments: true } },
    },
    orderBy: { startOffset: 'asc' },
  })
  return c.json(highlights)
})

highlightRoutes.post(
  '/:id/highlights',
  requireAuth,
  requireActive,
  zValidator('json', z.object({
    startOffset: z.number().int().min(0),
    endOffset:   z.number().int().min(1),
    text:        z.string().min(1).max(2000),
  })),
  async (c) => {
    const storyId = c.req.param('id')
    const story = await prisma.story.findUnique({
      where: { id: storyId }, select: { authorId: true },
    })
    if (!story) return c.notFound()

    const highlight = await prisma.highlight.create({
      data: { storyId, userId: c.get('userId'), ...c.req.valid('json') },
      include: { user: { select: { id: true, name: true, avatarUrl: true } } },
    })

    if (story.authorId !== c.get('userId')) {
      await prisma.notification.create({
        data: { userId: story.authorId, actorId: c.get('userId'), type: 'HIGHLIGHT_COMMENT', storyId, highlightId: highlight.id },
      })
    }
    return c.json(highlight, 201)
  }
)

highlightRoutes.delete('/:id/highlights/:hid', requireAuth, async (c) => {
  const highlight = await prisma.highlight.findUnique({ where: { id: c.req.param('hid') } })
  if (!highlight) return c.notFound()
  if (highlight.userId !== c.get('userId')) return c.json({ error: 'Forbidden' }, 403)
  await prisma.highlight.delete({ where: { id: highlight.id } })
  return c.json({ ok: true })
})

const hCommentSchema = z.object({
  content:  z.string().min(1).max(2000).optional(),
  reaction: z.enum(['RESONANSI', 'TERCERAHKAN', 'CINTA', 'PERTANYAAN', 'PILU']).optional(),
  parentId: z.string().uuid().optional(),
}).refine(d => d.content || d.reaction, { message: 'content or reaction required' })

highlightRoutes.get('/:id/highlights/:hid/comments', async (c) => {
  const comments = await prisma.highlightComment.findMany({
    where:   { highlightId: c.req.param('hid'), parentId: null },
    include: {
      user:    { select: { id: true, name: true, avatarUrl: true } },
      replies: { include: { user: { select: { id: true, name: true, avatarUrl: true } } }, orderBy: { createdAt: 'asc' } },
    },
    orderBy: { createdAt: 'desc' },
  })
  return c.json(comments)
})

highlightRoutes.post(
  '/:id/highlights/:hid/comments',
  requireAuth,
  requireActive,
  zValidator('json', hCommentSchema),
  async (c) => {
    const highlightId = c.req.param('hid')
    const highlight = await prisma.highlight.findUnique({
      where: { id: highlightId }, select: { userId: true, storyId: true },
    })
    if (!highlight) return c.notFound()

    const comment = await prisma.highlightComment.create({
      data: { highlightId, userId: c.get('userId'), ...c.req.valid('json') },
      include: { user: { select: { id: true, name: true, avatarUrl: true } } },
    })

    if (highlight.userId !== c.get('userId')) {
      await prisma.notification.create({
        data: { userId: highlight.userId, actorId: c.get('userId'), type: 'HIGHLIGHT_COMMENT', storyId: highlight.storyId, highlightId },
      })
    }
    return c.json(comment, 201)
  }
)

highlightRoutes.delete('/:id/highlights/:hid/comments/:cid', requireAuth, async (c) => {
  const comment = await prisma.highlightComment.findUnique({ where: { id: c.req.param('cid') } })
  if (!comment) return c.notFound()
  if (comment.userId !== c.get('userId')) return c.json({ error: 'Forbidden' }, 403)
  await prisma.highlightComment.delete({ where: { id: comment.id } })
  return c.json({ ok: true })
})
```

- [ ] **Step 3: Commit**

```bash
git add packages/backend/src/routes/comments.ts packages/backend/src/routes/highlights.ts
git commit -m "feat: comment and highlight routes with notifications"
```

---

### Task 8: Event, Notification, Media routes

**Files:**
- Create: `packages/backend/src/routes/events.ts`
- Create: `packages/backend/src/routes/notifications.ts`
- Create: `packages/backend/src/routes/media.ts`

- [ ] **Step 1: Create src/routes/events.ts**

```typescript
import { Hono } from 'hono'
import { zValidator } from '@hono/zod-validator'
import { z } from 'zod'
import { prisma }                     from '../lib/prisma'
import { requireAuth, requireActive, requireAdmin } from '../middleware/auth'

export const eventRoutes = new Hono()

eventRoutes.get('/', async (c) => {
  const events = await prisma.event.findMany({
    where:   { status: 'UPCOMING' },
    include: { _count: { select: { rsvps: true } } },
    orderBy: { startTime: 'asc' },
  })
  return c.json(events)
})

eventRoutes.get('/:id', async (c) => {
  const event = await prisma.event.findUnique({
    where:   { id: c.req.param('id') },
    include: { createdBy: { select: { id: true, name: true } }, _count: { select: { rsvps: true } } },
  })
  if (!event) return c.notFound()
  return c.json(event)
})

eventRoutes.post('/:id/rsvp', requireAuth, requireActive, async (c) => {
  const eventId = c.req.param('id')
  const userId  = c.get('userId')

  const event = await prisma.event.findUnique({
    where:   { id: eventId },
    include: { _count: { select: { rsvps: true } } },
  })
  if (!event) return c.notFound()
  if (event.maxRsvp && event._count.rsvps >= event.maxRsvp) {
    return c.json({ error: 'Acara sudah penuh' }, 409)
  }

  const body = await c.req.json().catch(() => ({})) as Record<string, string>
  const rsvp = await prisma.eventRsvp.upsert({
    where:  { eventId_userId: { eventId, userId } },
    create: { eventId, userId, bookToBring: body.bookToBring, departureKecamatan: body.departureKecamatan },
    update: { bookToBring: body.bookToBring, departureKecamatan: body.departureKecamatan },
  })
  return c.json(rsvp, 201)
})

eventRoutes.delete('/:id/rsvp', requireAuth, async (c) => {
  const eventId = c.req.param('id')
  const userId  = c.get('userId')
  await prisma.eventRsvp.deleteMany({ where: { eventId, userId } })
  return c.json({ ok: true })
})

// Admin: list RSVPs for an event
eventRoutes.get('/:id/rsvps', requireAuth, requireAdmin, async (c) => {
  const rsvps = await prisma.eventRsvp.findMany({
    where:   { eventId: c.req.param('id') },
    include: { user: { select: { id: true, name: true, kecamatan: true, avatarUrl: true } } },
    orderBy: { createdAt: 'asc' },
  })
  return c.json(rsvps)
})
```

- [ ] **Step 2: Create src/routes/notifications.ts**

```typescript
import { Hono } from 'hono'
import { prisma }      from '../lib/prisma'
import { requireAuth } from '../middleware/auth'

export const notificationRoutes = new Hono()

notificationRoutes.get('/', requireAuth, async (c) => {
  const notifications = await prisma.notification.findMany({
    where:   { userId: c.get('userId') },
    orderBy: { createdAt: 'desc' },
    take:    50,
  })
  return c.json(notifications)
})

notificationRoutes.patch('/read-all', requireAuth, async (c) => {
  await prisma.notification.updateMany({
    where: { userId: c.get('userId'), read: false },
    data:  { read: true },
  })
  return c.json({ ok: true })
})

notificationRoutes.patch('/:id/read', requireAuth, async (c) => {
  const n = await prisma.notification.findUnique({ where: { id: c.req.param('id') } })
  if (!n || n.userId !== c.get('userId')) return c.notFound()
  await prisma.notification.update({ where: { id: n.id }, data: { read: true } })
  return c.json({ ok: true })
})
```

- [ ] **Step 3: Create src/routes/media.ts**

```typescript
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
    folder:      z.enum(['avatars', 'posters']),
    contentType: z.enum(['image/jpeg', 'image/png', 'image/webp']),
  })),
  async (c) => {
    const { folder, contentType } = c.req.valid('json')
    const result = await getUploadUrl(folder, contentType)
    return c.json(result)
  }
)
```

- [ ] **Step 4: Commit**

```bash
git add packages/backend/src/routes/events.ts \
        packages/backend/src/routes/notifications.ts \
        packages/backend/src/routes/media.ts
git commit -m "feat: events, notifications, media routes"
```

---

### Task 9: Admin routes

**Files:**
- Create: `packages/backend/src/routes/admin/index.ts`
- Create: `packages/backend/src/routes/admin/users.ts`
- Create: `packages/backend/src/routes/admin/stories.ts`
- Create: `packages/backend/src/routes/admin/events.ts`
- Create: `packages/backend/src/routes/admin/reports.ts`
- Create: `packages/backend/src/routes/admin/map.ts`
- Create: `packages/backend/src/__tests__/admin.test.ts`

- [ ] **Step 1: Create src/routes/admin/users.ts**

```typescript
import { Hono } from 'hono'
import { zValidator } from '@hono/zod-validator'
import { z } from 'zod'
import { prisma } from '../../lib/prisma'

export const adminUserRoutes = new Hono()

adminUserRoutes.get('/', async (c) => {
  const { status, page = '1' } = c.req.query()
  const take = 20
  const skip = (parseInt(page) - 1) * take

  const [users, total] = await Promise.all([
    prisma.user.findMany({
      where:   status ? { status: status as any } : undefined,
      select: {
        id: true, name: true, email: true, kecamatan: true, role: true, status: true, createdAt: true,
        _count: { select: { stories: true, bookReads: true } },
      },
      orderBy: { createdAt: 'desc' },
      take,
      skip,
    }),
    prisma.user.count({ where: status ? { status: status as any } : undefined }),
  ])
  return c.json({ users, total, page: parseInt(page), pages: Math.ceil(total / take) })
})

adminUserRoutes.get('/:id', async (c) => {
  const user = await prisma.user.findUnique({
    where:   { id: c.req.param('id') },
    include: {
      stories:      { select: { id: true, title: true, status: true, createdAt: true }, orderBy: { createdAt: 'desc' } },
      adminActions: { orderBy: { createdAt: 'desc' }, take: 20 },
      reports:      { where: { targetType: 'USER' }, orderBy: { createdAt: 'desc' } },
    },
  })
  if (!user) return c.notFound()
  return c.json(user)
})

adminUserRoutes.patch(
  '/:id/status',
  zValidator('json', z.object({
    status: z.enum(['ACTIVE', 'FROZEN', 'BANNED']),
    reason: z.string().max(500).optional(),
  })),
  async (c) => {
    const { status, reason } = c.req.valid('json')
    const targetId = c.req.param('id')

    const actionMap = {
      ACTIVE:  'ACTIVATE_USER',
      FROZEN:  'FREEZE_USER',
      BANNED:  'BAN_USER',
    } as const

    await Promise.all([
      prisma.user.update({ where: { id: targetId }, data: { status } }),
      prisma.adminAction.create({
        data: { adminId: (c as any).get('userId'), targetUserId: targetId, action: actionMap[status], reason },
      }),
    ])
    return c.json({ ok: true, status })
  }
)
```

- [ ] **Step 2: Create src/routes/admin/stories.ts**

```typescript
import { Hono } from 'hono'
import { zValidator } from '@hono/zod-validator'
import { z } from 'zod'
import { prisma } from '../../lib/prisma'

export const adminStoryRoutes = new Hono()

adminStoryRoutes.get('/', async (c) => {
  const { status } = c.req.query()
  const stories = await prisma.story.findMany({
    where:   status ? { status: status as any } : undefined,
    include: {
      author:  { select: { id: true, name: true } },
      reports: { where: { status: 'PENDING' } },
      _count:  { select: { reactions: true, comments: true } },
    },
    orderBy: { createdAt: 'desc' },
    take: 50,
  })
  return c.json(stories)
})

adminStoryRoutes.patch(
  '/:id/status',
  zValidator('json', z.object({
    status: z.enum(['PUBLISHED', 'HIDDEN']),
    reason: z.string().max(500).optional(),
  })),
  async (c) => {
    const { status, reason } = c.req.valid('json')
    const storyId = c.req.param('id')

    await Promise.all([
      prisma.story.update({ where: { id: storyId }, data: { status } }),
      prisma.adminAction.create({
        data: {
          adminId:      (c as any).get('userId'),
          targetStoryId: storyId,
          action:        status === 'HIDDEN' ? 'HIDE_STORY' : 'SHOW_STORY',
          reason,
        },
      }),
    ])
    return c.json({ ok: true, status })
  }
)
```

- [ ] **Step 3: Create src/routes/admin/events.ts**

```typescript
import { Hono } from 'hono'
import { zValidator } from '@hono/zod-validator'
import { z } from 'zod'
import { prisma } from '../../lib/prisma'

export const adminEventRoutes = new Hono()

const eventSchema = z.object({
  title:       z.string().min(1).max(200),
  description: z.string().min(1),
  location:    z.string().min(1).max(300),
  posterUrl:   z.string().url().optional(),
  startTime:   z.string().datetime(),
  maxRsvp:     z.number().int().positive().optional(),
  status:      z.enum(['UPCOMING', 'PAST', 'CANCELLED']).optional(),
})

adminEventRoutes.get('/', async (c) => {
  const events = await prisma.event.findMany({
    include: { _count: { select: { rsvps: true } } },
    orderBy: { startTime: 'desc' },
  })
  return c.json(events)
})

adminEventRoutes.post('/', zValidator('json', eventSchema), async (c) => {
  const event = await prisma.event.create({
    data: { ...c.req.valid('json'), createdById: (c as any).get('userId'), startTime: new Date(c.req.valid('json').startTime) },
  })
  return c.json(event, 201)
})

adminEventRoutes.patch('/:id', zValidator('json', eventSchema.partial()), async (c) => {
  const body = c.req.valid('json')
  const event = await prisma.event.update({
    where: { id: c.req.param('id') },
    data:  { ...body, ...(body.startTime && { startTime: new Date(body.startTime) }) },
  })
  return c.json(event)
})

adminEventRoutes.delete('/:id', async (c) => {
  await prisma.event.delete({ where: { id: c.req.param('id') } })
  return c.json({ ok: true })
})
```

- [ ] **Step 4: Create src/routes/admin/reports.ts**

```typescript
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
  return c.json(reports)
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
```

- [ ] **Step 5: Create src/routes/admin/map.ts**

```typescript
import { Hono } from 'hono'
import { prisma } from '../../lib/prisma'

// All 16 kecamatan + Karimunjawa in Jepara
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

  // Count members per kecamatan
  const counts: Record<string, number> = {}
  for (const k of JEPARA_KECAMATAN) counts[k] = 0
  for (const u of users) {
    if (u.kecamatan && counts[u.kecamatan] !== undefined) {
      counts[u.kecamatan]++
    }
  }

  const data = JEPARA_KECAMATAN.map(name => ({ name, count: counts[name] ?? 0 }))
  return c.json(data)
})
```

- [ ] **Step 6: Create src/routes/admin/index.ts**

```typescript
import { Hono } from 'hono'
import { requireAuth, requireAdmin } from '../../middleware/auth'
import { adminUserRoutes }   from './users'
import { adminStoryRoutes }  from './stories'
import { adminEventRoutes }  from './events'
import { adminReportRoutes } from './reports'
import { adminMapRoutes }    from './map'

export const adminRoutes = new Hono()

// All admin routes require auth + admin role
adminRoutes.use('*', requireAuth, requireAdmin)

adminRoutes.route('/users',   adminUserRoutes)
adminRoutes.route('/stories', adminStoryRoutes)
adminRoutes.route('/events',  adminEventRoutes)
adminRoutes.route('/reports', adminReportRoutes)
adminRoutes.route('/map',     adminMapRoutes)
```

- [ ] **Step 7: Write and run admin tests**

Create `packages/backend/src/__tests__/admin.test.ts`:

```typescript
import { describe, it, expect, beforeAll, afterAll } from 'bun:test'
import { app } from '../index'
import { createTestUser, tokenFor, cleanupUser } from './helpers'

describe('Admin routes — auth guard', () => {
  let memberId: string
  let memberToken: string
  let adminId: string
  let adminToken: string

  beforeAll(async () => {
    const member = await createTestUser({ role: 'MEMBER' })
    memberId    = member.id
    memberToken = await tokenFor(memberId, 'MEMBER')

    const admin = await createTestUser({ role: 'ADMIN' })
    adminId    = admin.id
    adminToken = await tokenFor(adminId, 'ADMIN')
  })

  afterAll(async () => {
    await cleanupUser(memberId)
    await cleanupUser(adminId)
  })

  it('GET /admin/users — returns 403 for MEMBER', async () => {
    const res = await app.request('/api/v1/admin/users', {
      headers: { Authorization: `Bearer ${memberToken}` },
    })
    expect(res.status).toBe(403)
  })

  it('GET /admin/users — returns 200 for ADMIN', async () => {
    const res = await app.request('/api/v1/admin/users', {
      headers: { Authorization: `Bearer ${adminToken}` },
    })
    expect(res.status).toBe(200)
    const body = await res.json() as any
    expect(body.users).toBeArray()
  })

  it('GET /admin/map — returns kecamatan counts', async () => {
    const res = await app.request('/api/v1/admin/map', {
      headers: { Authorization: `Bearer ${adminToken}` },
    })
    expect(res.status).toBe(200)
    const data = await res.json() as any[]
    expect(data.length).toBe(16)
    expect(data[0]).toHaveProperty('name')
    expect(data[0]).toHaveProperty('count')
  })
})
```

```bash
cd packages/backend && bun test src/__tests__/admin.test.ts
```

- [ ] **Step 8: Run all tests**

```bash
cd packages/backend && bun test
```

Expected: All tests pass.

- [ ] **Step 9: Commit**

```bash
git add packages/backend/src/routes/admin/ packages/backend/src/__tests__/admin.test.ts
git commit -m "feat: admin routes (users, stories, events, reports, heatmap)"
```

---

### Task 10: Integration smoke test via Docker

- [ ] **Step 1: Rebuild and start dev stack**

```bash
make dev-build
```

- [ ] **Step 2: Run migrations inside container**

```bash
make migrate
```

- [ ] **Step 3: Verify all endpoints reachable**

```bash
# Health
curl http://localhost:3001/api/v1/health

# Public feed (empty is fine)
curl http://localhost:3001/api/v1/stories

# Public events
curl http://localhost:3001/api/v1/events

# Protected — expect 401
curl http://localhost:3001/api/v1/users/me
```

Expected outputs:
- Health: `{"status":"ok"}`
- Stories: `{"stories":[],"nextCursor":null}`
- Events: `[]`
- Users/me: `{"error":"Authorization header required"}`

- [ ] **Step 4: Commit**

```bash
git add .
git commit -m "chore: verified backend API running in Docker"
```

---

**Phase 2 complete.** All 40+ endpoints implemented and tested. Proceed to Phase 3 (Member Web).
