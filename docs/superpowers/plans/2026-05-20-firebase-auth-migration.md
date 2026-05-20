# Firebase Auth Migration Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace Google Sign-In Identity Services (GSI) + manual tokeninfo verification with Firebase Authentication across backend and both frontends.

**Architecture:** Frontend uses `firebase/auth` SDK (`signInWithPopup`) to get a Firebase ID token; the backend validates it with `firebase-admin` and issues its own HS256 JWT (unchanged). The Prisma `User.googleId` field is renamed to `firebaseUid`. Firebase is only involved at the login boundary — all other API routes are unchanged.

**Tech Stack:** `firebase-admin` (Bun/Hono backend), `firebase` (Next.js 15 frontends), Prisma migration (PostgreSQL), Bun test with `mock.module()`.

---

## File Map

**Create:**
- `packages/backend/src/lib/firebase.ts` — Admin SDK init, exports `firebaseAuth`
- `packages/backend/.env.test` — test env file (bun test reads this via `--env-file`)
- `packages/member-web/src/lib/firebase.ts` — Client SDK init, exports `firebaseAuth`
- `packages/admin-web/src/lib/firebase.ts` — Client SDK init, exports `firebaseAuth`

**Modify:**
- `packages/backend/src/__tests__/helpers.ts` — `googleId` → `firebaseUid`
- `packages/backend/src/__tests__/auth.test.ts` — mock `../lib/firebase`, test new `/auth/firebase` route
- `packages/backend/src/routes/auth.ts` — route `/google` → `/firebase`, use `firebaseAuth.verifyIdToken`
- `packages/backend/prisma/schema.prisma` — field rename `googleId` → `firebaseUid`
- `packages/member-web/src/app/layout.tsx` — remove GSI `<Script>` tag
- `packages/member-web/src/components/auth/GoogleSignIn.tsx` — `signInWithPopup` instead of GSI
- `packages/member-web/src/lib/auth.tsx` — endpoint `/auth/google` → `/auth/firebase`
- `packages/admin-web/src/app/login/page.tsx` — `signInWithPopup` instead of GSI dynamic script
- `packages/admin-web/src/lib/auth.tsx` — endpoint `/auth/google` → `/auth/firebase`
- `.env.example` — swap Google vars for Firebase vars
- `CLAUDE.md` — update env var documentation

**Delete:**
- `packages/backend/src/lib/google.ts`

---

## Task 1: Install dependencies

**Files:**
- Modify: `packages/backend/package.json`
- Modify: `packages/member-web/package.json`
- Modify: `packages/admin-web/package.json`
- Modify: `bun.lock`

- [ ] **Step 1: Add firebase-admin to the backend**

```bash
cd packages/backend && bun add firebase-admin
```

Expected: `"firebase-admin"` appears in `packages/backend/package.json` dependencies.

- [ ] **Step 2: Add firebase to member-web**

```bash
cd packages/member-web && bun add firebase
```

- [ ] **Step 3: Add firebase to admin-web**

```bash
cd packages/admin-web && bun add firebase
```

- [ ] **Step 4: Return to repo root and commit**

```bash
cd ../.. && git add packages/backend/package.json packages/member-web/package.json packages/admin-web/package.json bun.lock
git commit -m "chore: add firebase-admin and firebase packages"
```

---

## Task 2: Prisma schema — rename googleId to firebaseUid

**Files:**
- Modify: `packages/backend/prisma/schema.prisma`
- Create: `packages/backend/prisma/migrations/<timestamp>_rename_google_id_to_firebase_uid/`

- [ ] **Step 1: Edit the schema**

In `packages/backend/prisma/schema.prisma`, find the `User` model and change exactly this line:

```diff
-  googleId  String     @unique
+  firebaseUid String   @unique
```

- [ ] **Step 2: Create and apply the migration**

```bash
cd packages/backend && bunx prisma migrate dev --name rename_google_id_to_firebase_uid
```

Expected output: a new migration file is created and applied. Prisma will rename the column; existing rows (if any) keep their values under the new name.

- [ ] **Step 3: Regenerate Prisma client**

```bash
bunx prisma generate
```

Expected: no errors. After this, `prisma.user.create({ data: { googleId: ... } })` will be a TypeScript error; only `firebaseUid` is valid.

- [ ] **Step 4: Commit**

```bash
cd ../.. && git add packages/backend/prisma/schema.prisma packages/backend/prisma/migrations/
git commit -m "feat(db): rename googleId to firebaseUid on User model"
```

---

## Task 3: Update test helpers

**Files:**
- Modify: `packages/backend/src/__tests__/helpers.ts`

- [ ] **Step 1: Replace googleId with firebaseUid in createTestUser**

Replace the full contents of `packages/backend/src/__tests__/helpers.ts`:

```ts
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
```

- [ ] **Step 2: Verify the full test suite still compiles**

```bash
cd packages/backend && bunx tsc --noEmit
```

Expected: no errors. (Tests themselves don't typecheck by default in bun, but the source files and lib do.)

- [ ] **Step 3: Commit**

```bash
cd ../.. && git add packages/backend/src/__tests__/helpers.ts
git commit -m "fix(backend): update test helper to use firebaseUid after schema rename"
```

---

## Task 4: Backend — Firebase Admin init + env.test

**Files:**
- Create: `packages/backend/src/lib/firebase.ts`
- Create: `packages/backend/.env.test`

- [ ] **Step 1: Create the Firebase Admin lib**

Create `packages/backend/src/lib/firebase.ts`:

```ts
import { initializeApp, cert, getApps } from 'firebase-admin/app'
import { getAuth } from 'firebase-admin/auth'

if (!getApps().length) {
  initializeApp({ credential: cert(JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_JSON!)) })
}

export const firebaseAuth = getAuth()
```

- [ ] **Step 2: Create .env.test**

The bun test script (`"test": "bun test --env-file .env.test"`) reads from this file. Create `packages/backend/.env.test` with values that match your local Postgres (same as the root `.env` but pointed at localhost):

```dotenv
DATABASE_URL=postgresql://pustaka:changeme@localhost:5432/pustaka
JWT_SECRET=test-secret-for-local-testing-only
FIREBASE_SERVICE_ACCOUNT_JSON={}
```

> `FIREBASE_SERVICE_ACCOUNT_JSON={}` is a valid JSON placeholder. In tests, `../lib/firebase` is mocked entirely so this value is never parsed by firebase-admin.

> Replace `changeme` and the host/port if your local Postgres uses different credentials. The database used is the same dev database — tests clean up after themselves.

- [ ] **Step 3: Commit**

```bash
cd ../.. && git add packages/backend/src/lib/firebase.ts packages/backend/.env.test
git commit -m "feat(backend): add Firebase Admin SDK init module"
```

---

## Task 5: Backend — update auth route and tests

**Files:**
- Modify: `packages/backend/src/__tests__/auth.test.ts`
- Modify: `packages/backend/src/routes/auth.ts`
- Delete: `packages/backend/src/lib/google.ts`

- [ ] **Step 1: Write the failing tests**

Replace the full contents of `packages/backend/src/__tests__/auth.test.ts`:

```ts
import { describe, it, expect, mock, afterAll } from 'bun:test'
import { app } from '../index'
import { prisma } from '../lib/prisma'
import { cleanupUser } from './helpers'

const mockVerifyIdToken = mock(async (token: string) => {
  if (token === 'valid-firebase-token') {
    return { uid: 'firebase-uid-auth-test', email: 'auth@test.com', name: 'Auth Test', picture: undefined }
  }
  throw new Error('Invalid Firebase token')
})
mock.module('../lib/firebase', () => ({ firebaseAuth: { verifyIdToken: mockVerifyIdToken } }))

describe('Auth routes', () => {
  let userId: string

  afterAll(async () => {
    if (userId) await cleanupUser(userId)
    await prisma.user.deleteMany({ where: { firebaseUid: 'firebase-uid-auth-test' } })
  })

  it('POST /auth/firebase — creates new user and returns JWT', async () => {
    const res = await app.request('/api/v1/auth/firebase', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ idToken: 'valid-firebase-token' }),
    })
    expect(res.status).toBe(200)
    const body = await res.json() as { accessToken: string; user: { id: string; name: string; role: string } }
    expect(body.accessToken).toBeString()
    expect(body.user.name).toBe('Auth Test')
    expect(body.user.role).toBe('MEMBER')
    userId = body.user.id
  })

  it('POST /auth/firebase — returns existing user on second sign-in (no duplicate)', async () => {
    // First sign-in
    await app.request('/api/v1/auth/firebase', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ idToken: 'valid-firebase-token' }),
    })
    // Second sign-in
    const res = await app.request('/api/v1/auth/firebase', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ idToken: 'valid-firebase-token' }),
    })
    expect(res.status).toBe(200)
    const count = await prisma.user.count({ where: { firebaseUid: 'firebase-uid-auth-test' } })
    expect(count).toBe(1)
  })

  it('POST /auth/firebase — returns 400 for invalid token', async () => {
    const res = await app.request('/api/v1/auth/firebase', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ idToken: 'bad-token' }),
    })
    expect(res.status).toBe(400)
    const body = await res.json() as { error: string }
    expect(body.error).toMatch(/invalid/i)
  })

  it('POST /auth/firebase — returns 400 when idToken is missing', async () => {
    const res = await app.request('/api/v1/auth/firebase', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({}),
    })
    expect(res.status).toBe(400)
  })

  it('POST /auth/firebase — returns 403 for banned user', async () => {
    await prisma.user.upsert({
      where: { firebaseUid: 'firebase-uid-auth-test' },
      update: { status: 'BANNED' },
      create: {
        firebaseUid: 'firebase-uid-auth-test',
        email: 'auth@test.com',
        name: 'Auth Test',
        status: 'BANNED',
      },
    })
    const res = await app.request('/api/v1/auth/firebase', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ idToken: 'valid-firebase-token' }),
    })
    expect(res.status).toBe(403)
  })
})
```

- [ ] **Step 2: Run the tests — expect failure**

```bash
cd packages/backend && bun test src/__tests__/auth.test.ts
```

Expected: tests fail because `POST /api/v1/auth/firebase` returns 404 (route doesn't exist yet).

- [ ] **Step 3: Update the auth route**

Replace the full contents of `packages/backend/src/routes/auth.ts`:

```ts
import { Hono } from 'hono'
import { zValidator } from '@hono/zod-validator'
import { z } from 'zod'
import { prisma }       from '../lib/prisma'
import { firebaseAuth } from '../lib/firebase'
import { signJwt }      from '../lib/jwt'
import { requireAuth }  from '../middleware/auth'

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

    let user = await prisma.user.findUnique({ where: { firebaseUid: decoded.uid } })

    if (!user) {
      user = await prisma.user.create({
        data: {
          firebaseUid: decoded.uid,
          email:       decoded.email    ?? '',
          name:        decoded.name     ?? decoded.email ?? 'User',
          avatarUrl:   decoded.picture  ?? null,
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

- [ ] **Step 4: Delete google.ts**

```bash
cd packages/backend && rm src/lib/google.ts
```

- [ ] **Step 5: Run auth tests — expect all passing**

```bash
bun test src/__tests__/auth.test.ts
```

Expected: 5 tests pass.

- [ ] **Step 6: Run full backend test suite**

```bash
bun test
```

Expected: all tests pass. If any other test file references `googleId` directly (not through `createTestUser`), update those references to `firebaseUid` now.

- [ ] **Step 7: Commit**

```bash
cd ../.. && git add packages/backend/src/__tests__/auth.test.ts \
        packages/backend/src/routes/auth.ts
git rm packages/backend/src/lib/google.ts
git commit -m "feat(backend): replace Google tokeninfo with Firebase Admin SDK verification"
```

---

## Task 6: member-web — Firebase client SDK

**Files:**
- Create: `packages/member-web/src/lib/firebase.ts`
- Modify: `packages/member-web/src/app/layout.tsx`
- Modify: `packages/member-web/src/components/auth/GoogleSignIn.tsx`
- Modify: `packages/member-web/src/lib/auth.tsx`

- [ ] **Step 1: Create the Firebase client init module**

Create `packages/member-web/src/lib/firebase.ts`:

```ts
import { initializeApp, getApps } from 'firebase/app'
import { getAuth } from 'firebase/auth'

const firebaseConfig = {
  apiKey:     process.env.NEXT_PUBLIC_FIREBASE_API_KEY!,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN!,
  projectId:  process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID!,
  appId:      process.env.NEXT_PUBLIC_FIREBASE_APP_ID!,
}

const app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig)
export const firebaseAuth = getAuth(app)
```

- [ ] **Step 2: Remove the Google GSI script from layout**

Replace the full contents of `packages/member-web/src/app/layout.tsx`:

```tsx
import type { Metadata } from 'next'
import { Providers } from '../components/providers'
import './globals.css'

export const metadata: Metadata = {
  title: 'Pustaka — Bookclub Jepara',
  description: 'Komunitas pembaca dan penulis di Jepara',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  )
}
```

The `import Script from 'next/script'` line and the `<Script src="https://accounts.google.com/gsi/client" .../>` element are gone. The `<head>` block is also removed since it's now empty.

- [ ] **Step 3: Replace GoogleSignIn component**

Replace the full contents of `packages/member-web/src/components/auth/GoogleSignIn.tsx`:

```tsx
'use client'
import { signInWithPopup, GoogleAuthProvider } from 'firebase/auth'
import { useRouter } from 'next/navigation'
import { firebaseAuth } from '@/lib/firebase'
import { useAuth } from '@/lib/auth'

export function GoogleSignIn() {
  const { login } = useAuth()
  const router    = useRouter()

  async function handleSignIn() {
    const result  = await signInWithPopup(firebaseAuth, new GoogleAuthProvider())
    const idToken = await result.user.getIdToken()
    await login(idToken)
    router.push('/')
  }

  return (
    <div style={{ display: 'flex', justifyContent: 'center' }}>
      <button
        onClick={handleSignIn}
        style={{
          display: 'flex', alignItems: 'center', gap: 10,
          padding: '10px 24px',
          border: '0.5px solid var(--ink)',
          background: 'transparent',
          color: 'var(--ink)',
          fontFamily: 'var(--font-meta)', fontSize: 12, letterSpacing: '0.06em',
          cursor: 'pointer',
        }}
      >
        Masuk dengan Google
      </button>
    </div>
  )
}
```

- [ ] **Step 4: Update the auth endpoint in auth.tsx**

Open `packages/member-web/src/lib/auth.tsx`. In the `login` function, change the endpoint from `/auth/google` to `/auth/firebase`. The surrounding code stays identical:

```ts
const res = await apiClient<{ accessToken: string; user: AuthUser }>(
  '/auth/firebase',
  { method: 'POST', body: JSON.stringify({ idToken }), skipAuth: true }
)
```

- [ ] **Step 5: Verify TypeScript**

```bash
cd packages/member-web && bunx tsc --noEmit
```

Expected: no errors.

- [ ] **Step 6: Commit**

```bash
cd ../.. && git add packages/member-web/src/lib/firebase.ts \
        packages/member-web/src/app/layout.tsx \
        packages/member-web/src/components/auth/GoogleSignIn.tsx \
        packages/member-web/src/lib/auth.tsx
git commit -m "feat(member-web): replace Google GSI with Firebase Auth SDK"
```

---

## Task 7: admin-web — Firebase client SDK

**Files:**
- Create: `packages/admin-web/src/lib/firebase.ts`
- Modify: `packages/admin-web/src/app/login/page.tsx`
- Modify: `packages/admin-web/src/lib/auth.tsx`

- [ ] **Step 1: Create the Firebase client init module**

Create `packages/admin-web/src/lib/firebase.ts`:

```ts
import { initializeApp, getApps } from 'firebase/app'
import { getAuth } from 'firebase/auth'

const firebaseConfig = {
  apiKey:     process.env.NEXT_PUBLIC_FIREBASE_API_KEY!,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN!,
  projectId:  process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID!,
  appId:      process.env.NEXT_PUBLIC_FIREBASE_APP_ID!,
}

const app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig)
export const firebaseAuth = getAuth(app)
```

- [ ] **Step 2: Replace the login page**

Replace the full contents of `packages/admin-web/src/app/login/page.tsx`:

```tsx
'use client'
import { signInWithPopup, GoogleAuthProvider } from 'firebase/auth'
import { useRouter } from 'next/navigation'
import { useEffect } from 'react'
import { useAdminAuth } from '@/lib/auth'
import { firebaseAuth } from '@/lib/firebase'

export default function AdminLoginPage() {
  const { login, user } = useAdminAuth()
  const router = useRouter()

  useEffect(() => {
    if (user?.role === 'ADMIN') router.replace('/')
  }, [user, router])

  async function handleSignIn() {
    try {
      const result  = await signInWithPopup(firebaseAuth, new GoogleAuthProvider())
      const idToken = await result.user.getIdToken()
      await login(idToken)
      router.replace('/')
    } catch {
      alert('Akses ditolak. Pastikan akun ini terdaftar sebagai Admin.')
    }
  }

  return (
    <div style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center',
      justifyContent: 'center', background: 'var(--paper)',
    }}>
      <div style={{ textAlign: 'center', maxWidth: 360 }}>
        <div className="masthead" style={{ fontSize: 48, lineHeight: 1 }}>Pustaka</div>
        <div className="smallcaps" style={{ marginTop: 6, marginBottom: 32 }}>
          Admin · Bookclub Jepara
        </div>
        <hr className="rule" style={{ marginBottom: 32 }} />
        <button
          onClick={handleSignIn}
          style={{
            padding: '10px 24px',
            border: '0.5px solid var(--ink)',
            background: 'transparent',
            color: 'var(--ink)',
            fontFamily: 'var(--font-meta)', fontSize: 12, letterSpacing: '0.06em',
            cursor: 'pointer',
          }}
        >
          Masuk dengan Google
        </button>
        <p style={{
          marginTop: 20, fontFamily: 'var(--font-body)', fontSize: 13,
          fontStyle: 'italic', color: 'var(--ink-mute)',
        }}>
          Hanya akun admin yang dapat mengakses halaman ini.
        </p>
      </div>
    </div>
  )
}
```

The old page injected the GSI `<script>` dynamically in a `useEffect` and used `window.google.accounts.id`. All of that is gone — replaced by a single `signInWithPopup` call.

- [ ] **Step 3: Update the auth endpoint in auth.tsx**

Open `packages/admin-web/src/lib/auth.tsx`. In the `login` function, change the endpoint from `/auth/google` to `/auth/firebase`:

```ts
const res = await apiClient<{ accessToken: string; user: AdminUser }>(
  '/auth/firebase',
  { method: 'POST', body: JSON.stringify({ idToken }) },
)
```

- [ ] **Step 4: Verify TypeScript**

```bash
cd packages/admin-web && bunx tsc --noEmit
```

Expected: no errors.

- [ ] **Step 5: Commit**

```bash
cd ../.. && git add packages/admin-web/src/lib/firebase.ts \
        packages/admin-web/src/app/login/page.tsx \
        packages/admin-web/src/lib/auth.tsx
git commit -m "feat(admin-web): replace Google GSI with Firebase Auth SDK"
```

---

## Task 8: Update .env.example and CLAUDE.md

**Files:**
- Modify: `.env.example`
- Modify: `CLAUDE.md`

- [ ] **Step 1: Replace .env.example**

Replace the full contents of `.env.example`:

```dotenv
# ⚠️  Copy this file to .env and fill in real values. NEVER commit .env to git.
# Development defaults (MinIO, local postgres) are provided below.

# PostgreSQL
POSTGRES_DB=pustaka
POSTGRES_USER=pustaka
POSTGRES_PASSWORD=changeme

# Backend
DATABASE_URL=postgresql://pustaka:changeme@postgres:5432/pustaka
JWT_SECRET=change-this-to-a-random-64-char-string

# Firebase — backend service account (single-line JSON, never commit the real value)
# See docs/firebase-setup.md for how to generate and encode this.
FIREBASE_SERVICE_ACCOUNT_JSON={"type":"service_account","project_id":"your-project-id"}

# Storage (S3-compatible)
# Dev: use MinIO defaults below. Prod: replace with Cloudflare R2 values.
S3_ENDPOINT=http://minio:9000
S3_BUCKET=pustaka-media
S3_ACCESS_KEY_ID=minioadmin
S3_SECRET_ACCESS_KEY=minioadmin
S3_PUBLIC_URL=http://localhost:9000/pustaka-media

# Firebase — frontends (build-time, these values are safe to expose publicly)
# See docs/firebase-setup.md to get these from the Firebase console.
NEXT_PUBLIC_API_URL=http://localhost:3001
NEXT_PUBLIC_FIREBASE_API_KEY=your-firebase-api-key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your-project-id.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your-project-id
NEXT_PUBLIC_FIREBASE_APP_ID=1:000000000000:web:000000000000000000000000
```

- [ ] **Step 2: Update the env vars section in CLAUDE.md**

Find the `### Environment variables` section in `CLAUDE.md` and replace it with:

```markdown
### Environment variables

Backend env vars (set in `.env` / docker-compose):
- `DATABASE_URL`, `JWT_SECRET`
- `FIREBASE_SERVICE_ACCOUNT_JSON` (full service account JSON as a single-line string — see `docs/firebase-setup.md`)
- `S3_ENDPOINT`, `S3_BUCKET`, `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY`, `S3_PUBLIC_URL`
- `MEMBER_WEB_URL`, `ADMIN_WEB_URL` (CORS allowlist; defaults to localhost)

Frontend build-time vars (set in each package's `.env.local` for local dev):
- `NEXT_PUBLIC_FIREBASE_API_KEY`, `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN`, `NEXT_PUBLIC_FIREBASE_PROJECT_ID`, `NEXT_PUBLIC_FIREBASE_APP_ID`
- `NEXT_PUBLIC_API_URL` (default `http://localhost:3001`)
- See `docs/firebase-setup.md` for how to obtain Firebase values
```

- [ ] **Step 3: Commit**

```bash
git add .env.example CLAUDE.md
git commit -m "docs: update env vars — replace Google with Firebase (setup guide in docs/firebase-setup.md)"
```
