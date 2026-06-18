# Member Onboarding — Design Spec
_Date: 2026-06-18_

## Overview

A multi-step modal that auto-appears for new members on first login and can be re-triggered any time via a "Tur Aplikasi" button on the `/me` page. It combines profile setup (kecamatan, bio, one book) with a feature tour (read, write, events).

---

## Backend

### 1. `packages/backend/prisma/schema.prisma`

Add `onboardedAt` to the User model:

```prisma
model User {
  ...
  onboardedAt DateTime?
  ...
}
```

Run: `cd packages/backend && bunx prisma migrate dev --name add_user_onboarded_at`

### 2. `packages/backend/src/routes/users.ts`

**`GET /users/me`** — add `onboardedAt` to the `select`:

```ts
select: {
  id: true, name: true, email: true, avatarUrl: true, bio: true,
  kecamatan: true, role: true, status: true, createdAt: true,
  onboardedAt: true,
  _count: { select: { stories: true, bookReads: true } },
}
```

**New `POST /users/me/onboard`** — sets `onboardedAt` to now, idempotent (no-op if already set):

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

No other backend changes. Kecamatan and bio are saved via the existing `PATCH /users/me`. Books via existing `POST /users/me/books`.

---

## Frontend

### New files

#### `packages/member-web/src/components/onboarding/OnboardingProvider.tsx`

Provides `{ openOnboarding }` context. Mounts the modal. Auto-opens when `useMe()` returns a user with `onboardedAt === null`.

```tsx
interface OnboardingContextValue {
  openOnboarding: () => void
}

export const OnboardingContext = createContext<OnboardingContextValue>({
  openOnboarding: () => {},
})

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

#### `packages/member-web/src/components/onboarding/OnboardingModal.tsx`

A centered overlay modal with 5 steps (0–4). Progress dots at the bottom. Each step can be navigated with "Lanjut" / "Selesai", and skippable steps have a "Lewati" text button. A close (×) button is always visible — dismissing counts as completing (calls `markOnboarded`).

**Steps:**

| # | Title | Content | Saves |
|---|-------|---------|-------|
| 0 | Selamat Datang | Masthead + tagline + "Mulai" button | nothing |
| 1 | Lokasi | Kecamatan grid picker (same chips as `/me`) | PATCH `/users/me` `{ kecamatan }` on "Lanjut" (skip if none selected) |
| 2 | Tentang Kamu | Bio textarea, max 300 chars | PATCH `/users/me` `{ bio }` on "Lanjut" (skip if empty) |
| 3 | Buku Favorit | Single book title input | POST `/users/me/books` `{ title }` on "Lanjut" (skip if empty) |
| 4 | Fitur Utama | Three feature rows: Baca / Tulis / Acara | POST `/users/me/onboard` on "Selesai" |

**Save-failure handling:** If the PATCH/POST on steps 1–3 fails (network error etc.), the error is silently swallowed and the step advances anyway. Profile data is optional; the onboarding must never block.

**Navigation rules:**
- Step 0: only "Mulai" button (no skip, no back)
- Steps 1–3: "Lanjut" primary + "Lewati" secondary text button
- Step 4: only "Selesai" primary button
- × button always present: calls `markOnboarded` + closes immediately

**Modal layout:**
- `position: fixed, inset: 0, zIndex: 300`
- Backdrop: `rgba(0,0,0,0.45)`, click-outside calls `markOnboarded` + closes
- Inner panel: `max-width: 360px, width: calc(100% - 44px)`, centered vertically, `background: var(--paper)`, `border: 0.5px solid var(--ink)`, `padding: 28px 24px 24px`
- Progress dots: 5 dots, active = `var(--ink)`, inactive = `var(--border)`, `width: 6px, height: 6px, border-radius: 50%`
- Typography: step titles use `.masthead` class, body uses `var(--font-body)`, buttons use `var(--font-meta)` smallcaps style

**Step 4 — Feature rows (each row):**
```
[Label smallcaps]   [Description font-body italic 13px]
```
- Baca: "Temukan cerita, puisi, dan esai dari anggota komunitas."
- Tulis: "Bagikan karya tulismu — cerpen, puisi, atau esai."
- Acara: "Ikuti pertemuan dan kegiatan komunitas Pustaka."

### Modified files

#### `packages/member-web/src/lib/queries/users.ts`

Add `useMarkOnboarded` mutation:

```ts
export function useMarkOnboarded() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: () => apiClient('/users/me/onboard', { method: 'POST' }),
    onSuccess: () => qc.invalidateQueries({ queryKey: userKeys.me() }),
  })
}
```

#### `packages/member-web/src/components/providers.tsx`

Wrap `AuthProvider` children with `OnboardingProvider`:

```tsx
<QueryClientProvider client={queryClient}>
  <AuthProvider>
    <OnboardingProvider>
      {children}
    </OnboardingProvider>
  </AuthProvider>
</QueryClientProvider>
```

#### `packages/member-web/src/app/me/page.tsx`

Add a "Tur Aplikasi" button in the quick actions row:

```tsx
const { openOnboarding } = useOnboarding()

// In the quick actions row:
<button
  onClick={openOnboarding}
  style={{ padding: '10px 16px', background: 'transparent', border: '0.5px solid var(--ink-mute)', fontFamily: 'var(--font-meta)', fontSize: 10, letterSpacing: '0.06em', textTransform: 'uppercase', cursor: 'pointer', color: 'var(--ink-mute)' }}
>
  Tur Aplikasi
</button>
```

---

## Data flow summary

```
Login → useMe() → onboardedAt === null → OnboardingProvider opens modal
Step 1 "Lanjut" → PATCH /users/me { kecamatan }
Step 2 "Lanjut" → PATCH /users/me { bio }
Step 3 "Lanjut" → POST /users/me/books { title }
Step 4 "Selesai" (or ×, or click-outside) → POST /users/me/onboard → invalidate useMe()
Modal closes; onboardedAt is now set, auto-open won't fire again.
```

---

## Out of scope

- Avatar upload during onboarding
- Multi-book entry during onboarding (one book is enough)
- Step-back navigation (forward-only flow)
- Animation between steps
