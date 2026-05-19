# Pustaka — Phase 3: Member Web

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the complete member-facing Next.js app — auth flow, all 17 screens in Klasik visual style, React Query data fetching, and text-highlight UX. Output is a static export that Nginx serves directly.

**Architecture:** Next.js 15 `output: 'export'`. All data fetched client-side via a typed API client with JWT from localStorage. React Query for caching and polling. Google Sign-In SDK loaded via script tag. Klasik design system implemented as CSS variables + Tailwind custom colors + shared components.

**Tech Stack:** Next.js 15, React 19, TanStack React Query 5, Tailwind CSS 3, TypeScript, Google Sign-In SDK

**Prerequisite:** Phase 2 complete. Backend running at `NEXT_PUBLIC_API_URL` (default `http://localhost:3001`). Reference prototype files in `docs/initial/bookclub-community-platform/project/` for exact visual spec — pixel-match the Klasik designs.

---

## File Map

```
packages/member-web/src/
├── lib/
│   ├── api.ts                  # Typed fetch wrapper with JWT header
│   ├── auth.ts                 # JWT localStorage store + useAuth hook
│   └── queries/
│       ├── stories.ts          # React Query hooks for stories
│       ├── users.ts            # React Query hooks for users
│       ├── events.ts           # React Query hooks for events
│       └── notifications.ts    # React Query hooks + 30s polling
├── components/
│   ├── providers.tsx           # QueryClientProvider + AuthProvider
│   ├── ui/
│   │   ├── Masthead.tsx        # Newspaper masthead with date + edition
│   │   ├── Fleuron.tsx         # Decorative SVG ornament (section break)
│   │   ├── Rule.tsx            # <hr> hairline, thick and thin variants
│   │   ├── Avatar.tsx          # Initials avatar with deterministic color
│   │   ├── StoryCover.tsx      # Generated book cover (colored rect + title)
│   │   └── TabBar.tsx          # Bottom nav: Beranda·Jelajah·✎·Acara·Saya
│   ├── story/
│   │   ├── StoryCard.tsx       # Feed item: number + title + author + meta
│   │   ├── StoryReader.tsx     # Renders story body; attaches selection listener
│   │   ├── HighlightPopover.tsx# Floats on text selection: Sorot·Komentar·…
│   │   ├── HighlightLayer.tsx  # Overlays stored highlights on story text
│   │   ├── CommentComposer.tsx # Modal: blockquote + reaction chips + textarea
│   │   └── CommentThread.tsx   # Threaded list of comments + nested replies
│   └── auth/
│       └── GoogleSignIn.tsx    # Loads Google SDK, renders button, calls backend
├── app/
│   ├── layout.tsx              # Root layout with Providers + Google script
│   ├── page.tsx                # / — Home feed
│   ├── login/
│   │   └── page.tsx            # /login — Login + onboarding (2-step)
│   ├── stories/
│   │   └── [id]/
│   │       ├── page.tsx        # /stories/:id — Story detail
│   │       └── highlights/
│   │           └── page.tsx    # /stories/:id/highlights — Highlights list
│   ├── write/
│   │   └── page.tsx            # /write — Compose editor
│   ├── events/
│   │   ├── page.tsx            # /events — Events list
│   │   └── [id]/
│   │       └── page.tsx        # /events/:id — Event detail + RSVP
│   ├── explore/
│   │   └── page.tsx            # /explore — Search + trending
│   ├── members/
│   │   └── [id]/
│   │       └── page.tsx        # /members/:id — Member profile + shelf
│   └── me/
│       ├── page.tsx            # /me — Own profile
│       └── notifications/
│           └── page.tsx        # /me/notifications
└── __tests__/
    ├── api.test.ts             # API client unit tests
    └── auth.test.ts            # Auth hook unit tests
```

---

### Task 1: API client + Auth store

**Files:**
- Create: `packages/member-web/src/lib/api.ts`
- Create: `packages/member-web/src/lib/auth.ts`
- Create: `packages/member-web/src/__tests__/api.test.ts`

- [ ] **Step 1: Write failing test for API client**

Create `packages/member-web/src/__tests__/api.test.ts`:

```typescript
import { describe, it, expect, beforeEach, vi } from 'vitest'
import { apiClient } from '../lib/api'

describe('apiClient', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', vi.fn())
    localStorage.clear()
  })

  it('adds Authorization header when token exists', async () => {
    localStorage.setItem('pustaka_token', 'test-jwt')
    const mockFetch = vi.fn().mockResolvedValue(new Response('{"ok":true}', { status: 200 }))
    vi.stubGlobal('fetch', mockFetch)

    await apiClient('/health')

    const [, options] = mockFetch.mock.calls[0]
    expect(options.headers.Authorization).toBe('Bearer test-jwt')
  })

  it('does not add Authorization when no token', async () => {
    const mockFetch = vi.fn().mockResolvedValue(new Response('{}', { status: 200 }))
    vi.stubGlobal('fetch', mockFetch)

    await apiClient('/health')

    const [, options] = mockFetch.mock.calls[0]
    expect(options.headers.Authorization).toBeUndefined()
  })
})
```

Create `packages/member-web/vitest.config.ts`:

```typescript
import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    setupFiles:  ['./src/__tests__/setup.ts'],
  },
})
```

Create `packages/member-web/src/__tests__/setup.ts`:

```typescript
import '@testing-library/jest-dom'
```

- [ ] **Step 2: Run — expect FAIL**

```bash
cd packages/member-web && bun test
```

- [ ] **Step 3: Create src/lib/api.ts**

```typescript
const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001'
const TOKEN_KEY = 'pustaka_token'

type ApiOptions = RequestInit & { skipAuth?: boolean }

export async function apiClient<T = unknown>(
  path: string,
  options: ApiOptions = {}
): Promise<T> {
  const { skipAuth = false, ...fetchOptions } = options

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(fetchOptions.headers as Record<string, string> ?? {}),
  }

  if (!skipAuth) {
    const token = localStorage.getItem(TOKEN_KEY)
    if (token) headers['Authorization'] = `Bearer ${token}`
  }

  const res = await fetch(`${API_BASE}/api/v1${path}`, {
    ...fetchOptions,
    headers,
  })

  if (res.status === 204) return undefined as T
  const data = await res.json()
  if (!res.ok) throw Object.assign(new Error(data.error ?? 'API error'), { status: res.status, data })
  return data as T
}

export const TOKEN_STORAGE_KEY = TOKEN_KEY
```

- [ ] **Step 4: Create src/lib/auth.ts**

```typescript
'use client'
import { createContext, useContext, useState, useEffect, type ReactNode } from 'react'
import { TOKEN_STORAGE_KEY, apiClient } from './api'

type AuthUser = {
  id:     string
  name:   string
  role:   'MEMBER' | 'ADMIN'
  status: 'ACTIVE' | 'FROZEN' | 'BANNED'
}

type AuthContextValue = {
  user:    AuthUser | null
  token:   string | null
  loading: boolean
  login:   (idToken: string) => Promise<void>
  logout:  () => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user,    setUser]    = useState<AuthUser | null>(null)
  const [token,   setToken]   = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Restore session from localStorage on mount
    const stored = localStorage.getItem(TOKEN_STORAGE_KEY)
    if (stored) {
      setToken(stored)
      apiClient<{ id: string; name: string; role: 'MEMBER' | 'ADMIN'; status: 'ACTIVE' | 'FROZEN' | 'BANNED' }>('/users/me')
        .then(setUser)
        .catch(() => { localStorage.removeItem(TOKEN_STORAGE_KEY); setToken(null) })
        .finally(() => setLoading(false))
    } else {
      setLoading(false)
    }
  }, [])

  async function login(idToken: string) {
    const res = await apiClient<{ accessToken: string; user: AuthUser }>(
      '/auth/google',
      { method: 'POST', body: JSON.stringify({ idToken }), skipAuth: true }
    )
    localStorage.setItem(TOKEN_STORAGE_KEY, res.accessToken)
    setToken(res.accessToken)
    setUser(res.user)
  }

  function logout() {
    localStorage.removeItem(TOKEN_STORAGE_KEY)
    setToken(null)
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, token, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
```

- [ ] **Step 5: Run tests — expect PASS**

```bash
cd packages/member-web && bun test
```

- [ ] **Step 6: Commit**

```bash
git add packages/member-web/src/lib/ packages/member-web/src/__tests__/ packages/member-web/vitest.config.ts
git commit -m "feat: API client and auth store"
```

---

### Task 2: React Query setup + root layout

**Files:**
- Create: `packages/member-web/src/components/providers.tsx`
- Modify: `packages/member-web/src/app/layout.tsx`

- [ ] **Step 1: Create src/components/providers.tsx**

```tsx
'use client'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { ReactQueryDevtools } from '@tanstack/react-query-devtools'
import { useState, type ReactNode } from 'react'
import { AuthProvider } from '../lib/auth'

export function Providers({ children }: { children: ReactNode }) {
  const [queryClient] = useState(() => new QueryClient({
    defaultOptions: {
      queries: {
        staleTime:        60 * 1000,    // 1 minute
        retry:            1,
        refetchOnWindowFocus: false,
      },
    },
  }))

  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        {children}
      </AuthProvider>
      {process.env.NODE_ENV === 'development' && <ReactQueryDevtools />}
    </QueryClientProvider>
  )
}
```

- [ ] **Step 2: Update src/app/layout.tsx**

```tsx
import type { Metadata } from 'next'
import Script from 'next/script'
import { Providers } from '../components/providers'
import './globals.css'

export const metadata: Metadata = {
  title: 'Pustaka — Bookclub Jepara',
  description: 'Komunitas pembaca dan penulis di Jepara',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <head>
        <Script
          src="https://accounts.google.com/gsi/client"
          strategy="beforeInteractive"
        />
      </head>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  )
}
```

- [ ] **Step 3: Commit**

```bash
git add packages/member-web/src/components/providers.tsx packages/member-web/src/app/layout.tsx
git commit -m "feat: React Query + AuthProvider setup"
```

---

### Task 3: Shared UI components (Klasik design system)

**Files:**
- Create: `packages/member-web/src/components/ui/Fleuron.tsx`
- Create: `packages/member-web/src/components/ui/Rule.tsx`
- Create: `packages/member-web/src/components/ui/Avatar.tsx`
- Create: `packages/member-web/src/components/ui/Masthead.tsx`
- Create: `packages/member-web/src/components/ui/TabBar.tsx`

Reference prototype: `docs/initial/bookclub-community-platform/project/vibe-klasik.jsx` for exact SVG paths, colors, and proportions.

- [ ] **Step 1: Create src/components/ui/Fleuron.tsx**

```tsx
// Decorative section break ornament — matches prototype Fleuron component
export function Fleuron({ color = '#1f1611', size = 18 }: { color?: string; size?: number }) {
  return (
    <svg width={size * 3} height={size} viewBox="0 0 60 20" style={{ display: 'block' }}>
      <line x1="0" y1="10" x2="22" y2="10" stroke={color} strokeWidth="0.5" />
      <line x1="38" y1="10" x2="60" y2="10" stroke={color} strokeWidth="0.5" />
      <path d="M30 4 Q33 7 30 10 Q27 7 30 4 M30 16 Q27 13 30 10 Q33 13 30 16" fill={color} />
      <circle cx="30" cy="10" r="1.2" fill={color} />
    </svg>
  )
}
```

- [ ] **Step 2: Create src/components/ui/Rule.tsx**

```tsx
export function Rule({ thin = false }: { thin?: boolean }) {
  return (
    <hr
      className={thin ? 'rule-thin' : 'rule'}
      style={{ margin: 0 }}
    />
  )
}
```

- [ ] **Step 3: Create src/components/ui/Avatar.tsx**

```tsx
// Initials avatar with deterministic color from name — matches prototype Avatar component
const PALETTES = [
  { bg: '#8b3a2a', fg: '#f5e9d8' },
  { bg: '#3a5a8b', fg: '#e8f0f8' },
  { bg: '#2a6b3a', fg: '#e0f0e3' },
  { bg: '#6b4f2a', fg: '#f5ead8' },
  { bg: '#4a2a6b', fg: '#e8dff5' },
]

function hashName(name: string): number {
  return name.split('').reduce((acc, c) => acc + c.charCodeAt(0), 0)
}

export function Avatar({ name, size = 36 }: { name: string; size?: number }) {
  const { bg, fg } = PALETTES[hashName(name) % PALETTES.length]
  const initials = name
    .split(' ')
    .map(w => w[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()

  return (
    <div
      style={{
        width:           size,
        height:          size,
        borderRadius:    '50%',
        background:      bg,
        color:           fg,
        display:         'flex',
        alignItems:      'center',
        justifyContent:  'center',
        fontSize:        size * 0.38,
        fontFamily:      'var(--font-meta, JetBrains Mono, monospace)',
        fontWeight:      500,
        letterSpacing:   '0.03em',
        flexShrink:      0,
      }}
    >
      {initials}
    </div>
  )
}
```

- [ ] **Step 4: Create src/components/ui/Masthead.tsx**

```tsx
// Newspaper masthead — matches prototype KlasikHome masthead section
export function Masthead({ edition, date }: { edition?: string; date?: string }) {
  const today = date ?? new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })
  return (
    <div style={{ padding: '12px 22px 0' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
        {edition && <span className="smallcaps">{edition}</span>}
        <span className="smallcaps">{today}</span>
      </div>
      <Rule />
      <h1 className="masthead" style={{ fontSize: 44, lineHeight: 1, textAlign: 'center', letterSpacing: '0.01em', margin: '6px 0' }}>
        Pustaka
      </h1>
      <div className="smallcaps" style={{ textAlign: 'center', marginBottom: 4 }}>
        Bookclub Jepara &nbsp;·&nbsp; Sastra &amp; Komunitas
      </div>
      <Rule />
      <Rule thin style={{ marginTop: 2 }} />
    </div>
  )
}

// Import Rule inside same file to avoid circular dep
import { Rule } from './Rule'
```

- [ ] **Step 5: Create src/components/ui/TabBar.tsx**

```tsx
'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

// Matches prototype KlasikTabBar exactly: 5 slots, center slot raised circle (brick)
const tabs = [
  { id: 'home',   href: '/',       label: 'Beranda', icon: HomeIcon },
  { id: 'search', href: '/explore',label: 'Jelajah', icon: SearchIcon },
  { id: 'write',  href: '/write',  label: 'Tulis',   icon: PenIcon, primary: true },
  { id: 'events', href: '/events', label: 'Acara',   icon: CalIcon },
  { id: 'me',     href: '/me',     label: 'Saya',    icon: UserIcon },
]

export function TabBar() {
  const pathname = usePathname()

  return (
    <nav style={{
      position:        'fixed',
      bottom:          0,
      left:            0,
      right:           0,
      background:      'var(--paper)',
      borderTop:       '0.5px solid var(--ink)',
      padding:         '8px 8px 22px',
      display:         'flex',
      justifyContent:  'space-around',
      alignItems:      'center',
      zIndex:          50,
    }}>
      {tabs.map(t => {
        const Icon = t.icon
        const active = pathname === t.href || (t.href !== '/' && pathname.startsWith(t.href))
        if (t.primary) {
          return (
            <Link key={t.id} href={t.href} style={{ flex: 1, display: 'flex', justifyContent: 'center' }}>
              <div style={{
                width: 46, height: 46, borderRadius: '50%',
                background:   'var(--brick)',
                color:        '#f5e9d8',
                display:      'flex',
                alignItems:   'center',
                justifyContent: 'center',
                boxShadow:    '0 4px 12px rgba(139,58,42,0.35)',
                border:       '2px solid var(--paper)',
                marginTop:    -22,
              }}>
                <Icon size={20} color="#f5e9d8" />
              </div>
            </Link>
          )
        }
        return (
          <Link key={t.id} href={t.href} style={{
            display:       'flex',
            flexDirection: 'column',
            alignItems:    'center',
            gap:           3,
            color:         active ? 'var(--brick)' : 'var(--ink-mute)',
            flex:          1,
            textDecoration: 'none',
          }}>
            <Icon size={20} />
            <span style={{ fontSize: 9, letterSpacing: '0.08em', textTransform: 'uppercase', fontFamily: 'var(--font-meta)' }}>
              {t.label}
            </span>
          </Link>
        )
      })}
    </nav>
  )
}

// Inline SVG icon components — match prototype KlasikIcon
function HomeIcon({ size = 20, color = 'currentColor' }: { size?: number; color?: string }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.3"><path d="M3 11l9-7 9 7v9a1 1 0 01-1 1h-5v-7h-6v7H4a1 1 0 01-1-1v-9z"/></svg>
}
function SearchIcon({ size = 20, color = 'currentColor' }: { size?: number; color?: string }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.3"><circle cx="11" cy="11" r="6"/><path d="M20 20l-5-5"/></svg>
}
function PenIcon({ size = 20, color = 'currentColor' }: { size?: number; color?: string }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.3"><path d="M14 4l6 6-11 11H3v-6L14 4z"/><path d="M13 5l6 6"/></svg>
}
function CalIcon({ size = 20, color = 'currentColor' }: { size?: number; color?: string }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.3"><rect x="3" y="5" width="18" height="16" rx="1"/><path d="M3 9h18M8 3v4M16 3v4"/></svg>
}
function UserIcon({ size = 20, color = 'currentColor' }: { size?: number; color?: string }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.3"><circle cx="12" cy="9" r="4"/><path d="M4 21c0-4 4-7 8-7s8 3 8 7"/></svg>
}
```

- [ ] **Step 6: Commit**

```bash
git add packages/member-web/src/components/ui/
git commit -m "feat: Klasik UI components (Fleuron, Rule, Avatar, Masthead, TabBar)"
```

---

### Task 4: React Query hooks

**Files:**
- Create: `packages/member-web/src/lib/queries/stories.ts`
- Create: `packages/member-web/src/lib/queries/users.ts`
- Create: `packages/member-web/src/lib/queries/events.ts`
- Create: `packages/member-web/src/lib/queries/notifications.ts`

- [ ] **Step 1: Create src/lib/queries/stories.ts**

```typescript
import { useQuery, useMutation, useInfiniteQuery, useQueryClient } from '@tanstack/react-query'
import { apiClient } from '../api'

export type Story = {
  id: string; title: string; content: string; type: string; status: string
  readMinutes: number; publishedAt: string | null; createdAt: string
  author: { id: string; name: string; avatarUrl?: string; kecamatan?: string }
  _count: { reactions: number; comments: number; highlights: number }
}

export const storyKeys = {
  all:    ()    => ['stories'] as const,
  feed:   ()    => ['stories', 'feed'] as const,
  detail: (id: string) => ['stories', id] as const,
  highlights: (id: string) => ['stories', id, 'highlights'] as const,
  comments:   (id: string) => ['stories', id, 'comments'] as const,
}

export function useStoriesFeed() {
  return useInfiniteQuery({
    queryKey:       storyKeys.feed(),
    queryFn:        ({ pageParam }) =>
      apiClient<{ stories: Story[]; nextCursor: string | null }>(
        `/stories${pageParam ? `?cursor=${pageParam}` : ''}`
      ),
    initialPageParam: null as string | null,
    getNextPageParam: (last) => last.nextCursor,
  })
}

export function useStory(id: string) {
  return useQuery({
    queryKey: storyKeys.detail(id),
    queryFn:  () => apiClient<Story>(`/stories/${id}`),
  })
}

export function useStoryHighlights(storyId: string) {
  return useQuery({
    queryKey: storyKeys.highlights(storyId),
    queryFn:  () => apiClient<any[]>(`/stories/${storyId}/highlights`),
  })
}

export function useStoryComments(storyId: string) {
  return useQuery({
    queryKey: storyKeys.comments(storyId),
    queryFn:  () => apiClient<any[]>(`/stories/${storyId}/comments`),
  })
}

export function useCreateStory() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (body: { title: string; content: string; type: string }) =>
      apiClient<Story>('/stories', { method: 'POST', body: JSON.stringify(body) }),
    onSuccess: () => qc.invalidateQueries({ queryKey: storyKeys.feed() }),
  })
}

export function usePublishStory() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) =>
      apiClient<Story>(`/stories/${id}/publish`, { method: 'POST' }),
    onSuccess: (_, id) => {
      qc.invalidateQueries({ queryKey: storyKeys.detail(id) })
      qc.invalidateQueries({ queryKey: storyKeys.feed() })
    },
  })
}

export function useReactToStory() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) =>
      apiClient<{ reacted: boolean }>(`/stories/${id}/react`, { method: 'POST' }),
    onSuccess: (_, id) => qc.invalidateQueries({ queryKey: storyKeys.detail(id) }),
  })
}

export function useMarkRead() {
  return useMutation({
    mutationFn: (id: string) =>
      apiClient(`/stories/${id}/read`, { method: 'POST' }),
  })
}

export function useCreateHighlight() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ storyId, ...body }: { storyId: string; startOffset: number; endOffset: number; text: string }) =>
      apiClient(`/stories/${storyId}/highlights`, { method: 'POST', body: JSON.stringify(body) }),
    onSuccess: (_, { storyId }) => qc.invalidateQueries({ queryKey: storyKeys.highlights(storyId) }),
  })
}

export function useCreateStoryComment() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ storyId, ...body }: { storyId: string; content?: string; reaction?: string; parentId?: string }) =>
      apiClient(`/stories/${storyId}/comments`, { method: 'POST', body: JSON.stringify(body) }),
    onSuccess: (_, { storyId }) => qc.invalidateQueries({ queryKey: storyKeys.comments(storyId) }),
  })
}
```

- [ ] **Step 2: Create src/lib/queries/events.ts**

```typescript
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { apiClient } from '../api'

export type Event = {
  id: string; title: string; description: string; location: string
  posterUrl?: string; startTime: string; maxRsvp?: number; status: string
  createdBy: { id: string; name: string }
  _count: { rsvps: number }
}

export const eventKeys = {
  all:    () => ['events'] as const,
  detail: (id: string) => ['events', id] as const,
}

export function useEvents() {
  return useQuery({ queryKey: eventKeys.all(), queryFn: () => apiClient<Event[]>('/events') })
}

export function useEvent(id: string) {
  return useQuery({ queryKey: eventKeys.detail(id), queryFn: () => apiClient<Event>(`/events/${id}`) })
}

export function useRsvp() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, ...body }: { id: string; bookToBring?: string; departureKecamatan?: string }) =>
      apiClient(`/events/${id}/rsvp`, { method: 'POST', body: JSON.stringify(body) }),
    onSuccess: (_, { id }) => qc.invalidateQueries({ queryKey: eventKeys.detail(id) }),
  })
}

export function useCancelRsvp() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => apiClient(`/events/${id}/rsvp`, { method: 'DELETE' }),
    onSuccess: (_, id) => qc.invalidateQueries({ queryKey: eventKeys.detail(id) }),
  })
}
```

- [ ] **Step 3: Create src/lib/queries/users.ts**

```typescript
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { apiClient } from '../api'

export const userKeys = {
  me:     () => ['users', 'me'] as const,
  profile: (id: string) => ['users', id] as const,
  shelf:   (id: string) => ['users', id, 'shelf'] as const,
  myBooks: () => ['users', 'me', 'books'] as const,
}

export function useMe() {
  return useQuery({ queryKey: userKeys.me(), queryFn: () => apiClient<any>('/users/me') })
}

export function useUserProfile(id: string) {
  return useQuery({ queryKey: userKeys.profile(id), queryFn: () => apiClient<any>(`/users/${id}`) })
}

export function useUserShelf(id: string) {
  return useQuery({ queryKey: userKeys.shelf(id), queryFn: () => apiClient<any>(`/users/${id}/shelf`) })
}

export function useMyBooks() {
  return useQuery({ queryKey: userKeys.myBooks(), queryFn: () => apiClient<any[]>('/users/me/books') })
}

export function useAddBook() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (body: { title: string; author: string; rating: number; year?: number }) =>
      apiClient('/users/me/books', { method: 'POST', body: JSON.stringify(body) }),
    onSuccess: () => qc.invalidateQueries({ queryKey: userKeys.myBooks() }),
  })
}

export function useUpdateProfile() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (body: { name?: string; bio?: string; kecamatan?: string }) =>
      apiClient('/users/me', { method: 'PATCH', body: JSON.stringify(body) }),
    onSuccess: () => qc.invalidateQueries({ queryKey: userKeys.me() }),
  })
}

export function useFollow(targetId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: () => apiClient(`/users/${targetId}/follow`, { method: 'POST' }),
    onSuccess: () => qc.invalidateQueries({ queryKey: userKeys.profile(targetId) }),
  })
}
```

- [ ] **Step 4: Create src/lib/queries/notifications.ts**

```typescript
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { apiClient } from '../api'
import { useAuth } from '../auth'

export const notifKeys = { all: () => ['notifications'] as const }

export function useNotifications() {
  const { user } = useAuth()
  return useQuery({
    queryKey:       notifKeys.all(),
    queryFn:        () => apiClient<any[]>('/notifications'),
    refetchInterval: 30_000,   // poll every 30 seconds
    enabled:        !!user,
  })
}

export function useMarkAllRead() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: () => apiClient('/notifications/read-all', { method: 'PATCH' }),
    onSuccess:  () => qc.invalidateQueries({ queryKey: notifKeys.all() }),
  })
}
```

- [ ] **Step 5: Commit**

```bash
git add packages/member-web/src/lib/queries/
git commit -m "feat: React Query hooks for stories, events, users, notifications"
```

---

### Task 5: Auth — Google Sign-In + Login page

**Files:**
- Create: `packages/member-web/src/components/auth/GoogleSignIn.tsx`
- Create: `packages/member-web/src/app/login/page.tsx`

Reference prototype: `docs/initial/bookclub-community-platform/project/klasik-onboard.jsx` — match KlasikLogin and KlasikProfileSetup screens exactly.

- [ ] **Step 1: Create src/components/auth/GoogleSignIn.tsx**

```tsx
'use client'
import { useAuth } from '../../lib/auth'
import { useRouter } from 'next/navigation'

declare global {
  interface Window {
    google: {
      accounts: {
        id: {
          initialize: (config: object) => void
          renderButton: (el: HTMLElement, config: object) => void
          prompt: () => void
        }
      }
    }
  }
}

export function GoogleSignIn() {
  const { login } = useAuth()
  const router    = useRouter()

  function handleCredentialResponse(response: { credential: string }) {
    login(response.credential)
      .then(() => router.push('/'))
      .catch(console.error)
  }

  function initGoogle(el: HTMLDivElement | null) {
    if (!el || !window.google) return
    window.google.accounts.id.initialize({
      client_id:          process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID,
      callback:           handleCredentialResponse,
      auto_select:        false,
      cancel_on_tap_outside: true,
    })
    window.google.accounts.id.renderButton(el, {
      type:  'standard',
      theme: 'outline',
      size:  'large',
      text:  'signin_with',
      locale: 'id',
    })
  }

  return <div ref={initGoogle} style={{ display: 'flex', justifyContent: 'center' }} />
}
```

- [ ] **Step 2: Create src/app/login/page.tsx**

Match prototype `KlasikLogin` + `KlasikProfileSetup` screens. Two-step flow: step 1 = sign-in, step 2 = fill kecamatan + books (shown after first login if kecamatan is null).

```tsx
'use client'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Fleuron }      from '../../components/ui/Fleuron'
import { Rule }         from '../../components/ui/Rule'
import { GoogleSignIn } from '../../components/auth/GoogleSignIn'
import { useAuth }      from '../../lib/auth'
import { useUpdateProfile, useAddBook } from '../../lib/queries/users'

const KECAMATAN = [
  'Jepara', 'Tahunan', 'Mlonggo', 'Bangsri', 'Kembang',
  'Keling', 'Donorojo', 'Pakis Aji', 'Batealit', 'Pecangaan',
  'Kalinyamatan', 'Welahan', 'Mayong', 'Nalumsari', 'Kedung', 'Karimunjawa',
]

export default function LoginPage() {
  const { user, loading } = useAuth()
  const router = useRouter()
  const updateProfile = useUpdateProfile()
  const [kecamatan, setKecamatan] = useState('')
  const [step, setStep] = useState<'login' | 'setup'>('login')

  useEffect(() => {
    if (!loading && user) {
      // If user already has kecamatan, skip setup
      if ((user as any).kecamatan) router.push('/')
      else setStep('setup')
    }
  }, [user, loading])

  async function handleSetupDone() {
    if (!kecamatan) return
    await updateProfile.mutateAsync({ kecamatan })
    router.push('/')
  }

  if (step === 'setup') {
    return (
      <div style={{ minHeight: '100svh', background: 'var(--paper)', padding: '56px 0 110px' }}>
        <div style={{ padding: '14px 22px 0' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span className="smallcaps">Bab Satu</span>
            <span className="smallcaps">Langkah 2 dari 2</span>
          </div>
          <Rule thin style={{ marginTop: 4 }} />
          <h1 className="masthead" style={{ margin: '20px 0 4px', fontSize: 30, lineHeight: 1.05 }}>
            Lengkapi catatan diri
          </h1>
          <p style={{ margin: 0, fontFamily: 'var(--font-body)', fontSize: 14.5, lineHeight: 1.5, color: 'var(--ink-soft)', fontStyle: 'italic' }}>
            Agar kami tahu di mana mencarimu.
          </p>
        </div>
        <div style={{ padding: '24px 22px 0' }}>
          <div className="smallcaps" style={{ marginBottom: 12 }}>Kecamatanmu di Jepara</div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {KECAMATAN.map(k => (
              <button key={k} onClick={() => setKecamatan(k)} style={{
                padding:    '6px 10px',
                border:     kecamatan === k ? '1px solid var(--brick)' : '0.5px solid var(--ink-mute)',
                background: kecamatan === k ? 'var(--brick)' : 'transparent',
                color:      kecamatan === k ? 'var(--paper-3)' : 'var(--ink-soft)',
                fontFamily: 'var(--font-meta)', fontSize: 10.5, cursor: 'pointer',
              }}>{k}</button>
            ))}
          </div>
        </div>
        <div style={{
          position: 'fixed', bottom: 0, left: 0, right: 0,
          background: 'var(--paper)', borderTop: '0.5px solid var(--ink)',
          padding: '14px 22px 28px', display: 'flex', gap: 10,
        }}>
          <button
            onClick={handleSetupDone}
            disabled={!kecamatan || updateProfile.isPending}
            style={{
              flex: 1, padding: '12px 16px', background: 'var(--brick)',
              color: 'var(--paper-3)', border: 'none',
              fontFamily: 'var(--font-meta)', fontSize: 11, letterSpacing: '0.08em',
              textTransform: 'uppercase', opacity: !kecamatan ? 0.5 : 1, cursor: 'pointer',
            }}
          >
            {updateProfile.isPending ? 'Menyimpan...' : 'Lanjutkan →'}
          </button>
        </div>
      </div>
    )
  }

  return (
    <div style={{ minHeight: '100svh', background: 'var(--paper)', display: 'flex', flexDirection: 'column' }}>
      {/* Masthead */}
      <div style={{ padding: '20px 24px 0' }}>
        <Rule style={{ marginBottom: 6 }} />
        <div className="masthead" style={{ fontSize: 52, lineHeight: 1, textAlign: 'center', letterSpacing: '0.01em' }}>
          Pustaka
        </div>
        <div className="smallcaps" style={{ textAlign: 'center', marginTop: 6 }}>
          Bookclub &nbsp;·&nbsp; Jepara
        </div>
        <Rule style={{ marginTop: 8 }} />
        <Rule thin style={{ marginTop: 2 }} />
      </div>

      {/* Hero quote */}
      <div style={{ flex: 1, padding: '40px 28px', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
        <div style={{ textAlign: 'center' }}>
          <span style={{ fontFamily: 'var(--font-display)', fontSize: 80, color: 'var(--brick)', lineHeight: 0.5, display: 'block', height: 28 }}>"</span>
          <p style={{ margin: '0 auto', maxWidth: 280, fontFamily: 'var(--font-display)', fontSize: 24, lineHeight: 1.25, color: 'var(--ink)', textWrap: 'balance' }}>
            Membaca adalah cara terhalus untuk pulang ke rumah seseorang yang belum pernah kau kunjungi.
          </p>
          <div className="smallcaps" style={{ marginTop: 16, color: 'var(--brick)' }}>
            — Anggota Pustaka, Tahunan
          </div>
        </div>
        <div style={{ display: 'flex', justifyContent: 'center', margin: '36px 0 24px' }}>
          <Fleuron />
        </div>
        <p style={{ margin: 0, textAlign: 'center', fontFamily: 'var(--font-body)', fontSize: 14.5, lineHeight: 1.5, color: 'var(--ink-soft)', fontStyle: 'italic', maxWidth: 280, marginLeft: 'auto', marginRight: 'auto' }}>
          Komunitas pembaca dan penulis di Jepara. Tulis cerita, bagi puisi, hadiri kopdar.
        </p>
      </div>

      {/* Login block */}
      <div style={{ padding: '0 24px 36px' }}>
        <Rule thin style={{ marginBottom: 22 }} />
        <GoogleSignIn />
        <div style={{ marginTop: 14, textAlign: 'center', fontFamily: 'var(--font-meta)', fontSize: 10, color: 'var(--ink-mute)', letterSpacing: '0.04em' }}>
          Belum punya akun? Otomatis dibuat saat masuk.
        </div>
        <div style={{ marginTop: 24, paddingTop: 16, borderTop: '0.5px solid var(--border)', textAlign: 'center' }}>
          <div className="smallcaps" style={{ fontSize: 9 }}>Dengan masuk kamu menyetujui Etika Komunitas</div>
        </div>
      </div>
    </div>
  )
}
```

- [ ] **Step 3: Commit**

```bash
git add packages/member-web/src/components/auth/ packages/member-web/src/app/login/
git commit -m "feat: Google Sign-In + login + profile setup screens"
```

---

### Task 6: Home feed page

**Files:**
- Modify: `packages/member-web/src/app/page.tsx`
- Create: `packages/member-web/src/components/story/StoryCard.tsx`

Reference prototype: `docs/initial/bookclub-community-platform/project/vibe-klasik.jsx` — `KlasikHome` component.

- [ ] **Step 1: Create src/components/story/StoryCard.tsx**

```tsx
import { Avatar } from '../ui/Avatar'
import type { Story } from '../../lib/queries/stories'

// List item in feed — numbered, title, author, meta. Matches prototype story list row.
export function StoryCard({ story, index }: { story: Story; index: number }) {
  const no = String(index + 1).padStart(2, '0')
  return (
    <div style={{ display: 'flex', gap: 12, padding: '12px 0', borderTop: index === 0 ? 'none' : '0.5px solid var(--border)' }}>
      <div className="masthead" style={{ fontSize: 22, color: 'var(--brick)', minWidth: 28, lineHeight: 1, fontStyle: 'italic' }}>
        {no}
      </div>
      <div style={{ flex: 1 }}>
        <div className="masthead" style={{ fontSize: 17, lineHeight: 1.15, color: 'var(--ink)' }}>{story.title}</div>
        <div className="smallcaps" style={{ marginTop: 4 }}>{story.author.name}</div>
        <div style={{ marginTop: 6, fontFamily: 'var(--font-meta)', fontSize: 9.5, color: 'var(--ink-mute)', letterSpacing: '0.04em' }}>
          {story.readMinutes} mnt baca &nbsp;·&nbsp; {story._count.reactions} reaksi &nbsp;·&nbsp; {story._count.comments} komentar
        </div>
      </div>
    </div>
  )
}
```

- [ ] **Step 2: Update src/app/page.tsx**

```tsx
'use client'
import Link from 'next/link'
import { useStoriesFeed } from '../lib/queries/stories'
import { Masthead }  from '../components/ui/Masthead'
import { Fleuron }   from '../components/ui/Fleuron'
import { Rule }      from '../components/ui/Rule'
import { TabBar }    from '../components/ui/TabBar'
import { StoryCard } from '../components/story/StoryCard'

export default function HomePage() {
  const { data, fetchNextPage, hasNextPage, isFetchingNextPage } = useStoriesFeed()
  const pages  = data?.pages ?? []
  const stories = pages.flatMap(p => p.stories)
  const featured = stories[0]

  return (
    <div style={{ minHeight: '100svh', background: 'var(--paper)', paddingTop: 0, paddingBottom: 88 }}>
      <Masthead />

      {/* Featured story */}
      {featured && (
        <Link href={`/stories/${featured.id}`} style={{ textDecoration: 'none', color: 'inherit' }}>
          <div style={{ padding: '22px 22px 0' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 10 }}>
              <span className="smallcaps" style={{ color: 'var(--brick)' }}>Tersaji Malam Ini</span>
              <span className="smallcaps">Cerita Pilihan</span>
            </div>
            <h1 className="masthead" style={{ margin: 0, fontSize: 24, lineHeight: 1.05, fontWeight: 400, color: 'var(--ink)' }}>
              {featured.title}
            </h1>
            <div className="smallcaps" style={{ marginTop: 8 }}>oleh {featured.author.name}</div>
            <div style={{ display: 'flex', gap: 10, marginTop: 6, fontFamily: 'var(--font-meta)', fontSize: 10, color: 'var(--ink-mute)' }}>
              <span>{featured.readMinutes} mnt baca</span>
              <span>·</span>
              <span>{featured._count.reactions} reaksi</span>
            </div>
          </div>
        </Link>
      )}

      <div style={{ display: 'flex', justifyContent: 'center', padding: '24px 0 18px' }}>
        <Fleuron />
      </div>

      {/* Story list */}
      <div style={{ padding: '0 22px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 10 }}>
          <span className="smallcaps" style={{ fontSize: 11 }}>Lembaran Baru</span>
        </div>
        <Rule thin style={{ marginBottom: 12 }} />
        {stories.slice(1).map((s, i) => (
          <Link key={s.id} href={`/stories/${s.id}`} style={{ textDecoration: 'none', color: 'inherit', display: 'block' }}>
            <StoryCard story={s} index={i} />
          </Link>
        ))}
        {hasNextPage && (
          <button
            onClick={() => fetchNextPage()}
            disabled={isFetchingNextPage}
            style={{ width: '100%', padding: '12px', marginTop: 16, background: 'transparent', border: '0.5px solid var(--ink)', fontFamily: 'var(--font-meta)', fontSize: 11, letterSpacing: '0.08em', textTransform: 'uppercase', cursor: 'pointer', color: 'var(--ink)' }}
          >
            {isFetchingNextPage ? 'Memuat...' : 'Muat lebih banyak'}
          </button>
        )}
      </div>

      <TabBar />
    </div>
  )
}
```

- [ ] **Step 3: Commit**

```bash
git add packages/member-web/src/app/page.tsx packages/member-web/src/components/story/StoryCard.tsx
git commit -m "feat: home feed page"
```

---

### Task 7: Story detail + highlight UX

**Files:**
- Create: `packages/member-web/src/app/stories/[id]/page.tsx`
- Create: `packages/member-web/src/components/story/HighlightPopover.tsx`
- Create: `packages/member-web/src/components/story/CommentComposer.tsx`
- Create: `packages/member-web/src/components/story/CommentThread.tsx`

Reference prototype: `klasik-discuss.jsx` and `klasik-engage.jsx` for exact UX of text selection popover and comment thread layout.

- [ ] **Step 1: Create src/components/story/HighlightPopover.tsx**

```tsx
'use client'
import { useState, useEffect } from 'react'

type SelectionInfo = { text: string; startOffset: number; endOffset: number; x: number; y: number }

type HighlightPopoverProps = {
  onHighlight: (info: SelectionInfo) => void
  onComment:   (info: SelectionInfo) => void
}

export function HighlightPopover({ onHighlight, onComment }: HighlightPopoverProps) {
  const [selection, setSelection] = useState<SelectionInfo | null>(null)

  useEffect(() => {
    function handleSelectionChange() {
      const sel = window.getSelection()
      if (!sel || sel.rangeCount === 0 || sel.isCollapsed) {
        setSelection(null)
        return
      }
      const range = sel.getRangeAt(0)
      const text  = sel.toString().trim()
      if (!text || text.length < 3) { setSelection(null); return }

      const rect = range.getBoundingClientRect()
      // startOffset/endOffset relative to the story content container
      const container = document.getElementById('story-content')
      if (!container) return

      // Walk the DOM to calculate character offset
      const treeWalker = document.createTreeWalker(container, NodeFilter.SHOW_TEXT)
      let offset = 0
      let startOffset = -1
      let endOffset   = -1

      while (treeWalker.nextNode()) {
        const node = treeWalker.currentNode as Text
        if (node === range.startContainer) startOffset = offset + range.startOffset
        if (node === range.endContainer) { endOffset = offset + range.endOffset; break }
        offset += node.length
      }

      if (startOffset >= 0 && endOffset >= 0) {
        setSelection({ text, startOffset, endOffset, x: rect.left + rect.width / 2, y: rect.top + window.scrollY - 60 })
      }
    }

    document.addEventListener('mouseup',       handleSelectionChange)
    document.addEventListener('touchend',      handleSelectionChange)
    document.addEventListener('selectionchange', handleSelectionChange)
    return () => {
      document.removeEventListener('mouseup',       handleSelectionChange)
      document.removeEventListener('touchend',      handleSelectionChange)
      document.removeEventListener('selectionchange', handleSelectionChange)
    }
  }, [])

  if (!selection) return null

  const actions = [
    { label: '❦ Sorot',    action: () => { onHighlight(selection); setSelection(null) } },
    { label: '✎ Komentar', action: () => { onComment(selection);   setSelection(null) } },
  ]

  return (
    <div style={{
      position:  'absolute',
      left:      selection.x - 100,
      top:       selection.y,
      zIndex:    100,
      background: '#1f1611',
      borderRadius: 4,
      display:   'flex',
      gap:       1,
      boxShadow: '0 4px 16px rgba(0,0,0,0.3)',
    }}>
      {actions.map(a => (
        <button key={a.label} onClick={a.action} style={{
          padding:    '8px 14px',
          background: 'transparent',
          border:     'none',
          color:      '#f5e9d8',
          fontFamily: 'var(--font-meta)',
          fontSize:   11,
          letterSpacing: '0.06em',
          cursor:     'pointer',
          whiteSpace: 'nowrap',
        }}>
          {a.label}
        </button>
      ))}
    </div>
  )
}
```

- [ ] **Step 2: Create src/components/story/CommentComposer.tsx**

```tsx
'use client'
import { useState } from 'react'
import { Rule } from '../ui/Rule'

const STORY_REACTIONS  = ['INDAH', 'MEMBUKA', 'HANGAT', 'MEMBUAT_BERPIKIR', 'PILU'] as const
const STORY_LABELS     = ['Indah', 'Membuka', 'Hangat', 'Membuat Berpikir', 'Pilu']
const HIGHLIGHT_REACTIONS = ['RESONANSI', 'TERCERAHKAN', 'CINTA', 'PERTANYAAN', 'PILU'] as const
const HIGHLIGHT_LABELS    = ['Resonansi', 'Tercerahkan', 'Cinta', 'Pertanyaan', 'Pilu']

type Props = {
  type:         'story' | 'highlight'
  highlightText?: string  // shown as blockquote when type === 'highlight'
  onSubmit:     (body: { content?: string; reaction?: string }) => Promise<void>
  onClose:      () => void
}

export function CommentComposer({ type, highlightText, onSubmit, onClose }: Props) {
  const [content,  setContent]  = useState('')
  const [reaction, setReaction] = useState<string | null>(null)
  const [loading,  setLoading]  = useState(false)

  const reactions = type === 'highlight' ? HIGHLIGHT_REACTIONS : STORY_REACTIONS
  const labels    = type === 'highlight' ? HIGHLIGHT_LABELS    : STORY_LABELS

  async function handleSubmit() {
    if (!content.trim() && !reaction) return
    setLoading(true)
    try {
      await onSubmit({ content: content.trim() || undefined, reaction: reaction ?? undefined })
      onClose()
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{
      position:  'fixed',
      inset:     0,
      background: 'rgba(31,22,17,0.6)',
      zIndex:    200,
      display:   'flex',
      alignItems: 'flex-end',
    }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose() }}
    >
      <div style={{
        width:      '100%',
        background: 'var(--paper)',
        borderTop:  '1px solid var(--ink)',
        padding:    '18px 22px 36px',
        maxHeight:  '70vh',
        overflowY:  'auto',
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 14 }}>
          <span className="smallcaps">{type === 'highlight' ? 'Komentar Sorotan' : 'Komentar Cerita'}</span>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--ink-mute)', fontSize: 18 }}>×</button>
        </div>

        {highlightText && (
          <blockquote style={{
            borderLeft:  '3px solid var(--brick)',
            paddingLeft: 12,
            marginBottom: 16,
            fontFamily:  'var(--font-body)',
            fontSize:    14,
            fontStyle:   'italic',
            color:       'var(--ink-soft)',
          }}>
            "{highlightText}"
          </blockquote>
        )}

        {/* Reaction chips */}
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 14 }}>
          {reactions.map((r, i) => (
            <button key={r} onClick={() => setReaction(reaction === r ? null : r)} style={{
              padding:    '5px 12px',
              border:     reaction === r ? '1px solid var(--brick)' : '0.5px solid var(--ink-mute)',
              background: reaction === r ? 'var(--brick)'           : 'transparent',
              color:      reaction === r ? 'var(--paper-3)'         : 'var(--ink-soft)',
              fontFamily: 'var(--font-meta)', fontSize: 10.5, cursor: 'pointer',
            }}>
              {labels[i]}
            </button>
          ))}
        </div>

        <textarea
          value={content}
          onChange={e => setContent(e.target.value)}
          placeholder="Tulis komentarmu..."
          rows={4}
          style={{
            width:      '100%',
            background: 'var(--paper-2)',
            border:     '0.5px solid var(--ink-mute)',
            padding:    '10px 12px',
            fontFamily: 'var(--font-body)',
            fontSize:   15,
            color:      'var(--ink)',
            resize:     'none',
            boxSizing:  'border-box',
          }}
        />

        <button
          onClick={handleSubmit}
          disabled={loading || (!content.trim() && !reaction)}
          style={{
            marginTop:   12,
            width:       '100%',
            padding:     '12px',
            background:  'var(--brick)',
            color:       'var(--paper-3)',
            border:      'none',
            fontFamily:  'var(--font-meta)',
            fontSize:    11,
            letterSpacing: '0.08em',
            textTransform: 'uppercase',
            cursor:      'pointer',
            opacity:     loading || (!content.trim() && !reaction) ? 0.5 : 1,
          }}
        >
          {loading ? 'Mengirim...' : 'Kirim Komentar'}
        </button>
      </div>
    </div>
  )
}
```

- [ ] **Step 3: Create src/components/story/CommentThread.tsx**

```tsx
import { Avatar } from '../ui/Avatar'

type Comment = {
  id: string; content?: string | null; reaction?: string | null; createdAt: string
  user: { id: string; name: string; avatarUrl?: string }
  replies?: Comment[]
}

const REACTION_LABELS: Record<string, string> = {
  INDAH: 'Indah', MEMBUKA: 'Membuka', HANGAT: 'Hangat', MEMBUAT_BERPIKIR: 'Membuat Berpikir', PILU: 'Pilu',
  RESONANSI: 'Resonansi', TERCERAHKAN: 'Tercerahkan', CINTA: 'Cinta', PERTANYAAN: 'Pertanyaan',
}

function CommentItem({ comment, authorId, isReply = false }: { comment: Comment; authorId?: string; isReply?: boolean }) {
  return (
    <div style={{ display: 'flex', gap: 10, padding: isReply ? '8px 0 8px 36px' : '10px 0', borderTop: '0.5px solid var(--border)' }}>
      <Avatar name={comment.user.name} size={28} />
      <div style={{ flex: 1 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
          <span style={{ fontFamily: 'var(--font-display)', fontSize: 13, color: 'var(--ink)' }}>
            {comment.user.name}
            {comment.user.id === authorId && (
              <span style={{ marginLeft: 6, fontSize: 9, padding: '1px 5px', background: 'var(--brick)', color: 'var(--paper-3)', fontFamily: 'var(--font-meta)' }}>
                Penulis
              </span>
            )}
          </span>
          <span style={{ fontFamily: 'var(--font-meta)', fontSize: 9, color: 'var(--ink-faint)' }}>
            {new Date(comment.createdAt).toLocaleDateString('id-ID')}
          </span>
        </div>
        {comment.reaction && (
          <div style={{ marginTop: 3, fontFamily: 'var(--font-meta)', fontSize: 10, color: 'var(--brick)' }}>
            {REACTION_LABELS[comment.reaction] ?? comment.reaction}
          </div>
        )}
        {comment.content && (
          <div style={{ marginTop: 3, fontFamily: 'var(--font-body)', fontSize: 13.5, lineHeight: 1.45, color: 'var(--ink-soft)', fontStyle: 'italic' }}>
            "{comment.content}"
          </div>
        )}
        {comment.replies?.map(r => <CommentItem key={r.id} comment={r} authorId={authorId} isReply />)}
      </div>
    </div>
  )
}

export function CommentThread({ comments, authorId }: { comments: Comment[]; authorId?: string }) {
  if (comments.length === 0) {
    return <p style={{ fontFamily: 'var(--font-body)', fontSize: 14, color: 'var(--ink-mute)', fontStyle: 'italic', padding: '16px 0' }}>Belum ada komentar.</p>
  }
  return (
    <div>
      {comments.map(c => <CommentItem key={c.id} comment={c} authorId={authorId} />)}
    </div>
  )
}
```

- [ ] **Step 4: Create src/app/stories/[id]/page.tsx**

Reference prototype `KlasikStory` + `KlasikEngage` for reading layout, drop-cap, highlight overlay, reactions strip. Keep close to prototype design.

```tsx
'use client'
import { useState, use } from 'react'
import { useRouter }   from 'next/navigation'
import { useStory, useStoryHighlights, useStoryComments, useReactToStory, useMarkRead, useCreateHighlight, useCreateStoryComment } from '../../../lib/queries/stories'
import { Fleuron }            from '../../../components/ui/Fleuron'
import { Rule }               from '../../../components/ui/Rule'
import { TabBar }             from '../../../components/ui/TabBar'
import { HighlightPopover }   from '../../../components/story/HighlightPopover'
import { CommentComposer }    from '../../../components/story/CommentComposer'
import { CommentThread }      from '../../../components/story/CommentThread'

export default function StoryPage({ params }: { params: Promise<{ id: string }> }) {
  const { id }      = use(params)
  const router      = useRouter()
  const { data: story } = useStory(id)
  const { data: highlights = [] } = useStoryHighlights(id)
  const { data: comments  = [] } = useStoryComments(id)

  const reactMutation    = useReactToStory()
  const markReadMutation = useMarkRead()
  const addHighlight     = useCreateHighlight()
  const addComment       = useCreateStoryComment()

  const [composerMode, setComposerMode]   = useState<null | 'story' | 'highlight'>(null)
  const [pendingSelection, setPending]    = useState<any>(null)
  const [activeTab, setActiveTab]         = useState<'cerita' | 'sorotan'>('cerita')

  // Mark as read once loaded
  useState(() => { if (story) markReadMutation.mutate(id) })

  if (!story) return <div style={{ minHeight: '100svh', background: 'var(--paper)' }} />

  function handleHighlight(sel: any) {
    addHighlight.mutate({ storyId: id, ...sel })
  }

  function handleCommentOpen(sel: any) {
    setPending(sel)
    setComposerMode('highlight')
  }

  return (
    <div style={{ minHeight: '100svh', background: 'var(--paper)', paddingTop: 56, paddingBottom: 88, position: 'relative' }}>
      {/* Top chrome */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 18px 8px' }}>
        <button onClick={() => router.back()} className="smallcaps" style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 10, color: 'var(--ink)' }}>
          ← Kembali
        </button>
        <span className="masthead" style={{ fontSize: 14, letterSpacing: '0.04em' }}>Pustaka</span>
        <div />
      </div>
      <Rule thin style={{ margin: '0 18px' }} />

      {/* Title */}
      <div style={{ padding: '24px 22px 0', textAlign: 'center' }}>
        <div className="smallcaps" style={{ color: 'var(--brick)' }}>{story.type}</div>
        <h1 className="masthead" style={{ marginTop: 8, marginBottom: 8, fontSize: 30, lineHeight: 1.05 }}>
          {story.title}
        </h1>
        <div style={{ display: 'flex', justifyContent: 'center' }}><Fleuron size={14} /></div>
        <div className="smallcaps" style={{ marginTop: 8 }}>
          oleh <span style={{ color: 'var(--ink)' }}>{story.author.name}</span>
        </div>
        <div style={{ marginTop: 6, fontFamily: 'var(--font-meta)', fontSize: 10, color: 'var(--ink-mute)' }}>
          {story.readMinutes} menit baca &nbsp;·&nbsp; {story._count.reactions} reaksi
        </div>
      </div>

      {/* Story body */}
      <div
        id="story-content"
        style={{ padding: '14px 22px 0', fontFamily: 'var(--font-body)', userSelect: 'text', position: 'relative' }}
      >
        {story.content.split('\n\n').map((para, i) => (
          <p key={i} style={{ margin: '0 0 14px', fontSize: 16, lineHeight: 1.55, color: 'var(--ink-soft)', textAlign: 'justify' }}>
            {i === 0 && (
              <span style={{ fontFamily: 'var(--font-display)', fontSize: 56, lineHeight: 0.85, float: 'left', padding: '6px 8px 0 0', color: 'var(--brick)' }}>
                {para[0]}
              </span>
            )}
            {i === 0 ? para.slice(1) : para}
          </p>
        ))}
        <HighlightPopover onHighlight={handleHighlight} onComment={handleCommentOpen} />
      </div>

      {/* Reactions strip */}
      <div style={{ padding: '14px 22px 0' }}>
        <Rule thin />
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 0' }}>
          <button onClick={() => reactMutation.mutate(id)} style={{ display: 'flex', gap: 12, alignItems: 'center', background: 'none', border: 'none', cursor: 'pointer' }}>
            <span style={{ fontFamily: 'var(--font-display)', fontSize: 16, color: 'var(--brick)' }}>❦</span>
            <span style={{ fontFamily: 'var(--font-meta)', fontSize: 11 }}>{story._count.reactions} apresiasi</span>
          </button>
          <button onClick={() => setComposerMode('story')} style={{ display: 'flex', gap: 8, alignItems: 'center', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--ink-soft)', fontFamily: 'var(--font-meta)', fontSize: 11 }}>
            ✎ Komentar
          </button>
        </div>
        <Rule thin />
      </div>

      {/* Comments / highlights tabs */}
      <div style={{ padding: '18px 22px 0' }}>
        <div style={{ display: 'flex', borderBottom: '0.5px solid var(--ink)', marginBottom: 12 }}>
          {(['cerita', 'sorotan'] as const).map(t => (
            <button key={t} onClick={() => setActiveTab(t)} style={{
              flex: 1, padding: '10px 0', textAlign: 'center', background: 'none', border: 'none', cursor: 'pointer',
              borderBottom: activeTab === t ? '2px solid var(--brick)' : 'none',
              marginBottom: -1,
              fontFamily: 'var(--font-display)', fontSize: 14,
              color: activeTab === t ? 'var(--brick)' : 'var(--ink-mute)',
            }}>
              {t === 'cerita' ? `Diskusi Cerita (${comments.length})` : `Sorotan Kalimat (${highlights.length})`}
            </button>
          ))}
        </div>

        {activeTab === 'cerita' && <CommentThread comments={comments} authorId={story.author.id} />}
        {activeTab === 'sorotan' && (
          <div>
            {highlights.map((h: any) => (
              <div key={h.id} style={{ padding: '12px 0', borderBottom: '0.5px solid var(--border)' }}>
                {h.isEdited && (
                  <div style={{ fontFamily: 'var(--font-meta)', fontSize: 9.5, color: 'var(--brick)', marginBottom: 4 }}>
                    Author telah mengedit bagian ini
                  </div>
                )}
                <blockquote style={{ borderLeft: '3px solid var(--brick)', paddingLeft: 10, margin: '0 0 6px', fontFamily: 'var(--font-body)', fontSize: 14, fontStyle: 'italic', color: 'var(--ink-soft)' }}>
                  "{h.text}"
                </blockquote>
                <div style={{ fontFamily: 'var(--font-meta)', fontSize: 10, color: 'var(--ink-mute)' }}>
                  {h.user.name} · {h._count.comments} komentar
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Comment composer modal */}
      {composerMode && (
        <CommentComposer
          type={composerMode}
          highlightText={composerMode === 'highlight' ? pendingSelection?.text : undefined}
          onSubmit={body => addComment.mutateAsync({ storyId: id, ...body })}
          onClose={() => { setComposerMode(null); setPending(null) }}
        />
      )}

      <TabBar />
    </div>
  )
}
```

- [ ] **Step 5: Commit**

```bash
git add packages/member-web/src/app/stories/ packages/member-web/src/components/story/
git commit -m "feat: story detail with highlight selection and comment composer"
```

---

### Task 8: Remaining member screens

For each screen below: create the file, implement close to the prototype design using Klasik tokens, wire up the relevant React Query hooks, add TabBar. Match the JSX prototype in `docs/initial/bookclub-community-platform/project/` for layout and visual decisions.

- [ ] **Step 1: Write screen `/write` — Compose editor**

Create `packages/member-web/src/app/write/page.tsx`. Reference prototype `klasik-compose.jsx`.

Key elements: text area for content, input for title, dropdown for type (CERPEN/PUISI/ESAI/LAINNYA), "Simpan Draf" button (`useCreateStory`), "Terbitkan" button (`usePublishStory`). Redirect to story page after publish.

```tsx
'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useCreateStory, usePublishStory } from '../../lib/queries/stories'
import { Rule } from '../../components/ui/Rule'

export default function WritePage() {
  const router  = useRouter()
  const create  = useCreateStory()
  const publish = usePublishStory()
  const [title,   setTitle]   = useState('')
  const [content, setContent] = useState('')
  const [type,    setType]    = useState('CERPEN')

  async function handlePublish() {
    const story = await create.mutateAsync({ title, content, type })
    await publish.mutateAsync(story.id)
    router.push(`/stories/${story.id}`)
  }

  async function handleDraft() {
    await create.mutateAsync({ title, content, type })
    router.push('/me')
  }

  return (
    <div style={{ minHeight: '100svh', background: 'var(--paper)', paddingTop: 56, paddingBottom: 0 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 18px 8px' }}>
        <button onClick={() => router.back()} className="smallcaps" style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 10, color: 'var(--ink)' }}>
          ← Batal
        </button>
        <span className="masthead" style={{ fontSize: 14 }}>Tulis</span>
        <div style={{ display: 'flex', gap: 8 }}>
          <button onClick={handleDraft} disabled={create.isPending} style={{ background: 'none', border: '0.5px solid var(--ink)', padding: '6px 12px', fontFamily: 'var(--font-meta)', fontSize: 10, letterSpacing: '0.06em', textTransform: 'uppercase', cursor: 'pointer', color: 'var(--ink)' }}>
            Draf
          </button>
          <button onClick={handlePublish} disabled={!title || !content || create.isPending} style={{ background: 'var(--brick)', border: 'none', padding: '6px 12px', color: 'var(--paper-3)', fontFamily: 'var(--font-meta)', fontSize: 10, letterSpacing: '0.06em', textTransform: 'uppercase', cursor: 'pointer' }}>
            Terbitkan
          </button>
        </div>
      </div>
      <Rule thin style={{ margin: '0 18px' }} />

      <div style={{ padding: '22px 22px 0' }}>
        <select value={type} onChange={e => setType(e.target.value)} style={{ fontFamily: 'var(--font-meta)', fontSize: 10, letterSpacing: '0.06em', textTransform: 'uppercase', background: 'transparent', border: '0.5px solid var(--ink-mute)', padding: '4px 8px', marginBottom: 16, color: 'var(--ink-mute)' }}>
          {['CERPEN', 'PUISI', 'ESAI', 'LAINNYA'].map(t => <option key={t}>{t}</option>)}
        </select>
        <input
          value={title}
          onChange={e => setTitle(e.target.value)}
          placeholder="Judul tulisanmu..."
          style={{ display: 'block', width: '100%', background: 'transparent', border: 'none', borderBottom: '1px solid var(--ink)', paddingBottom: 8, marginBottom: 22, fontFamily: 'var(--font-display)', fontSize: 24, color: 'var(--ink)', outline: 'none', boxSizing: 'border-box' }}
        />
        <textarea
          value={content}
          onChange={e => setContent(e.target.value)}
          placeholder="Mulai menulis..."
          style={{ display: 'block', width: '100%', minHeight: 'calc(100svh - 200px)', background: 'transparent', border: 'none', fontFamily: 'var(--font-body)', fontSize: 16, lineHeight: 1.7, color: 'var(--ink-soft)', outline: 'none', resize: 'none', boxSizing: 'border-box' }}
        />
      </div>
    </div>
  )
}
```

- [ ] **Step 2: Write screens `/events` and `/events/[id]`**

Create `packages/member-web/src/app/events/page.tsx`. Reference `klasik-events.jsx`. Use `useEvents()`. Show event cards with countdown, RSVP count.

Create `packages/member-web/src/app/events/[id]/page.tsx`. Reference `klasik-events.jsx` detail screen. Use `useEvent(id)` + `useRsvp()`. Show event info, poster if available, RSVP form (bookToBring + departureKecamatan select from JEPARA list).

- [ ] **Step 3: Write screen `/explore`**

Create `packages/member-web/src/app/explore/page.tsx`. Reference `klasik-social.jsx` — `KlasikSearch`. Controlled text input filters story feed via `useStoriesFeed` or a direct API call. Show trending tags as static chips (topics from stories). Show member list snippet below.

- [ ] **Step 4: Write screen `/members/[id]`**

Create `packages/member-web/src/app/members/[id]/page.tsx`. Reference `klasik-social.jsx` — `KlasikBookshelf`. Use `useUserProfile(id)` + `useUserShelf(id)`. Show member header (Avatar, name, kecamatan, stats), tab bar (Rak Baca / Cerita / Acara), bookshelf grid by year.

- [ ] **Step 5: Write screens `/me` and `/me/notifications`**

Create `packages/member-web/src/app/me/page.tsx`. Reference `klasik-social.jsx` — `KlasikProfile`. Use `useMe()`. Show own stats, tab bar (Cerita / Rak Baca / Disukai), story list.

Create `packages/member-web/src/app/me/notifications/page.tsx`. Reference `klasik-social.jsx` — `KlasikNotifications`. Use `useNotifications()` (polls every 30s). Filter chips: Semua / Belum dibaca / Sorotan / Acara. `useMarkAllRead()` on "Tandai dibaca".

- [ ] **Step 6: Commit all remaining screens**

```bash
git add packages/member-web/src/app/
git commit -m "feat: write, events, explore, member profile, own profile, notifications screens"
```

---

### Task 9: Static export verification

- [ ] **Step 1: Build static export**

```bash
cd packages/member-web && bun run build
```

Expected: `out/` folder with `index.html`, `login/index.html`, `events/index.html`, etc. No `[dynamic]` folder issues — Next.js static export requires all dynamic routes to use `generateStaticParams` or be client-rendered without SSG data. Since we use CSR throughout, all pages export as shells. If Next warns about dynamic routes, add to each dynamic page file:

```typescript
export const dynamic = 'force-static'
```

- [ ] **Step 2: Serve locally and smoke test**

```bash
# Serve out/ with a local static server
cd packages/member-web && bunx serve out -p 3000
```

Open `http://localhost:3000` — verify: home loads (shows "Pustaka" masthead + empty feed if no backend), login page opens, navigation between tabs works.

- [ ] **Step 3: Commit**

```bash
git add packages/member-web/
git commit -m "chore: verified member-web static export"
```

---

**Phase 3 complete.** Member web is a working static export matching the Klasik design. Proceed to Phase 4 (Admin Web).
