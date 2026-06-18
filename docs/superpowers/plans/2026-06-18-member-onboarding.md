# Member Onboarding Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a 5-step onboarding modal that auto-appears for new members on first login and can be re-triggered from the profile page.

**Architecture:** A Prisma `onboardedAt DateTime?` field tracks completion server-side. `OnboardingProvider` wraps the app and auto-opens `OnboardingModal` when `useMe()` returns `onboardedAt === null` for a logged-in user. Profile data (kecamatan, bio, book) is saved step-by-step using existing endpoints; a new `POST /users/me/onboard` marks the user as onboarded.

**Tech Stack:** Bun + Hono + Prisma (backend), Next.js 15 + TanStack Query + TipTap design system conventions (frontend)

---

## File Map

| Action | Path | Responsibility |
|--------|------|----------------|
| Modify | `packages/backend/prisma/schema.prisma` | Add `onboardedAt DateTime?` to User |
| Create | `packages/backend/src/__tests__/users.test.ts` | Tests for new `/users/me/onboard` endpoint |
| Modify | `packages/backend/src/routes/users.ts` | Add `onboardedAt` to GET /me select; add POST /me/onboard |
| Modify | `packages/member-web/src/lib/queries/users.ts` | Add `useMarkOnboarded` mutation |
| Create | `packages/member-web/src/components/onboarding/OnboardingModal.tsx` | 5-step modal UI |
| Create | `packages/member-web/src/components/onboarding/OnboardingProvider.tsx` | Context + auto-open logic |
| Modify | `packages/member-web/src/components/providers.tsx` | Mount OnboardingProvider |
| Modify | `packages/member-web/src/app/me/page.tsx` | Add "Tur Aplikasi" button |

---

## Task 1: Backend — Prisma migration

**Files:**
- Modify: `packages/backend/prisma/schema.prisma`

- [ ] **Step 1: Add `onboardedAt` to the User model**

In `packages/backend/prisma/schema.prisma`, find the User model and add the field after `createdAt`:

```prisma
model User {
  id          String     @id @default(uuid())
  firebaseUid String     @unique
  email       String     @unique
  name        String
  avatarUrl   String?
  bio         String?
  kecamatan   String?
  role        Role       @default(MEMBER)
  status      UserStatus @default(ACTIVE)
  createdAt   DateTime   @default(now())
  updatedAt   DateTime   @updatedAt
  onboardedAt DateTime?

  bookReads         BookRead[]
  stories           Story[]            @relation("AuthorStories")
  storyReactions    StoryReaction[]
  storyReads        StoryRead[]
  storyComments     StoryComment[]
  highlights        Highlight[]
  highlightComments HighlightComment[]
  eventRsvps        EventRsvp[]
  createdEvents     Event[]
  reports           Report[]           @relation("ReporterReports")
  adminActions      AdminAction[]      @relation("AdminActions")
  notifications     Notification[]     @relation("ReceiverNotifications")
  following         UserFollow[]       @relation("Follower")
  followers         UserFollow[]       @relation("Following")
}
```

- [ ] **Step 2: Run the migration**

```bash
cd packages/backend && bunx prisma migrate dev --name add_user_onboarded_at
```

Expected output includes: `The following migration(s) have been applied: …add_user_onboarded_at`

- [ ] **Step 3: Regenerate Prisma client**

```bash
cd packages/backend && bunx prisma generate
```

Expected: `Generated Prisma Client`

- [ ] **Step 4: Commit**

```bash
git add packages/backend/prisma/schema.prisma packages/backend/prisma/migrations/
git commit -m "feat(backend): add onboardedAt field to User"
```

---

## Task 2: Backend — endpoint changes + tests (TDD)

**Files:**
- Create: `packages/backend/src/__tests__/users.test.ts`
- Modify: `packages/backend/src/routes/users.ts`

- [ ] **Step 1: Write the failing tests**

Create `packages/backend/src/__tests__/users.test.ts`:

```ts
import { describe, it, expect, afterAll, beforeAll } from 'bun:test'
import { app } from '../index'
import { prisma } from '../lib/prisma'
import { createTestUser, tokenFor, cleanupUser } from './helpers'

describe('GET /users/me — onboardedAt field', () => {
  let userId: string
  let token: string

  beforeAll(async () => {
    const user = await createTestUser()
    userId = user.id
    token = await tokenFor(userId)
  })

  afterAll(async () => { await cleanupUser(userId) })

  it('returns onboardedAt: null for new users', async () => {
    const res = await app.request('/api/v1/users/me', {
      headers: { Authorization: `Bearer ${token}` },
    })
    expect(res.status).toBe(200)
    const body = await res.json() as { onboardedAt: string | null }
    expect(body.onboardedAt).toBeNull()
  })
})

describe('POST /users/me/onboard', () => {
  let userId: string
  let token: string

  beforeAll(async () => {
    const user = await createTestUser()
    userId = user.id
    token = await tokenFor(userId)
  })

  afterAll(async () => { await cleanupUser(userId) })

  it('returns 401 without auth', async () => {
    const res = await app.request('/api/v1/users/me/onboard', { method: 'POST' })
    expect(res.status).toBe(401)
  })

  it('sets onboardedAt on first call', async () => {
    const res = await app.request('/api/v1/users/me/onboard', {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
    })
    expect(res.status).toBe(200)
    const body = await res.json() as { ok: boolean }
    expect(body.ok).toBe(true)
    const user = await prisma.user.findUnique({ where: { id: userId }, select: { onboardedAt: true } })
    expect(user?.onboardedAt).not.toBeNull()
  })

  it('is idempotent — second call also returns 200', async () => {
    const res = await app.request('/api/v1/users/me/onboard', {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
    })
    expect(res.status).toBe(200)
    const body = await res.json() as { ok: boolean }
    expect(body.ok).toBe(true)
  })

  it('GET /users/me reflects onboardedAt after marking', async () => {
    const res = await app.request('/api/v1/users/me', {
      headers: { Authorization: `Bearer ${token}` },
    })
    const body = await res.json() as { onboardedAt: string | null }
    expect(body.onboardedAt).not.toBeNull()
  })
})
```

- [ ] **Step 2: Run tests to confirm they fail**

```bash
cd packages/backend && bun test src/__tests__/users.test.ts
```

Expected: all tests fail (endpoint doesn't exist yet, `onboardedAt` not in select)

- [ ] **Step 3: Implement the endpoint changes**

Edit `packages/backend/src/routes/users.ts`.

Update the `GET /me` select to include `onboardedAt`:

```ts
userRoutes.get('/me', requireAuth, async (c) => {
  const user = await prisma.user.findUnique({
    where:  { id: c.get('userId') },
    select: {
      id: true, name: true, email: true, avatarUrl: true, bio: true,
      kecamatan: true, role: true, status: true, createdAt: true,
      onboardedAt: true,
      _count: { select: { stories: true, bookReads: true } },
    },
  })
  return c.json(user)
})
```

Add the new `POST /me/onboard` route **before** the `GET /:id` catch-all route (important — specific routes must come before parameterised ones):

```ts
userRoutes.post('/me/onboard', requireAuth, async (c) => {
  const user = await prisma.user.findUnique({
    where: { id: c.get('userId') }, select: { onboardedAt: true },
  })
  if (!user) return c.notFound()
  if (!user.onboardedAt) {
    await prisma.user.update({
      where: { id: c.get('userId') },
      data:  { onboardedAt: new Date() },
    })
  }
  return c.json({ ok: true })
})
```

- [ ] **Step 4: Run tests to confirm they pass**

```bash
cd packages/backend && bun test src/__tests__/users.test.ts
```

Expected: all 5 tests pass

- [ ] **Step 5: Commit**

```bash
git add packages/backend/src/routes/users.ts packages/backend/src/__tests__/users.test.ts
git commit -m "feat(backend): add onboardedAt to GET /me and POST /me/onboard"
```

---

## Task 3: Frontend — `useMarkOnboarded` mutation

**Files:**
- Modify: `packages/member-web/src/lib/queries/users.ts`

- [ ] **Step 1: Add `useMarkOnboarded` to the end of the file**

Append to `packages/member-web/src/lib/queries/users.ts`:

```ts
export function useMarkOnboarded() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: () => apiClient('/users/me/onboard', { method: 'POST' }),
    onSuccess:  () => qc.invalidateQueries({ queryKey: userKeys.me() }),
  })
}
```

- [ ] **Step 2: Verify the file compiles**

```bash
cd packages/member-web && bunx tsc --noEmit
```

Expected: no errors

- [ ] **Step 3: Commit**

```bash
git add packages/member-web/src/lib/queries/users.ts
git commit -m "feat(member-web): add useMarkOnboarded mutation"
```

---

## Task 4: Frontend — `OnboardingModal.tsx`

**Files:**
- Create: `packages/member-web/src/components/onboarding/OnboardingModal.tsx`

- [ ] **Step 1: Create the directory and file**

```bash
mkdir -p packages/member-web/src/components/onboarding
```

Create `packages/member-web/src/components/onboarding/OnboardingModal.tsx`:

```tsx
'use client'
import { useState } from 'react'
import { useUpdateProfile, useAddBook, useMarkOnboarded } from '../../lib/queries/users'

const KECAMATAN = [
  'Jepara', 'Tahunan', 'Mlonggo', 'Bangsri', 'Kembang',
  'Keling', 'Donorojo', 'Pakis Aji', 'Batealit', 'Pecangaan',
  'Kalinyamatan', 'Welahan', 'Mayong', 'Nalumsari', 'Kedung', 'Karimunjawa',
]

const TOTAL_STEPS = 5

const FEATURES = [
  { label: 'Baca',  desc: 'Temukan cerita, puisi, dan esai dari anggota komunitas.' },
  { label: 'Tulis', desc: 'Bagikan karya tulismu — cerpen, puisi, atau esai.' },
  { label: 'Acara', desc: 'Ikuti pertemuan dan kegiatan komunitas Pustaka.' },
]

interface OnboardingModalProps {
  onClose: () => void
}

export function OnboardingModal({ onClose }: OnboardingModalProps) {
  const [step,       setStep]       = useState(0)
  const [kecamatan,  setKecamatan]  = useState('')
  const [bio,        setBio]        = useState('')
  const [book,       setBook]       = useState('')

  const updateProfile = useUpdateProfile()
  const addBook       = useAddBook()
  const markOnboarded = useMarkOnboarded()

  const isPending = updateProfile.isPending || addBook.isPending || markOnboarded.isPending

  async function handleClose() {
    await markOnboarded.mutateAsync().catch(() => {})
    onClose()
  }

  async function handleNext() {
    if (step === 1 && kecamatan) {
      await updateProfile.mutateAsync({ kecamatan }).catch(() => {})
    }
    if (step === 2 && bio.trim()) {
      await updateProfile.mutateAsync({ bio }).catch(() => {})
    }
    if (step === 3 && book.trim()) {
      await addBook.mutateAsync({ title: book.trim() }).catch(() => {})
    }
    if (step === 4) {
      await handleClose()
      return
    }
    setStep(s => s + 1)
  }

  const primaryLabel = isPending ? 'Menyimpan...' : step === 0 ? 'Mulai' : step === 4 ? 'Selesai' : 'Lanjut'

  return (
    <div
      onClick={handleClose}
      style={{
        position: 'fixed', inset: 0, zIndex: 300,
        background: 'rgba(0,0,0,0.45)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: '0 22px',
      }}
    >
      <div
        onClick={e => e.stopPropagation()}
        style={{
          width: '100%', maxWidth: 360,
          background: 'var(--paper)', border: '0.5px solid var(--ink)',
          padding: '28px 24px 24px',
          position: 'relative',
        }}
      >
        {/* Close button */}
        <button
          onClick={handleClose}
          style={{
            position: 'absolute', top: 12, right: 14,
            background: 'none', border: 'none', cursor: 'pointer',
            fontSize: 18, color: 'var(--ink-mute)', lineHeight: 1, padding: '0 4px',
          }}
        >×</button>

        {/* Step content */}
        {step === 0 && <StepWelcome />}
        {step === 1 && <StepKecamatan kecamatan={kecamatan} setKecamatan={setKecamatan} />}
        {step === 2 && <StepBio bio={bio} setBio={setBio} />}
        {step === 3 && <StepBook book={book} setBook={setBook} />}
        {step === 4 && <StepFeatures />}

        {/* Navigation */}
        <div style={{ marginTop: 24, display: 'flex', flexDirection: 'column', gap: 10 }}>
          <button
            onClick={handleNext}
            disabled={isPending}
            style={{
              width: '100%', padding: '11px',
              background: 'var(--ink)', color: 'var(--paper-3)', border: 'none',
              fontFamily: 'var(--font-meta)', fontSize: 11,
              letterSpacing: '0.08em', textTransform: 'uppercase',
              cursor: isPending ? 'default' : 'pointer',
              opacity: isPending ? 0.6 : 1,
            }}
          >
            {primaryLabel}
          </button>
          {step >= 1 && step <= 3 && (
            <button
              onClick={() => setStep(s => s + 1)}
              style={{
                background: 'none', border: 'none', cursor: 'pointer',
                fontFamily: 'var(--font-meta)', fontSize: 10,
                letterSpacing: '0.06em', textTransform: 'uppercase',
                color: 'var(--ink-mute)', padding: '4px',
              }}
            >
              Lewati
            </button>
          )}
        </div>

        {/* Progress dots */}
        <div style={{ display: 'flex', justifyContent: 'center', gap: 6, marginTop: 20 }}>
          {Array.from({ length: TOTAL_STEPS }).map((_, i) => (
            <div
              key={i}
              style={{
                width: 6, height: 6, borderRadius: '50%',
                background: i === step ? 'var(--ink)' : 'var(--border)',
              }}
            />
          ))}
        </div>
      </div>
    </div>
  )
}

function StepWelcome() {
  return (
    <div>
      <div className="masthead" style={{ fontSize: 24, lineHeight: 1.1, marginBottom: 14 }}>
        Selamat datang di Pustaka.
      </div>
      <p style={{ fontFamily: 'var(--font-body)', fontStyle: 'italic', fontSize: 15, color: 'var(--ink-soft)', lineHeight: 1.5, margin: 0 }}>
        Komunitas baca-tulis Jepara. Temukan cerita, bagikan karya, dan ikuti acara komunitas bersama.
      </p>
    </div>
  )
}

function StepKecamatan({ kecamatan, setKecamatan }: { kecamatan: string; setKecamatan: (k: string) => void }) {
  return (
    <div>
      <div className="masthead" style={{ fontSize: 18, lineHeight: 1.1, marginBottom: 6 }}>Lokasi</div>
      <p style={{ fontFamily: 'var(--font-body)', fontSize: 13, color: 'var(--ink-mute)', margin: '0 0 16px', fontStyle: 'italic' }}>
        Dari kecamatan mana kamu?
      </p>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
        {KECAMATAN.map(k => (
          <button
            key={k}
            onClick={() => setKecamatan(prev => prev === k ? '' : k)}
            style={{
              padding: '6px 10px',
              background: kecamatan === k ? 'var(--ink)' : 'transparent',
              color: kecamatan === k ? 'var(--paper-3)' : 'var(--ink-soft)',
              border: `0.5px solid ${kecamatan === k ? 'var(--ink)' : 'var(--ink-mute)'}`,
              fontFamily: 'var(--font-meta)', fontSize: 10, cursor: 'pointer',
            }}
          >{k}</button>
        ))}
      </div>
    </div>
  )
}

function StepBio({ bio, setBio }: { bio: string; setBio: (b: string) => void }) {
  return (
    <div>
      <div className="masthead" style={{ fontSize: 18, lineHeight: 1.1, marginBottom: 6 }}>Tentang Kamu</div>
      <p style={{ fontFamily: 'var(--font-body)', fontSize: 13, color: 'var(--ink-mute)', margin: '0 0 16px', fontStyle: 'italic' }}>
        Ceritakan sedikit tentang dirimu.
      </p>
      <textarea
        value={bio}
        onChange={e => setBio(e.target.value)}
        maxLength={300}
        rows={4}
        placeholder="Saya suka membaca cerita..."
        style={{
          width: '100%', background: 'var(--paper)',
          border: '0.5px solid var(--ink-mute)',
          padding: '8px 10px', fontFamily: 'var(--font-body)',
          fontSize: 14, color: 'var(--ink)', resize: 'none',
          boxSizing: 'border-box', outline: 'none',
        }}
      />
      <div style={{ fontFamily: 'var(--font-meta)', fontSize: 9, color: 'var(--ink-mute)', textAlign: 'right', marginTop: 4 }}>
        {bio.length}/300
      </div>
    </div>
  )
}

function StepBook({ book, setBook }: { book: string; setBook: (b: string) => void }) {
  return (
    <div>
      <div className="masthead" style={{ fontSize: 18, lineHeight: 1.1, marginBottom: 6 }}>Buku Favorit</div>
      <p style={{ fontFamily: 'var(--font-body)', fontSize: 13, color: 'var(--ink-mute)', margin: '0 0 16px', fontStyle: 'italic' }}>
        Buku apa yang sedang kamu baca?
      </p>
      <input
        type="text"
        value={book}
        onChange={e => setBook(e.target.value)}
        maxLength={200}
        placeholder="Judul buku..."
        style={{
          width: '100%', background: 'var(--paper)',
          border: '0.5px solid var(--ink-mute)',
          padding: '8px 10px', fontFamily: 'var(--font-body)',
          fontSize: 14, color: 'var(--ink)', boxSizing: 'border-box', outline: 'none',
        }}
      />
    </div>
  )
}

function StepFeatures() {
  return (
    <div>
      <div className="masthead" style={{ fontSize: 18, lineHeight: 1.1, marginBottom: 20 }}>
        Kamu siap.
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        {FEATURES.map(f => (
          <div key={f.label} style={{ display: 'flex', gap: 14, alignItems: 'flex-start' }}>
            <span className="smallcaps" style={{ minWidth: 44, color: 'var(--brick)', fontSize: 10, letterSpacing: '0.08em', paddingTop: 2 }}>
              {f.label}
            </span>
            <p style={{ fontFamily: 'var(--font-body)', fontStyle: 'italic', fontSize: 13, color: 'var(--ink-soft)', margin: 0, lineHeight: 1.5 }}>
              {f.desc}
            </p>
          </div>
        ))}
      </div>
    </div>
  )
}
```

- [ ] **Step 2: Verify it compiles**

```bash
cd packages/member-web && bunx tsc --noEmit
```

Expected: no errors

- [ ] **Step 3: Commit**

```bash
git add packages/member-web/src/components/onboarding/OnboardingModal.tsx
git commit -m "feat(member-web): add OnboardingModal component"
```

---

## Task 5: Frontend — `OnboardingProvider` + wire up

**Files:**
- Create: `packages/member-web/src/components/onboarding/OnboardingProvider.tsx`
- Modify: `packages/member-web/src/components/providers.tsx`
- Modify: `packages/member-web/src/app/me/page.tsx`

- [ ] **Step 1: Create `OnboardingProvider.tsx`**

Create `packages/member-web/src/components/onboarding/OnboardingProvider.tsx`:

```tsx
'use client'
import { createContext, useContext, useState, useEffect, type ReactNode } from 'react'
import { useAuth } from '../../lib/auth'
import { useMe } from '../../lib/queries/users'
import { OnboardingModal } from './OnboardingModal'

interface OnboardingContextValue {
  openOnboarding: () => void
}

const OnboardingContext = createContext<OnboardingContextValue>({ openOnboarding: () => {} })

export function OnboardingProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false)
  const { user } = useAuth()
  const { data: me } = useMe()

  useEffect(() => {
    if (user && me && me.onboardedAt === null) {
      setOpen(true)
    }
  }, [user, me])

  return (
    <OnboardingContext.Provider value={{ openOnboarding: () => setOpen(true) }}>
      {children}
      {open && <OnboardingModal onClose={() => setOpen(false)} />}
    </OnboardingContext.Provider>
  )
}

export function useOnboarding() {
  return useContext(OnboardingContext)
}
```

- [ ] **Step 2: Update `providers.tsx` to mount `OnboardingProvider`**

Replace the contents of `packages/member-web/src/components/providers.tsx`:

```tsx
'use client'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { useState, type ReactNode } from 'react'
import { AuthProvider } from '../lib/auth'
import { OnboardingProvider } from './onboarding/OnboardingProvider'

export function Providers({ children }: { children: ReactNode }) {
  const [queryClient] = useState(() => new QueryClient({
    defaultOptions: {
      queries: {
        staleTime:            60 * 1000,
        retry:                1,
        refetchOnWindowFocus: false,
      },
    },
  }))

  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <OnboardingProvider>
          {children}
        </OnboardingProvider>
      </AuthProvider>
    </QueryClientProvider>
  )
}
```

- [ ] **Step 3: Update `/me/page.tsx` — import `useOnboarding` and add the button**

In `packages/member-web/src/app/me/page.tsx`:

Add the import at the top (after existing imports):
```tsx
import { useOnboarding } from '../../components/onboarding/OnboardingProvider'
```

Inside the `MePage` component, after the existing hooks, add:
```tsx
const { openOnboarding } = useOnboarding()
```

In the quick actions row, add the "Tur Aplikasi" button between "Tulis Baru" and "Keluar":
```tsx
{/* ── Quick actions ── */}
<div style={{ padding: '16px 22px 0', display: 'flex', gap: 8 }}>
  <Link href="/write" style={{ flex: 1, padding: '10px', background: 'var(--brick)', color: 'var(--paper-3)', textDecoration: 'none', textAlign: 'center', fontFamily: 'var(--font-meta)', fontSize: 10, letterSpacing: '0.06em', textTransform: 'uppercase' }}>
    Tulis Baru
  </Link>
  <button onClick={openOnboarding} style={{ padding: '10px 16px', background: 'transparent', border: '0.5px solid var(--ink-mute)', fontFamily: 'var(--font-meta)', fontSize: 10, letterSpacing: '0.06em', textTransform: 'uppercase', cursor: 'pointer', color: 'var(--ink-mute)' }}>
    Tur Aplikasi
  </button>
  <button onClick={() => { logout(); router.push('/login') }} style={{ padding: '10px 16px', background: 'transparent', border: '0.5px solid var(--ink-mute)', fontFamily: 'var(--font-meta)', fontSize: 10, letterSpacing: '0.06em', textTransform: 'uppercase', cursor: 'pointer', color: 'var(--ink-mute)' }}>
    Keluar
  </button>
</div>
```

- [ ] **Step 4: Verify it compiles**

```bash
cd packages/member-web && bunx tsc --noEmit
```

Expected: no errors

- [ ] **Step 5: Commit**

```bash
git add packages/member-web/src/components/onboarding/OnboardingProvider.tsx packages/member-web/src/components/providers.tsx packages/member-web/src/app/me/page.tsx
git commit -m "feat(member-web): add OnboardingProvider, wire up auto-open and Tur Aplikasi button"
```

---

## Self-Review Checklist

**Spec coverage:**
- ✅ `onboardedAt DateTime?` → Task 1
- ✅ `GET /users/me` includes `onboardedAt` → Task 2
- ✅ `POST /users/me/onboard` idempotent → Task 2
- ✅ `useMarkOnboarded` mutation → Task 3
- ✅ 5-step modal (Welcome, Lokasi, Bio, Buku, Fitur) → Task 4
- ✅ Step saves: kecamatan (PATCH /users/me), bio (PATCH /users/me), book (POST /users/me/books) → Task 4
- ✅ Close/skip/dismiss all call markOnboarded → Task 4
- ✅ Progress dots → Task 4
- ✅ `OnboardingProvider` auto-opens when `onboardedAt === null` → Task 5
- ✅ `useOnboarding().openOnboarding()` for re-trigger → Task 5
- ✅ "Tur Aplikasi" button on `/me` → Task 5
- ✅ `OnboardingProvider` mounted in app-wide `providers.tsx` → Task 5

**No placeholders:** All steps have complete code.

**Type consistency:** `useMarkOnboarded` exported from `queries/users.ts` and imported in `OnboardingModal.tsx` — consistent. `useOnboarding` exported from `OnboardingProvider.tsx` and imported in `me/page.tsx` — consistent.
