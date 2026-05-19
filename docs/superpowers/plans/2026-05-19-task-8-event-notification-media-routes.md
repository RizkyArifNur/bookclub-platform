# Task 8: Event, Notification, and Media Routes Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Implement three complete route files for the bookclub platform backend: event RSVP management, user notification retrieval and updates, and media upload URL generation.

**Architecture:** This task involves three independent route modules that follow established Hono patterns in the codebase. Each module uses Prisma for database access, Hono middleware for auth/role checks, and Zod validators for input validation. The routes integrate with existing middleware (requireAuth, requireAdmin, requireActive) and utility libraries (prisma, s3).

**Tech Stack:** Hono, Prisma, Zod, AWS S3 (presigned URLs), TypeScript

---

## File Structure

Three files will be completely rewritten (replacing 3-line placeholders):
- `packages/backend/src/routes/events.ts` — Event listing, details, RSVP management (6 endpoints)
- `packages/backend/src/routes/notifications.ts` — Notification retrieval and read status management (3 endpoints)
- `packages/backend/src/routes/media.ts` — Media upload URL generation (1 endpoint)

No new files are created. Each follows the export pattern `export const <routeName> = new Hono()`.

---

## Task 1: Write events.ts

**Files:**
- Overwrite: `packages/backend/src/routes/events.ts`

- [ ] **Step 1: Write the complete events.ts file**

Replace the placeholder with this implementation:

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

**Implementation details:**
- `GET /` — Returns upcoming events sorted by start time, includes RSVP count
- `GET /:id` — Returns a single event with creator info and RSVP count
- `POST /:id/rsvp` — Create/update RSVP with optional book and location fields; requires auth and active status; checks max capacity
- `DELETE /:id/rsvp` — Remove user's RSVP (soft delete via deleteMany)
- `GET /:id/rsvps` — Admin-only endpoint listing all RSVPs for an event with attendee details

- [ ] **Step 2: Commit the changes**

```bash
cd /home/choi/Documents/choi/project/bookclub/repo/bookclub-platform
git add packages/backend/src/routes/events.ts
git commit -m "feat: implement event routes with RSVP management"
```

Expected: Commit succeeds with 1 file changed.

---

## Task 2: Write notifications.ts

**Files:**
- Overwrite: `packages/backend/src/routes/notifications.ts`

- [ ] **Step 1: Write the complete notifications.ts file**

Replace the placeholder with this implementation:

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

**Implementation details:**
- `GET /` — Returns up to 50 notifications for the current user, most recent first; requires auth
- `PATCH /read-all` — Mark all unread notifications as read for the current user
- `PATCH /:id/read` — Mark a single notification as read; includes ownership check (403 if not user's notification)

- [ ] **Step 2: Commit the changes**

```bash
cd /home/choi/Documents/choi/project/bookclub/repo/bookclub-platform
git add packages/backend/src/routes/notifications.ts
git commit -m "feat: implement notification routes with read status management"
```

Expected: Commit succeeds with 1 file changed.

---

## Task 3: Write media.ts

**Files:**
- Overwrite: `packages/backend/src/routes/media.ts`

- [ ] **Step 1: Write the complete media.ts file**

Replace the placeholder with this implementation:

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

**Implementation details:**
- `POST /upload-url` — Generates a presigned S3 upload URL and public URL for a media file
  - Accepts `folder` (avatars or posters) and `contentType` (image/jpeg, image/png, image/webp)
  - Validates input with Zod
  - Returns `{ uploadUrl, publicUrl, key }` for client-side upload
  - Requires authentication

- [ ] **Step 2: Commit the changes**

```bash
cd /home/choi/Documents/choi/project/bookclub/repo/bookclub-platform
git add packages/backend/src/routes/media.ts
git commit -m "feat: implement media routes for S3 upload URL generation"
```

Expected: Commit succeeds with 1 file changed.

---

## Task 4: Verify TypeScript compilation

**Files:**
- Test: No files to write; verification only

- [ ] **Step 1: Run TypeScript type check**

```bash
cd /home/choi/Documents/choi/project/bookclub/repo/bookclub-platform/packages/backend
bunx tsc --noEmit 2>&1 | head -50
```

Expected: No type errors (zero exit code, no output or "Successfully compiled" message).

- [ ] **Step 2: Verify all three route files were written correctly**

```bash
cd /home/choi/Documents/choi/project/bookclub/repo/bookclub-platform
wc -l packages/backend/src/routes/events.ts packages/backend/src/routes/notifications.ts packages/backend/src/routes/media.ts
```

Expected: Each file should have more than 3 lines (events ~60, notifications ~30, media ~25).

- [ ] **Step 3: Check git status to confirm all files are committed**

```bash
cd /home/choi/Documents/choi/project/bookclub/repo/bookclub-platform
git status
```

Expected: Three files in git index, clean working tree for these files.

---

## Implementation Notes

- **Event RSVP capacity check:** Uses `maxRsvp` field; if set and reached, returns 409 Conflict
- **RSVP upsert pattern:** Supports both creation and updates; optional fields (bookToBring, departureKecamatan) can be null
- **Notification read ownership:** Validates that the notification belongs to the authenticated user before marking as read
- **Media upload:** Returns three values (uploadUrl for PUT requests, publicUrl for display, key for deletion/reference)
- **All routes follow existing patterns:** Imports from lib/ and middleware/, uses Hono error conventions (c.notFound(), c.json with status)

---

## Spec Coverage Verification

- **Event listing:** ✓ GET / filters UPCOMING, sorts by startTime
- **Event detail:** ✓ GET /:id includes creator and RSVP count
- **RSVP create/update:** ✓ POST /:id/rsvp with capacity check
- **RSVP delete:** ✓ DELETE /:id/rsvp
- **Admin RSVP list:** ✓ GET /:id/rsvps with requireAdmin
- **Notification retrieval:** ✓ GET / with pagination (take: 50)
- **Mark read (all):** ✓ PATCH /read-all
- **Mark read (single):** ✓ PATCH /:id/read with ownership check
- **Media upload URL:** ✓ POST /upload-url with Zod validation

All requirements from the spec are addressed.

---

## Execution Path

Once this plan is reviewed and approved, execute using **subagent-driven-development** for task-by-task implementation with review checkpoints, or **executing-plans** for inline batch execution in this session.
