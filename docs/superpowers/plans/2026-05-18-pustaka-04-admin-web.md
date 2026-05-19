# Pustaka — Phase 4: Admin Web

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the admin-facing Next.js app — auth guard, AdminShell layout, dashboard, member management, content moderation, Jepara heatmap, and events management. Output is a static export served by Nginx.

**Architecture:** Next.js 15 `output: 'export'`. All data fetched client-side via typed API client with JWT from localStorage. Admin role check on every protected route — redirect to `/login` if role !== `ADMIN`. Same Klasik design tokens as member-web. Leaflet.js loaded client-side (no SSR) for the heatmap.

**Tech Stack:** Next.js 15, React 19, TanStack React Query 5, Tailwind CSS 3, Leaflet.js, TypeScript

**Prerequisite:** Phase 2 complete. Backend running at `NEXT_PUBLIC_API_URL`. Reference `docs/initial/bookclub-community-platform/project/klasik-admin-1.jsx` for visual spec — pixel-match these designs.

---

## File Map

```
packages/admin-web/
├── next.config.ts
├── tailwind.config.ts
├── tsconfig.json
├── package.json
├── public/
├── src/
│   ├── lib/
│   │   ├── api.ts                  # Typed fetch wrapper with JWT header
│   │   ├── auth.ts                 # JWT localStorage store + useAdminAuth hook
│   │   └── queries/
│   │       ├── users.ts            # React Query hooks for admin user ops
│   │       ├── stories.ts          # React Query hooks for admin story ops
│   │       ├── reports.ts          # React Query hooks for reports
│   │       ├── events.ts           # React Query hooks for admin event ops
│   │       └── map.ts              # React Query hook for heatmap data
│   ├── components/
│   │   ├── providers.tsx           # QueryClientProvider + AuthProvider
│   │   ├── AdminShell.tsx          # Sidebar + topbar layout shell
│   │   ├── ui/
│   │   │   ├── Avatar.tsx          # Initials avatar (same as member-web)
│   │   │   ├── StatusBadge.tsx     # ACTIVE/FROZEN/BANNED colored pill
│   │   │   └── KpiCard.tsx         # Dashboard stat card
│   │   └── guards/
│   │       └── AdminGuard.tsx      # Redirect-to-login wrapper for ADMIN role
│   └── app/
│       ├── layout.tsx              # Root layout with Providers
│       ├── login/
│       │   └── page.tsx            # /login — Google Sign-In (admin entry)
│       ├── page.tsx                # / — Dashboard
│       ├── members/
│       │   ├── page.tsx            # /members — Members list
│       │   └── [id]/
│       │       └── page.tsx        # /members/:id — Member detail
│       ├── stories/
│       │   ├── page.tsx            # /stories — Moderation queue
│       │   └── [id]/
│       │       └── page.tsx        # /stories/:id — Story review
│       ├── map/
│       │   └── page.tsx            # /map — Jepara heatmap
│       └── events/
│           ├── page.tsx            # /events — Events list
│           ├── new/
│           │   └── page.tsx        # /events/new — Create event form
│           └── [id]/
│               └── edit/
│                   └── page.tsx    # /events/:id/edit — Edit event form
```

---

### Task 1: Scaffold Admin-Web Package

**Files:**
- Create: `packages/admin-web/package.json`
- Create: `packages/admin-web/next.config.ts`
- Create: `packages/admin-web/tailwind.config.ts`
- Create: `packages/admin-web/tsconfig.json`
- Create: `packages/admin-web/src/app/globals.css`
- Create: `packages/admin-web/src/app/layout.tsx`
- Create: `packages/admin-web/src/components/providers.tsx`

- [ ] **Step 1: Create package.json**

```json
{
  "name": "admin-web",
  "version": "0.1.0",
  "private": true,
  "scripts": {
    "dev": "next dev -p 3002",
    "build": "next build",
    "start": "next start -p 3002"
  },
  "dependencies": {
    "next": "^15.0.0",
    "react": "^19.0.0",
    "react-dom": "^19.0.0",
    "@tanstack/react-query": "^5.0.0",
    "leaflet": "^1.9.4",
    "@types/leaflet": "^1.9.0"
  },
  "devDependencies": {
    "@types/node": "^22",
    "@types/react": "^19",
    "@types/react-dom": "^19",
    "typescript": "^5",
    "tailwindcss": "^3",
    "autoprefixer": "^10",
    "postcss": "^8"
  }
}
```

- [ ] **Step 2: Create next.config.ts**

```typescript
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  output: 'export',
  trailingSlash: true,
}

export default nextConfig
```

- [ ] **Step 3: Create tailwind.config.ts**

```typescript
import type { Config } from 'tailwindcss'

const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        paper:   '#f5e9d8',
        paper2:  '#ede0cb',
        paper3:  '#f9f3ea',
        brick:   '#8b3a2a',
        ink:     '#1f1611',
        'ink-soft':  '#3d2b1f',
        'ink-mute':  '#7a5c4a',
        'ink-faint': '#b09070',
        gold:    '#e8c97a',
      },
      fontFamily: {
        display: ['Playfair Display', 'Georgia', 'serif'],
        body:    ['Lora', 'Georgia', 'serif'],
        meta:    ['JetBrains Mono', 'monospace'],
      },
    },
  },
  plugins: [],
}

export default config
```

- [ ] **Step 4: Create tsconfig.json**

```json
{
  "compilerOptions": {
    "target": "ES2017",
    "lib": ["dom", "dom.iterable", "esnext"],
    "allowJs": true,
    "skipLibCheck": true,
    "strict": true,
    "noEmit": true,
    "esModuleInterop": true,
    "module": "esnext",
    "moduleResolution": "bundler",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "jsx": "preserve",
    "incremental": true,
    "plugins": [{ "name": "next" }],
    "paths": { "@/*": ["./src/*"] }
  },
  "include": ["next-env.d.ts", "**/*.ts", "**/*.tsx", ".next/types/**/*.ts"],
  "exclude": ["node_modules"]
}
```

- [ ] **Step 5: Create globals.css with Klasik design tokens**

```css
@import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,700;1,400&family=Lora:ital,wght@0,400;0,600;1,400&family=JetBrains+Mono:wght@400;500&display=swap');
@tailwind base;
@tailwind components;
@tailwind utilities;

:root {
  --paper:    #f5e9d8;
  --paper-2:  #ede0cb;
  --paper-3:  #f9f3ea;
  --brick:    #8b3a2a;
  --ink:      #1f1611;
  --ink-soft: #3d2b1f;
  --ink-mute: #7a5c4a;
  --ink-faint:#b09070;
  --border:   rgba(31,22,17,0.15);
  --gold:     #e8c97a;
  --font-display: 'Playfair Display', Georgia, serif;
  --font-body:    'Lora', Georgia, serif;
  --font-meta:    'JetBrains Mono', monospace;
}

body {
  background: var(--paper);
  color: var(--ink);
  font-family: var(--font-body);
}

.masthead { font-family: var(--font-display); }
.smallcaps {
  font-family: var(--font-meta);
  font-size: 9px;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--ink-mute);
}
.rule {
  border: none;
  border-top: 0.5px solid var(--ink);
  margin: 0;
}
```

- [ ] **Step 6: Create root layout**

`src/app/layout.tsx`:
```typescript
import type { Metadata } from 'next'
import './globals.css'
import { Providers } from '@/components/providers'

export const metadata: Metadata = {
  title: 'Pustaka Admin',
  description: 'Pengelolaan Bookclub Jepara',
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

- [ ] **Step 7: Create Providers component**

`src/components/providers.tsx`:
```typescript
'use client'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { AuthProvider } from '@/lib/auth'
import { useState } from 'react'

export function Providers({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(() => new QueryClient({
    defaultOptions: { queries: { staleTime: 30_000 } },
  }))
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>{children}</AuthProvider>
    </QueryClientProvider>
  )
}
```

- [ ] **Step 8: Install dependencies**

```bash
cd packages/admin-web && bun install
```

Expected: packages installed, no errors.

- [ ] **Step 9: Commit**

```bash
git add packages/admin-web/
git commit -m "feat(admin-web): scaffold Next.js package with Klasik design tokens"
```

---

### Task 2: API Client + Auth Store + AdminGuard

**Files:**
- Create: `packages/admin-web/src/lib/api.ts`
- Create: `packages/admin-web/src/lib/auth.ts`
- Create: `packages/admin-web/src/components/guards/AdminGuard.tsx`
- Create: `packages/admin-web/src/app/login/page.tsx`

- [ ] **Step 1: Create api.ts**

`src/lib/api.ts`:
```typescript
const BASE = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001'

export async function apiClient<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const token = typeof window !== 'undefined'
    ? localStorage.getItem('admin_token')
    : null

  const res = await fetch(`${BASE}/api/v1${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  })

  if (!res.ok) {
    const body = await res.json().catch(() => ({}))
    throw new Error((body as { error?: string }).error ?? `HTTP ${res.status}`)
  }

  return res.json() as Promise<T>
}
```

- [ ] **Step 2: Create auth.ts**

`src/lib/auth.ts`:
```typescript
'use client'
import {
  createContext, useContext, useEffect, useState, type ReactNode,
} from 'react'
import { apiClient } from './api'

interface AdminUser {
  id: string
  name: string
  email: string
  role: 'ADMIN' | 'MEMBER'
  status: string
}

interface AuthState {
  user: AdminUser | null
  token: string | null
  login: (idToken: string) => Promise<void>
  logout: () => void
}

const AuthCtx = createContext<AuthState | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AdminUser | null>(null)
  const [token, setToken] = useState<string | null>(null)

  useEffect(() => {
    const stored = localStorage.getItem('admin_token')
    const storedUser = localStorage.getItem('admin_user')
    if (stored && storedUser) {
      setToken(stored)
      setUser(JSON.parse(storedUser) as AdminUser)
    }
  }, [])

  async function login(idToken: string) {
    const res = await apiClient<{ accessToken: string; user: AdminUser }>(
      '/auth/google',
      { method: 'POST', body: JSON.stringify({ idToken }) },
    )
    localStorage.setItem('admin_token', res.accessToken)
    localStorage.setItem('admin_user', JSON.stringify(res.user))
    setToken(res.accessToken)
    setUser(res.user)
  }

  function logout() {
    localStorage.removeItem('admin_token')
    localStorage.removeItem('admin_user')
    setToken(null)
    setUser(null)
  }

  return (
    <AuthCtx.Provider value={{ user, token, login, logout }}>
      {children}
    </AuthCtx.Provider>
  )
}

export function useAdminAuth() {
  const ctx = useContext(AuthCtx)
  if (!ctx) throw new Error('useAdminAuth must be inside AuthProvider')
  return ctx
}
```

- [ ] **Step 3: Create AdminGuard**

`src/components/guards/AdminGuard.tsx`:
```typescript
'use client'
import { useEffect, type ReactNode } from 'react'
import { useRouter } from 'next/navigation'
import { useAdminAuth } from '@/lib/auth'

export function AdminGuard({ children }: { children: ReactNode }) {
  const { user, token } = useAdminAuth()
  const router = useRouter()

  useEffect(() => {
    // Wait for hydration — if no token at all, redirect
    if (token === null && typeof window !== 'undefined') {
      const stored = localStorage.getItem('admin_token')
      if (!stored) {
        router.replace('/login')
        return
      }
    }
    if (user && user.role !== 'ADMIN') {
      router.replace('/login')
    }
  }, [user, token, router])

  if (!user) return null  // hydrating

  return <>{children}</>
}
```

- [ ] **Step 4: Create login page**

`src/app/login/page.tsx`:
```typescript
'use client'
import { useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { useAdminAuth } from '@/lib/auth'

declare global {
  interface Window {
    google?: {
      accounts: {
        id: {
          initialize: (cfg: { client_id: string; callback: (r: { credential: string }) => void }) => void
          renderButton: (el: HTMLElement, cfg: object) => void
        }
      }
    }
  }
}

export default function AdminLoginPage() {
  const { login, user } = useAdminAuth()
  const router = useRouter()
  const btnRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (user?.role === 'ADMIN') { router.replace('/'); return }
  }, [user, router])

  useEffect(() => {
    const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID ?? ''
    function initGoogle() {
      window.google?.accounts.id.initialize({
        client_id: clientId,
        callback: async ({ credential }) => {
          try {
            await login(credential)
            router.replace('/')
          } catch {
            alert('Akses ditolak. Pastikan akun ini terdaftar sebagai Admin.')
          }
        },
      })
      if (btnRef.current) {
        window.google?.accounts.id.renderButton(btnRef.current, {
          theme: 'outline', size: 'large', text: 'signin_with',
        })
      }
    }

    if (window.google) { initGoogle(); return }
    const script = document.createElement('script')
    script.src = 'https://accounts.google.com/gsi/client'
    script.onload = initGoogle
    document.head.appendChild(script)
    return () => { document.head.removeChild(script) }
  }, [login, router])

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
        <div ref={btnRef} />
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

- [ ] **Step 5: Verify dev server starts**

```bash
cd packages/admin-web && bun run dev
```

Expected: Server on port 3002. Visit `http://localhost:3002/login` — shows Pustaka masthead + Google sign-in button area.

- [ ] **Step 6: Commit**

```bash
git add packages/admin-web/src/lib/ packages/admin-web/src/components/guards/ packages/admin-web/src/app/login/
git commit -m "feat(admin-web): add API client, auth store, AdminGuard, and login page"
```

---

### Task 3: AdminShell + UI Primitives

**Files:**
- Create: `packages/admin-web/src/components/AdminShell.tsx`
- Create: `packages/admin-web/src/components/ui/Avatar.tsx`
- Create: `packages/admin-web/src/components/ui/StatusBadge.tsx`
- Create: `packages/admin-web/src/components/ui/KpiCard.tsx`

- [ ] **Step 1: Create Avatar component**

`src/components/ui/Avatar.tsx`:
```typescript
const COLORS = [
  '#8b3a2a','#3a5a8b','#3a8b5a','#7a3a8b','#8b6a2a',
]

function colorFor(name: string): string {
  let h = 0
  for (let i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) & 0xffffffff
  return COLORS[Math.abs(h) % COLORS.length]
}

export function Avatar({ name, size = 36 }: { name: string; size?: number }) {
  const initials = name.split(' ').slice(0, 2).map(w => w[0]).join('').toUpperCase()
  return (
    <div style={{
      width: size, height: size, borderRadius: '50%',
      background: colorFor(name),
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      color: '#f5e9d8', fontFamily: 'var(--font-meta)',
      fontSize: size * 0.36, fontWeight: 500, flexShrink: 0,
    }}>
      {initials}
    </div>
  )
}
```

- [ ] **Step 2: Create StatusBadge**

`src/components/ui/StatusBadge.tsx`:
```typescript
const MAP: Record<string, { label: string; color: string }> = {
  ACTIVE:  { label: 'Aktif',      color: 'var(--ink-soft)' },
  FROZEN:  { label: 'Dibekukan',  color: '#a85c2a' },
  BANNED:  { label: 'Dibanned',   color: 'var(--brick)' },
}

export function StatusBadge({ status }: { status: string }) {
  const cfg = MAP[status] ?? { label: status, color: 'var(--ink-mute)' }
  return (
    <span style={{
      display: 'inline-block', padding: '3px 8px',
      fontFamily: 'var(--font-meta)', fontSize: 9, letterSpacing: '0.04em',
      border: `0.5px solid ${cfg.color}`, color: cfg.color,
      textTransform: 'uppercase',
    }}>
      {cfg.label}
    </span>
  )
}
```

- [ ] **Step 3: Create KpiCard**

`src/components/ui/KpiCard.tsx`:
```typescript
export function KpiCard({
  label, value, delta, glyph, warn = false,
}: {
  label: string; value: number | string; delta: string
  glyph: string; warn?: boolean
}) {
  const color = warn ? 'var(--brick)' : 'var(--ink)'
  return (
    <div style={{
      padding: '16px 18px',
      background: 'var(--paper-2)',
      border: '0.5px solid var(--ink)',
      borderTop: `3px solid ${color}`,
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
        <span className="smallcaps" style={{ fontSize: 9.5 }}>{label}</span>
        <span style={{ color: 'var(--brick)', fontSize: 13 }}>{glyph}</span>
      </div>
      <div className="masthead" style={{ fontSize: 38, lineHeight: 1, marginTop: 8, color }}>
        {value}
      </div>
      <div style={{
        marginTop: 8, fontFamily: 'var(--font-meta)', fontSize: 10,
        color: warn ? 'var(--brick)' : 'var(--ink-mute)',
      }}>
        {delta}
      </div>
    </div>
  )
}
```

- [ ] **Step 4: Create AdminShell**

`src/components/AdminShell.tsx`:
```typescript
'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useAdminAuth } from '@/lib/auth'
import { Avatar } from './ui/Avatar'
import type { ReactNode } from 'react'

const NAV = [
  { id: 'dasbor',  label: 'Dasbor',  icon: '◆', href: '/' },
  { id: 'anggota', label: 'Anggota', icon: '◉', href: '/members' },
  { id: 'cerita',  label: 'Cerita',  icon: '✎', href: '/stories' },
  { id: 'acara',   label: 'Acara',   icon: '✦', href: '/events' },
  { id: 'peta',    label: 'Peta',    icon: '◎', href: '/map' },
]

function isActive(href: string, pathname: string): boolean {
  if (href === '/') return pathname === '/'
  return pathname.startsWith(href)
}

export function AdminShell({
  children,
  breadcrumb,
  action,
}: {
  children: ReactNode
  breadcrumb?: string
  action?: ReactNode
}) {
  const pathname = usePathname()
  const { user, logout } = useAdminAuth()

  return (
    <div style={{
      width: '100%', height: '100vh', background: 'var(--paper)',
      display: 'flex', color: 'var(--ink)', overflow: 'hidden',
    }}>
      {/* Sidebar */}
      <aside style={{
        width: 232, background: 'var(--paper-2)',
        borderRight: '0.5px solid var(--ink)',
        display: 'flex', flexDirection: 'column', flexShrink: 0,
      }}>
        <div style={{ padding: '24px 22px 14px', borderBottom: '0.5px solid var(--ink)' }}>
          <div className="masthead" style={{ fontSize: 28, lineHeight: 1, letterSpacing: '0.01em' }}>
            Pustaka
          </div>
          <div className="smallcaps" style={{ marginTop: 4, fontSize: 9 }}>
            Admin &nbsp;·&nbsp; Bookclub Jepara
          </div>
        </div>

        <div style={{ padding: '18px 12px', flex: 1 }}>
          <div className="smallcaps" style={{ paddingLeft: 10, fontSize: 9, marginBottom: 8 }}>
            Pengelolaan
          </div>
          {NAV.map(n => {
            const active = isActive(n.href, pathname)
            return (
              <Link key={n.id} href={n.href} style={{ textDecoration: 'none' }}>
                <div style={{
                  display: 'flex', alignItems: 'center', gap: 10,
                  padding: '8px 10px',
                  background: active ? 'var(--ink)' : 'transparent',
                  color: active ? 'var(--paper-3)' : 'var(--ink-soft)',
                  borderRadius: 2, marginBottom: 2,
                }}>
                  <span style={{
                    fontSize: 12, opacity: 0.7,
                    color: active ? 'var(--paper-3)' : 'var(--brick)',
                  }}>{n.icon}</span>
                  <span style={{ fontFamily: 'var(--font-display)', fontSize: 14, flex: 1 }}>
                    {n.label}
                  </span>
                </div>
              </Link>
            )
          })}
        </div>

        {/* User card */}
        <button
          onClick={logout}
          style={{
            padding: '14px 16px', borderTop: '0.5px solid var(--ink)',
            display: 'flex', gap: 10, alignItems: 'center',
            background: 'transparent', border: 'none', cursor: 'pointer',
            width: '100%', textAlign: 'left',
          }}
        >
          <Avatar name={user?.name ?? '?'} size={32} />
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{
              fontFamily: 'var(--font-display)', fontSize: 13, color: 'var(--ink)',
              whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
            }}>
              {user?.name}
            </div>
            <div className="smallcaps" style={{ fontSize: 8 }}>Keluar →</div>
          </div>
        </button>
      </aside>

      {/* Main */}
      <main style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        {/* Top bar */}
        <div style={{
          height: 56, borderBottom: '0.5px solid var(--ink)',
          padding: '0 24px', display: 'flex', alignItems: 'center', gap: 16,
          background: 'var(--paper)', flexShrink: 0,
        }}>
          <div style={{
            fontFamily: 'var(--font-meta)', fontSize: 10,
            color: 'var(--ink-mute)', letterSpacing: '0.06em',
          }}>
            {breadcrumb ?? 'Dasbor'}
          </div>
          <div style={{ flex: 1 }} />
          {action}
        </div>

        {/* Content */}
        <div style={{ flex: 1, overflow: 'auto', padding: '24px 32px' }}>
          {children}
        </div>
      </main>
    </div>
  )
}
```

- [ ] **Step 5: Commit**

```bash
git add packages/admin-web/src/components/
git commit -m "feat(admin-web): add AdminShell, Avatar, StatusBadge, KpiCard components"
```

---

### Task 4: Dashboard Page

**Files:**
- Create: `packages/admin-web/src/lib/queries/map.ts`
- Create: `packages/admin-web/src/app/page.tsx`

- [ ] **Step 1: Create dashboard page**

`src/app/page.tsx`:
```typescript
'use client'
import { useQuery } from '@tanstack/react-query'
import { useAdminAuth } from '@/lib/auth'
import { AdminGuard } from '@/components/guards/AdminGuard'
import { AdminShell } from '@/components/AdminShell'
import { KpiCard } from '@/components/ui/KpiCard'
import { Avatar } from '@/components/ui/Avatar'
import { apiClient } from '@/lib/api'
import Link from 'next/link'

interface DashboardStats {
  totalUsers: number
  newUsersThisWeek: number
  publishedStories: number
  newStoriesThisWeek: number
  activeEvents: number
  pendingReports: number
}

interface RecentActivity {
  id: string
  actorName: string
  action: string
  target: string
  createdAt: string
  isReport: boolean
}

interface UpcomingEvent {
  id: string
  title: string
  location: string
  startTime: string
  rsvpCount: number
  maxRsvp: number | null
}

function Dashboard() {
  const { user } = useAdminAuth()

  const { data: stats } = useQuery<DashboardStats>({
    queryKey: ['admin', 'dashboard', 'stats'],
    queryFn: () => apiClient('/admin/dashboard/stats'),
  })

  const { data: activity } = useQuery<RecentActivity[]>({
    queryKey: ['admin', 'dashboard', 'activity'],
    queryFn: () => apiClient('/admin/dashboard/activity'),
  })

  const { data: upcomingEvent } = useQuery<UpcomingEvent | null>({
    queryKey: ['admin', 'dashboard', 'upcoming-event'],
    queryFn: () => apiClient('/admin/dashboard/upcoming-event'),
  })

  const greeting = (() => {
    const h = new Date().getHours()
    if (h < 11) return 'pagi'
    if (h < 15) return 'siang'
    if (h < 18) return 'sore'
    return 'malam'
  })()

  const today = new Date().toLocaleDateString('id-ID', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
  })

  return (
    <AdminShell
      breadcrumb="Dasbor · Ikhtisar"
      action={
        <Link href="/events/new">
          <div style={{
            padding: '7px 14px', background: 'var(--ink)', color: 'var(--paper-3)',
            fontFamily: 'var(--font-meta)', fontSize: 11, letterSpacing: '0.06em',
            textTransform: 'uppercase', cursor: 'pointer',
          }}>
            + Acara Baru
          </div>
        </Link>
      }
    >
      <div style={{ marginBottom: 24 }}>
        <div className="smallcaps" style={{ marginBottom: 4 }}>{today}</div>
        <h1 className="masthead" style={{ margin: 0, fontSize: 36, lineHeight: 1.05 }}>
          Selamat {greeting}, {user?.name?.split(' ')[0]}.
        </h1>
        <p style={{
          margin: '6px 0 0', fontFamily: 'var(--font-body)', fontSize: 14.5,
          color: 'var(--ink-soft)', fontStyle: 'italic',
        }}>
          {stats?.pendingReports
            ? `${stats.pendingReports} laporan menunggu perhatian.`
            : 'Semua berjalan lancar hari ini.'}
        </p>
      </div>

      {/* KPI grid */}
      <div style={{
        display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 14, marginBottom: 28,
      }}>
        <KpiCard
          label="Anggota"
          value={stats?.totalUsers ?? '—'}
          delta={`+ ${stats?.newUsersThisWeek ?? 0} minggu ini`}
          glyph="◉"
        />
        <KpiCard
          label="Cerita terbit"
          value={stats?.publishedStories ?? '—'}
          delta={`+ ${stats?.newStoriesThisWeek ?? 0} minggu ini`}
          glyph="✎"
        />
        <KpiCard
          label="Acara aktif"
          value={stats?.activeEvents ?? '—'}
          delta="total aktif"
          glyph="✦"
        />
        <KpiCard
          label="Laporan tertunda"
          value={stats?.pendingReports ?? '—'}
          delta="butuh perhatian"
          glyph="⚠"
          warn={(stats?.pendingReports ?? 0) > 0}
        />
      </div>

      {/* Two columns */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.4fr 1fr', gap: 22 }}>
        {/* Recent activity */}
        <div>
          <div style={{
            display: 'flex', justifyContent: 'space-between',
            alignItems: 'baseline', marginBottom: 10,
          }}>
            <h2 className="masthead" style={{ margin: 0, fontSize: 18 }}>Kegiatan Terkini</h2>
          </div>
          <hr className="rule" />
          {(activity ?? []).map(r => (
            <div key={r.id} style={{
              display: 'flex', gap: 12, padding: '12px 0',
              borderBottom: '0.5px solid var(--border)',
              background: r.isReport ? 'rgba(139,58,42,0.05)' : 'transparent',
              paddingLeft: r.isReport ? 10 : 0, marginLeft: r.isReport ? -10 : 0,
              paddingRight: r.isReport ? 10 : 0,
            }}>
              <Avatar name={r.actorName} size={32} />
              <div style={{ flex: 1 }}>
                <div style={{
                  fontFamily: 'var(--font-body)', fontSize: 13.5,
                  lineHeight: 1.4, color: 'var(--ink-soft)',
                }}>
                  <span style={{ fontFamily: 'var(--font-display)', color: 'var(--ink)' }}>
                    {r.actorName}
                  </span>{' '}{r.action}{' '}
                  <span style={{
                    fontFamily: 'var(--font-display)', color: 'var(--ink)', fontStyle: 'italic',
                  }}>
                    {r.target}
                  </span>
                </div>
                <div style={{
                  marginTop: 2, fontFamily: 'var(--font-meta)', fontSize: 9.5,
                  color: 'var(--ink-mute)',
                }}>
                  {new Date(r.createdAt).toLocaleString('id-ID')}
                  {r.isReport && (
                    <span style={{ color: 'var(--brick)' }}> · ⚠ Dilaporkan</span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Right column */}
        <div>
          <h2 className="masthead" style={{ margin: 0, fontSize: 18, marginBottom: 10 }}>
            Acara Berikutnya
          </h2>
          <hr className="rule" />
          {upcomingEvent ? (
            <div style={{
              background: '#3a2a1f', color: '#e8c97a', padding: 18, marginTop: 12,
            }}>
              <div style={{
                fontFamily: 'var(--font-meta)', fontSize: 9, opacity: 0.7,
                letterSpacing: '0.15em', textTransform: 'uppercase',
              }}>
                {new Date(upcomingEvent.startTime).toLocaleDateString('id-ID', {
                  weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
                })}
              </div>
              <div style={{
                fontFamily: 'var(--font-display)', fontSize: 22, marginTop: 6, lineHeight: 1.1,
              }}>
                {upcomingEvent.title}
              </div>
              <div style={{
                marginTop: 12, fontFamily: 'var(--font-body)', fontSize: 12.5, opacity: 0.85,
              }}>
                {upcomingEvent.location}
              </div>
              <div style={{
                marginTop: 14, display: 'flex', justifyContent: 'space-between',
                fontFamily: 'var(--font-meta)', fontSize: 10,
              }}>
                <span>
                  {upcomingEvent.rsvpCount}
                  {upcomingEvent.maxRsvp ? ` dari ${upcomingEvent.maxRsvp}` : ''} RSVP
                </span>
                <Link href={`/events/${upcomingEvent.id}/edit`}>
                  <span style={{ color: '#e8b04b', cursor: 'pointer' }}>Kelola →</span>
                </Link>
              </div>
            </div>
          ) : (
            <p style={{
              marginTop: 16, fontFamily: 'var(--font-body)',
              fontStyle: 'italic', color: 'var(--ink-mute)',
            }}>
              Tidak ada acara mendatang.
            </p>
          )}

          {/* Quick actions */}
          <h2 className="masthead" style={{ margin: '22px 0 10px', fontSize: 18 }}>Aksi Cepat</h2>
          <hr className="rule" />
          {[
            { label: `Tinjau ${stats?.pendingReports ?? 0} laporan`, icon: '⚠', href: '/stories' },
            { label: 'Kelola anggota', icon: '◉', href: '/members' },
            { label: 'Sunting acara berikutnya', icon: '✦', href: '/events' },
            { label: 'Lihat heatmap Jepara', icon: '◎', href: '/map' },
          ].map(a => (
            <Link key={a.href} href={a.href} style={{ textDecoration: 'none' }}>
              <div style={{
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                padding: '12px 0', borderBottom: '0.5px solid var(--border)',
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span style={{ color: 'var(--brick)' }}>{a.icon}</span>
                  <span style={{ fontFamily: 'var(--font-display)', fontSize: 14 }}>{a.label}</span>
                </div>
                <span style={{ color: 'var(--brick)', fontSize: 14 }}>→</span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </AdminShell>
  )
}

export default function DashboardPage() {
  return <AdminGuard><Dashboard /></AdminGuard>
}
```

- [ ] **Step 2: Note on backend endpoint**

The dashboard uses three convenience endpoints that must be added to the backend:
- `GET /admin/dashboard/stats` — returns `{ totalUsers, newUsersThisWeek, publishedStories, newStoriesThisWeek, activeEvents, pendingReports }`
- `GET /admin/dashboard/activity` — returns last 10 admin-relevant activities as `RecentActivity[]`
- `GET /admin/dashboard/upcoming-event` — returns the next `EventStatus.UPCOMING` event with RSVP count

Add these to `packages/backend/src/routes/admin.ts` using simple Prisma aggregate queries before implementing this task.

- [ ] **Step 3: Commit**

```bash
git add packages/admin-web/src/app/page.tsx
git commit -m "feat(admin-web): add dashboard page with KPI grid, activity feed, upcoming event"
```

---

### Task 5: Members Management

**Files:**
- Create: `packages/admin-web/src/lib/queries/users.ts`
- Create: `packages/admin-web/src/app/members/page.tsx`
- Create: `packages/admin-web/src/app/members/[id]/page.tsx`

- [ ] **Step 1: Create user queries**

`src/lib/queries/users.ts`:
```typescript
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { apiClient } from '@/lib/api'

export interface AdminUser {
  id: string
  name: string
  email: string
  kecamatan: string | null
  role: string
  status: string
  createdAt: string
  _count: { stories: number; bookReads: number; eventRsvps: number }
}

export interface AdminUserDetail extends AdminUser {
  bio: string | null
  avatarUrl: string | null
  adminActions: Array<{
    id: string
    action: string
    reason: string | null
    createdAt: string
    admin: { name: string }
  }>
}

export function useAdminUsers(params: { status?: string; page?: number }) {
  const q = new URLSearchParams()
  if (params.status) q.set('status', params.status)
  if (params.page) q.set('page', String(params.page))
  return useQuery<{ users: AdminUser[]; total: number; pages: number }>({
    queryKey: ['admin', 'users', params],
    queryFn: () => apiClient(`/admin/users?${q}`),
  })
}

export function useAdminUserDetail(id: string) {
  return useQuery<AdminUserDetail>({
    queryKey: ['admin', 'users', id],
    queryFn: () => apiClient(`/admin/users/${id}`),
    enabled: !!id,
  })
}

export function useUpdateUserStatus() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, status, reason }: { id: string; status: string; reason?: string }) =>
      apiClient(`/admin/users/${id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status, reason }),
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin', 'users'] })
    },
  })
}
```

- [ ] **Step 2: Create members list page**

`src/app/members/page.tsx`:
```typescript
'use client'
import { useState } from 'react'
import { AdminGuard } from '@/components/guards/AdminGuard'
import { AdminShell } from '@/components/AdminShell'
import { Avatar } from '@/components/ui/Avatar'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { useAdminUsers } from '@/lib/queries/users'
import Link from 'next/link'

const STATUS_FILTERS = [
  { label: 'Semua', value: '' },
  { label: 'Aktif', value: 'ACTIVE' },
  { label: 'Dibekukan', value: 'FROZEN' },
  { label: 'Dibanned', value: 'BANNED' },
]

function MembersList() {
  const [status, setStatus] = useState('')
  const [page, setPage] = useState(1)
  const { data, isLoading } = useAdminUsers({ status, page })

  return (
    <AdminShell breadcrumb="Pengelolaan · Anggota">
      <div style={{ marginBottom: 18 }}>
        <div className="smallcaps" style={{ marginBottom: 4 }}>
          {data?.total ?? '…'} anggota terdaftar
        </div>
        <h1 className="masthead" style={{ margin: 0, fontSize: 32 }}>Daftar Anggota</h1>
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 14, alignItems: 'center' }}>
        {STATUS_FILTERS.map(f => (
          <button key={f.value} onClick={() => { setStatus(f.value); setPage(1) }} style={{
            padding: '6px 12px',
            background: status === f.value ? 'var(--ink)' : 'transparent',
            color: status === f.value ? 'var(--paper-3)' : 'var(--ink-soft)',
            border: status === f.value ? 'none' : '0.5px solid var(--ink-mute)',
            fontFamily: 'var(--font-meta)', fontSize: 10, cursor: 'pointer',
          }}>
            {f.label}
          </button>
        ))}
      </div>

      {/* Table */}
      <div style={{ background: 'var(--paper-2)', border: '0.5px solid var(--ink)' }}>
        {/* Header */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: '2.2fr 1.2fr 1fr 1fr 1fr 1.2fr 0.6fr',
          padding: '10px 16px', gap: 10,
          borderBottom: '0.5px solid var(--ink)',
          background: 'var(--paper)',
        }}>
          {['Nama', 'Asal', 'Bergabung', 'Cerita', 'Rak', 'Status', ''].map((h, i) => (
            <div key={i} className="smallcaps" style={{ fontSize: 9 }}>{h}</div>
          ))}
        </div>

        {isLoading && (
          <div style={{
            padding: 32, textAlign: 'center',
            fontFamily: 'var(--font-body)', fontStyle: 'italic',
            color: 'var(--ink-mute)',
          }}>
            Memuat…
          </div>
        )}

        {(data?.users ?? []).map((u, i) => (
          <div key={u.id} style={{
            display: 'grid',
            gridTemplateColumns: '2.2fr 1.2fr 1fr 1fr 1fr 1.2fr 0.6fr',
            padding: '10px 16px', gap: 10, alignItems: 'center',
            borderBottom: i === (data?.users.length ?? 0) - 1 ? 'none' : '0.5px solid var(--border)',
            background: u.status === 'BANNED' ? 'rgba(139,58,42,0.03)' : 'transparent',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <Avatar name={u.name} size={28} />
              <div>
                <div style={{
                  fontFamily: 'var(--font-display)', fontSize: 14,
                  color: u.status === 'BANNED' ? 'var(--ink-faint)' : 'var(--ink)',
                  textDecoration: u.status === 'BANNED' ? 'line-through' : 'none',
                }}>
                  {u.name}
                </div>
                <div style={{ fontFamily: 'var(--font-meta)', fontSize: 9, color: 'var(--ink-mute)' }}>
                  {u.role}
                </div>
              </div>
            </div>
            <div style={{ fontFamily: 'var(--font-body)', fontSize: 13, color: 'var(--ink-soft)' }}>
              {u.kecamatan ?? '—'}
            </div>
            <div style={{ fontFamily: 'var(--font-meta)', fontSize: 11, color: 'var(--ink-mute)' }}>
              {new Date(u.createdAt).toLocaleDateString('id-ID', { month: 'short', year: 'numeric' })}
            </div>
            <div style={{ fontFamily: 'var(--font-meta)', fontSize: 11, color: 'var(--ink-soft)' }}>
              {u._count.stories}
            </div>
            <div style={{ fontFamily: 'var(--font-meta)', fontSize: 11, color: 'var(--ink-soft)' }}>
              {u._count.bookReads}
            </div>
            <StatusBadge status={u.status} />
            <Link href={`/members/${u.id}`} style={{
              textAlign: 'right', color: 'var(--ink-mute)',
              textDecoration: 'none', fontFamily: 'var(--font-meta)',
            }}>
              ···
            </Link>
          </div>
        ))}
      </div>

      {/* Pagination */}
      {(data?.pages ?? 0) > 1 && (
        <div style={{
          marginTop: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        }}>
          <span className="smallcaps" style={{ fontSize: 10 }}>
            Halaman {page} dari {data?.pages}
          </span>
          <div style={{ display: 'flex', gap: 4 }}>
            <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} style={{
              minWidth: 28, padding: '5px 8px', fontFamily: 'var(--font-meta)', fontSize: 11,
              border: '0.5px solid var(--ink-mute)', background: 'transparent',
              color: 'var(--ink-soft)', cursor: 'pointer',
            }}>‹</button>
            <button onClick={() => setPage(p => Math.min(data?.pages ?? 1, p + 1))}
              disabled={page === (data?.pages ?? 1)} style={{
                minWidth: 28, padding: '5px 8px', fontFamily: 'var(--font-meta)', fontSize: 11,
                border: '0.5px solid var(--ink-mute)', background: 'transparent',
                color: 'var(--ink-soft)', cursor: 'pointer',
              }}>›</button>
          </div>
        </div>
      )}
    </AdminShell>
  )
}

export default function MembersPage() {
  return <AdminGuard><MembersList /></AdminGuard>
}
```

- [ ] **Step 3: Create member detail page**

`src/app/members/[id]/page.tsx`:
```typescript
'use client'
import { use } from 'react'
import { AdminGuard } from '@/components/guards/AdminGuard'
import { AdminShell } from '@/components/AdminShell'
import { Avatar } from '@/components/ui/Avatar'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { useAdminUserDetail, useUpdateUserStatus } from '@/lib/queries/users'

export const dynamic = 'force-static'

function MemberDetail({ id }: { id: string }) {
  const { data: user, isLoading } = useAdminUserDetail(id)
  const updateStatus = useUpdateUserStatus()

  if (isLoading || !user) {
    return (
      <AdminShell breadcrumb="Pengelolaan · Anggota · …">
        <p style={{ fontFamily: 'var(--font-body)', fontStyle: 'italic', color: 'var(--ink-mute)' }}>
          Memuat…
        </p>
      </AdminShell>
    )
  }

  function handleAction(status: string) {
    const reason = window.prompt(`Alasan ${status === 'BANNED' ? 'pemblokiran' : status === 'FROZEN' ? 'pembekuan' : 'aktivasi'} (opsional):`)
    if (reason === null) return  // cancelled
    updateStatus.mutate({ id, status, reason: reason || undefined })
  }

  return (
    <AdminShell
      breadcrumb={`Pengelolaan · Anggota · ${user.name}`}
      action={
        <div style={{ display: 'flex', gap: 6 }}>
          {user.status !== 'ACTIVE' && (
            <button onClick={() => handleAction('ACTIVE')} style={{
              padding: '7px 12px', border: '0.5px solid var(--ink)',
              fontFamily: 'var(--font-meta)', fontSize: 10, letterSpacing: '0.06em',
              textTransform: 'uppercase', cursor: 'pointer', background: 'transparent',
            }}>
              Aktifkan
            </button>
          )}
          {user.status !== 'FROZEN' && user.status !== 'BANNED' && (
            <button onClick={() => handleAction('FROZEN')} style={{
              padding: '7px 12px', border: '0.5px solid var(--brick)',
              color: 'var(--brick)', fontFamily: 'var(--font-meta)', fontSize: 10,
              letterSpacing: '0.06em', textTransform: 'uppercase',
              cursor: 'pointer', background: 'transparent',
            }}>
              Bekukan
            </button>
          )}
          {user.status !== 'BANNED' && (
            <button onClick={() => handleAction('BANNED')} style={{
              padding: '7px 14px', background: 'var(--brick)', color: 'var(--paper-3)',
              fontFamily: 'var(--font-meta)', fontSize: 10, letterSpacing: '0.06em',
              textTransform: 'uppercase', border: 'none', cursor: 'pointer',
            }}>
              ⚠ Banned
            </button>
          )}
        </div>
      }
    >
      {/* Identity */}
      <div style={{
        display: 'flex', gap: 24, alignItems: 'flex-start',
        paddingBottom: 22, borderBottom: '0.5px solid var(--ink)',
      }}>
        <Avatar name={user.name} size={88} />
        <div style={{ flex: 1 }}>
          {user.status !== 'ACTIVE' && (
            <div className="smallcaps" style={{ marginBottom: 6, color: '#a85c2a' }}>
              ⚠ <StatusBadge status={user.status} /> ·{' '}
              sejak {new Date(user.adminActions[0]?.createdAt ?? user.createdAt)
                .toLocaleDateString('id-ID')}
            </div>
          )}
          <h1 className="masthead" style={{ margin: 0, fontSize: 30, lineHeight: 1.05 }}>
            {user.name}
          </h1>
          <div className="smallcaps" style={{ marginTop: 4 }}>
            {user.kecamatan ?? 'Kecamatan tidak diset'} · {user.email}
          </div>
          {user.bio && (
            <p style={{
              margin: '10px 0 0', fontFamily: 'var(--font-body)', fontSize: 14,
              fontStyle: 'italic', color: 'var(--ink-soft)',
            }}>
              "{user.bio}"
            </p>
          )}
          <div style={{ marginTop: 12, display: 'flex', gap: 24 }}>
            {[
              ['Bergabung', new Date(user.createdAt).toLocaleDateString('id-ID', { month: 'short', year: 'numeric' })],
              ['Cerita', String(user._count.stories)],
              ['Rak buku', String(user._count.bookReads)],
              ['Acara dihadiri', String(user._count.eventRsvps)],
            ].map(([l, v]) => (
              <div key={l}>
                <div className="smallcaps" style={{ fontSize: 9 }}>{l}</div>
                <div className="masthead" style={{ fontSize: 18, marginTop: 2 }}>{v}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Audit log */}
      <div style={{ marginTop: 24 }}>
        <h2 className="masthead" style={{ margin: '0 0 10px', fontSize: 20 }}>Log Tindakan Admin</h2>
        <hr className="rule" />
        {user.adminActions.length === 0 && (
          <p style={{
            marginTop: 16, fontFamily: 'var(--font-body)',
            fontStyle: 'italic', color: 'var(--ink-mute)',
          }}>
            Belum ada tindakan admin.
          </p>
        )}
        {user.adminActions.map(a => (
          <div key={a.id} style={{
            padding: '12px 0', borderBottom: '0.5px solid var(--border)',
            display: 'flex', gap: 16, alignItems: 'flex-start',
          }}>
            <div style={{ fontFamily: 'var(--font-meta)', fontSize: 10, color: 'var(--ink-mute)', minWidth: 120 }}>
              {new Date(a.createdAt).toLocaleDateString('id-ID')}
            </div>
            <div>
              <div style={{
                fontFamily: 'var(--font-display)', fontSize: 14,
                color: a.action.includes('BAN') ? 'var(--brick)' : 'var(--ink)',
              }}>
                {a.action.replace(/_/g, ' ')}
              </div>
              {a.reason && (
                <div style={{
                  fontFamily: 'var(--font-body)', fontSize: 13,
                  color: 'var(--ink-soft)', fontStyle: 'italic', marginTop: 2,
                }}>
                  "{a.reason}"
                </div>
              )}
              <div style={{ fontFamily: 'var(--font-meta)', fontSize: 10, color: 'var(--ink-mute)', marginTop: 2 }}>
                oleh {a.admin.name}
              </div>
            </div>
          </div>
        ))}
      </div>
    </AdminShell>
  )
}

export default function MemberDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  return <AdminGuard><MemberDetail id={id} /></AdminGuard>
}
```

- [ ] **Step 4: Commit**

```bash
git add packages/admin-web/src/lib/queries/users.ts packages/admin-web/src/app/members/
git commit -m "feat(admin-web): add members list + detail pages with ban/freeze actions"
```

---

### Task 6: Content Moderation

**Files:**
- Create: `packages/admin-web/src/lib/queries/stories.ts`
- Create: `packages/admin-web/src/lib/queries/reports.ts`
- Create: `packages/admin-web/src/app/stories/page.tsx`
- Create: `packages/admin-web/src/app/stories/[id]/page.tsx`

- [ ] **Step 1: Create story queries**

`src/lib/queries/stories.ts`:
```typescript
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { apiClient } from '@/lib/api'

export interface AdminStory {
  id: string
  title: string
  type: string
  status: string
  publishedAt: string | null
  createdAt: string
  author: { id: string; name: string; kecamatan: string | null }
  _count: { reports: number; storyReactions: number; highlights: number }
}

export function useAdminStories(params: { status?: string; page?: number }) {
  const q = new URLSearchParams()
  if (params.status) q.set('status', params.status)
  if (params.page) q.set('page', String(params.page))
  return useQuery<{ stories: AdminStory[]; total: number; pages: number }>({
    queryKey: ['admin', 'stories', params],
    queryFn: () => apiClient(`/admin/stories?${q}`),
  })
}

export function useAdminStory(id: string) {
  return useQuery<AdminStory & { content: string }>({
    queryKey: ['admin', 'stories', id],
    queryFn: () => apiClient(`/admin/stories/${id}`),
    enabled: !!id,
  })
}

export function useUpdateStoryStatus() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) =>
      apiClient(`/admin/stories/${id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin', 'stories'] })
      qc.invalidateQueries({ queryKey: ['admin', 'reports'] })
    },
  })
}
```

- [ ] **Step 2: Create report queries**

`src/lib/queries/reports.ts`:
```typescript
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { apiClient } from '@/lib/api'

export interface AdminReport {
  id: string
  targetType: string
  targetId: string
  reason: string
  status: string
  createdAt: string
  reporter: { id: string; name: string }
}

export function useAdminReports(params: { status?: string }) {
  const q = new URLSearchParams()
  if (params.status) q.set('status', params.status)
  return useQuery<{ reports: AdminReport[]; total: number }>({
    queryKey: ['admin', 'reports', params],
    queryFn: () => apiClient(`/admin/reports?${q}`),
  })
}

export function useUpdateReport() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) =>
      apiClient(`/admin/reports/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin', 'reports'] })
    },
  })
}
```

- [ ] **Step 3: Create stories moderation queue page**

`src/app/stories/page.tsx`:
```typescript
'use client'
import { useState } from 'react'
import { AdminGuard } from '@/components/guards/AdminGuard'
import { AdminShell } from '@/components/AdminShell'
import { Avatar } from '@/components/ui/Avatar'
import { useAdminStories } from '@/lib/queries/stories'
import { useAdminReports, useUpdateReport } from '@/lib/queries/reports'
import Link from 'next/link'

const TABS = [
  { label: 'Semua Cerita', value: 'stories' },
  { label: 'Laporan Pending', value: 'reports' },
]

function StoriesModeration() {
  const [tab, setTab] = useState('reports')
  const { data: storiesData, isLoading: storiesLoading } = useAdminStories({})
  const { data: reportsData, isLoading: reportsLoading } = useAdminReports({ status: 'PENDING' })
  const updateReport = useUpdateReport()

  return (
    <AdminShell breadcrumb="Pengelolaan · Cerita">
      <div style={{ marginBottom: 18 }}>
        <div className="smallcaps" style={{ marginBottom: 4 }}>
          {reportsData?.total ?? 0} laporan tertunda
        </div>
        <h1 className="masthead" style={{ margin: 0, fontSize: 32 }}>Moderasi Konten</h1>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 20 }}>
        {TABS.map(t => (
          <button key={t.value} onClick={() => setTab(t.value)} style={{
            padding: '6px 16px',
            background: tab === t.value ? 'var(--ink)' : 'transparent',
            color: tab === t.value ? 'var(--paper-3)' : 'var(--ink-soft)',
            border: tab === t.value ? 'none' : '0.5px solid var(--ink-mute)',
            fontFamily: 'var(--font-meta)', fontSize: 10, cursor: 'pointer',
          }}>
            {t.label}
            {t.value === 'reports' && (reportsData?.total ?? 0) > 0 && (
              <span style={{
                marginLeft: 6, background: 'var(--brick)', color: 'var(--paper-3)',
                padding: '1px 5px', borderRadius: 2, fontSize: 8,
              }}>
                {reportsData?.total}
              </span>
            )}
          </button>
        ))}
      </div>

      {tab === 'reports' && (
        <div style={{ background: 'var(--paper-2)', border: '0.5px solid var(--ink)' }}>
          {reportsLoading && (
            <div style={{ padding: 32, textAlign: 'center', fontStyle: 'italic', color: 'var(--ink-mute)' }}>
              Memuat…
            </div>
          )}
          {(reportsData?.reports ?? []).length === 0 && !reportsLoading && (
            <div style={{ padding: 32, textAlign: 'center', fontStyle: 'italic', color: 'var(--ink-mute)' }}>
              Tidak ada laporan tertunda.
            </div>
          )}
          {(reportsData?.reports ?? []).map((r, i, arr) => (
            <div key={r.id} style={{
              padding: '14px 20px',
              borderBottom: i < arr.length - 1 ? '0.5px solid var(--border)' : 'none',
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                    <span style={{
                      fontFamily: 'var(--font-meta)', fontSize: 9, letterSpacing: '0.06em',
                      textTransform: 'uppercase', color: 'var(--brick)',
                      border: '0.5px solid var(--brick)', padding: '1px 6px',
                    }}>
                      {r.targetType}
                    </span>
                    <span style={{ fontFamily: 'var(--font-meta)', fontSize: 10, color: 'var(--ink-mute)' }}>
                      {new Date(r.createdAt).toLocaleDateString('id-ID')}
                    </span>
                  </div>
                  <div style={{ fontFamily: 'var(--font-body)', fontSize: 14, color: 'var(--ink)' }}>
                    {r.reason}
                  </div>
                  <div style={{
                    marginTop: 4, fontFamily: 'var(--font-meta)', fontSize: 10, color: 'var(--ink-mute)',
                  }}>
                    dilaporkan oleh {r.reporter.name}
                  </div>
                  {r.targetType === 'STORY' && (
                    <Link href={`/stories/${r.targetId}`} style={{
                      display: 'inline-block', marginTop: 8,
                      fontFamily: 'var(--font-meta)', fontSize: 10,
                      color: 'var(--brick)', textDecoration: 'underline',
                    }}>
                      Tinjau cerita →
                    </Link>
                  )}
                </div>
                <div style={{ display: 'flex', gap: 6, flexShrink: 0, marginLeft: 16 }}>
                  <button onClick={() => updateReport.mutate({ id: r.id, status: 'RESOLVED' })} style={{
                    padding: '5px 10px', background: 'var(--ink)', color: 'var(--paper-3)',
                    border: 'none', fontFamily: 'var(--font-meta)', fontSize: 9,
                    letterSpacing: '0.06em', textTransform: 'uppercase', cursor: 'pointer',
                  }}>
                    Selesaikan
                  </button>
                  <button onClick={() => updateReport.mutate({ id: r.id, status: 'DISMISSED' })} style={{
                    padding: '5px 10px', border: '0.5px solid var(--ink-mute)',
                    fontFamily: 'var(--font-meta)', fontSize: 9, letterSpacing: '0.06em',
                    textTransform: 'uppercase', cursor: 'pointer', background: 'transparent',
                    color: 'var(--ink-soft)',
                  }}>
                    Abaikan
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'stories' && (
        <div style={{ background: 'var(--paper-2)', border: '0.5px solid var(--ink)' }}>
          {storiesLoading && (
            <div style={{ padding: 32, textAlign: 'center', fontStyle: 'italic', color: 'var(--ink-mute)' }}>
              Memuat…
            </div>
          )}
          {(storiesData?.stories ?? []).map((s, i, arr) => (
            <div key={s.id} style={{
              padding: '12px 20px', display: 'flex', gap: 16, alignItems: 'center',
              borderBottom: i < arr.length - 1 ? '0.5px solid var(--border)' : 'none',
            }}>
              <Avatar name={s.author.name} size={32} />
              <div style={{ flex: 1 }}>
                <div style={{ fontFamily: 'var(--font-display)', fontSize: 15 }}>{s.title}</div>
                <div style={{ fontFamily: 'var(--font-meta)', fontSize: 10, color: 'var(--ink-mute)', marginTop: 2 }}>
                  {s.author.name} · {s.type}
                  {s._count.reports > 0 && (
                    <span style={{ color: 'var(--brick)', marginLeft: 8 }}>
                      ⚠ {s._count.reports} laporan
                    </span>
                  )}
                </div>
              </div>
              <span style={{
                fontFamily: 'var(--font-meta)', fontSize: 9,
                color: s.status === 'HIDDEN' ? 'var(--brick)' : 'var(--ink-mute)',
                border: `0.5px solid ${s.status === 'HIDDEN' ? 'var(--brick)' : 'var(--ink-mute)'}`,
                padding: '2px 8px', textTransform: 'uppercase',
              }}>
                {s.status}
              </span>
              <Link href={`/stories/${s.id}`} style={{
                fontFamily: 'var(--font-meta)', fontSize: 10, color: 'var(--brick)',
                textDecoration: 'none',
              }}>
                Tinjau →
              </Link>
            </div>
          ))}
        </div>
      )}
    </AdminShell>
  )
}

export default function StoriesPage() {
  return <AdminGuard><StoriesModeration /></AdminGuard>
}
```

- [ ] **Step 4: Create story review page**

`src/app/stories/[id]/page.tsx`:
```typescript
'use client'
import { use } from 'react'
import { AdminGuard } from '@/components/guards/AdminGuard'
import { AdminShell } from '@/components/AdminShell'
import { useAdminStory, useUpdateStoryStatus } from '@/lib/queries/stories'

export const dynamic = 'force-static'

function StoryReview({ id }: { id: string }) {
  const { data: story, isLoading } = useAdminStory(id)
  const updateStatus = useUpdateStoryStatus()

  if (isLoading || !story) {
    return (
      <AdminShell breadcrumb="Pengelolaan · Cerita · …">
        <p style={{ fontFamily: 'var(--font-body)', fontStyle: 'italic', color: 'var(--ink-mute)' }}>
          Memuat…
        </p>
      </AdminShell>
    )
  }

  return (
    <AdminShell
      breadcrumb={`Pengelolaan · Cerita · ${story.title}`}
      action={
        <div style={{ display: 'flex', gap: 6 }}>
          {story.status === 'HIDDEN' ? (
            <button onClick={() => updateStatus.mutate({ id, status: 'PUBLISHED' })} style={{
              padding: '7px 14px', background: 'var(--ink)', color: 'var(--paper-3)',
              border: 'none', fontFamily: 'var(--font-meta)', fontSize: 10,
              letterSpacing: '0.06em', textTransform: 'uppercase', cursor: 'pointer',
            }}>
              Tampilkan Kembali
            </button>
          ) : (
            <button onClick={() => updateStatus.mutate({ id, status: 'HIDDEN' })} style={{
              padding: '7px 14px', background: 'var(--brick)', color: 'var(--paper-3)',
              border: 'none', fontFamily: 'var(--font-meta)', fontSize: 10,
              letterSpacing: '0.06em', textTransform: 'uppercase', cursor: 'pointer',
            }}>
              Sembunyikan Cerita
            </button>
          )}
        </div>
      }
    >
      <div style={{ maxWidth: 720, margin: '0 auto' }}>
        <div className="smallcaps" style={{ marginBottom: 8 }}>
          {story.type} · oleh {story.author.name}
          {story._count.reports > 0 && (
            <span style={{ color: 'var(--brick)', marginLeft: 12 }}>
              ⚠ {story._count.reports} laporan
            </span>
          )}
        </div>
        <h1 className="masthead" style={{ margin: '0 0 6px', fontSize: 32, lineHeight: 1.1 }}>
          {story.title}
        </h1>
        <hr className="rule" style={{ margin: '16px 0' }} />
        <div style={{
          fontFamily: 'var(--font-body)', fontSize: 16, lineHeight: 1.8,
          color: 'var(--ink-soft)', whiteSpace: 'pre-wrap',
        }}>
          {story.content}
        </div>
      </div>
    </AdminShell>
  )
}

export default function StoryReviewPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  return <AdminGuard><StoryReview id={id} /></AdminGuard>
}
```

- [ ] **Step 5: Commit**

```bash
git add packages/admin-web/src/lib/queries/stories.ts packages/admin-web/src/lib/queries/reports.ts packages/admin-web/src/app/stories/
git commit -m "feat(admin-web): add content moderation pages (stories queue + reports)"
```

---

### Task 7: Jepara Heatmap

**Files:**
- Create: `packages/admin-web/src/lib/queries/map.ts`
- Create: `packages/admin-web/src/components/JeparaMap.tsx`
- Create: `packages/admin-web/src/app/map/page.tsx`

- [ ] **Step 1: Create map query**

`src/lib/queries/map.ts`:
```typescript
import { useQuery } from '@tanstack/react-query'
import { apiClient } from '@/lib/api'

export interface KecamatanCount {
  kecamatan: string
  count: number
  lat: number
  lng: number
}

export function useMapData() {
  return useQuery<KecamatanCount[]>({
    queryKey: ['admin', 'map'],
    queryFn: () => apiClient('/admin/map'),
  })
}
```

- [ ] **Step 2: Create JeparaMap component**

`src/components/JeparaMap.tsx`:
```typescript
'use client'
import { useEffect, useRef } from 'react'
import type { KecamatanCount } from '@/lib/queries/map'

// Approximate coordinates for 16 kecamatan in Jepara + Karimunjawa
// These are center points for each kecamatan within Jepara Regency
const KECAMATAN_COORDS: Record<string, [number, number]> = {
  'Jepara':         [-6.5886, 110.6681],
  'Tahunan':        [-6.6211, 110.6736],
  'Mlonggo':        [-6.5281, 110.6586],
  'Pakis Aji':      [-6.5983, 110.7189],
  'Batealit':       [-6.6639, 110.7028],
  'Pecangaan':      [-6.7128, 110.7406],
  'Welahan':        [-6.7511, 110.7511],
  'Mayong':         [-6.7139, 110.7756],
  'Nalumsari':      [-6.7497, 110.7806],
  'Kalinyamatan':   [-6.6925, 110.7917],
  'Kembang':        [-6.5083, 110.7250],
  'Bangsri':        [-6.5572, 110.7731],
  'Kedung':         [-6.8017, 110.7567],
  'Donorojo':       [-6.4872, 110.8047],
  'Keling':         [-6.5033, 110.8283],
  'Karimunjawa':    [-5.8694, 110.4381],
}

export function JeparaMap({ data }: { data: KecamatanCount[] }) {
  const mapRef = useRef<HTMLDivElement>(null)
  const mapInstanceRef = useRef<ReturnType<typeof import('leaflet')['map']> | null>(null)

  useEffect(() => {
    if (!mapRef.current || mapInstanceRef.current) return

    const L = require('leaflet') as typeof import('leaflet')

    // Fix default icon path broken by webpack
    delete (L.Icon.Default.prototype as Record<string, unknown>)._getIconUrl
    L.Icon.Default.mergeOptions({
      iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
      iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
      shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
    })

    const map = L.map(mapRef.current, {
      center: [-6.65, 110.73],
      zoom: 10,
    })

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap contributors',
    }).addTo(map)

    mapInstanceRef.current = map

    const maxCount = Math.max(...data.map(d => d.count), 1)

    data.forEach(item => {
      const coords = KECAMATAN_COORDS[item.kecamatan]
      if (!coords) return

      const radius = 8 + (item.count / maxCount) * 32
      const opacity = 0.3 + (item.count / maxCount) * 0.5

      L.circleMarker(coords, {
        radius,
        fillColor: '#8b3a2a',
        color: '#5a1a0a',
        weight: 1,
        opacity: 0.8,
        fillOpacity: opacity,
      })
        .addTo(map)
        .bindPopup(
          `<b style="font-family: serif">${item.kecamatan}</b><br/>${item.count} anggota`,
        )
    })

    return () => {
      map.remove()
      mapInstanceRef.current = null
    }
  }, [data])

  return (
    <div
      ref={mapRef}
      style={{ width: '100%', height: '100%', background: '#e8d8c4' }}
    />
  )
}
```

- [ ] **Step 3: Create map page**

`src/app/map/page.tsx`:
```typescript
'use client'
import dynamic from 'next/dynamic'
import { AdminGuard } from '@/components/guards/AdminGuard'
import { AdminShell } from '@/components/AdminShell'
import { useMapData } from '@/lib/queries/map'

// Leaflet cannot be SSR'd — load client only
const JeparaMap = dynamic(
  () => import('@/components/JeparaMap').then(m => m.JeparaMap),
  { ssr: false, loading: () => (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%' }}>
      <p style={{ fontFamily: 'var(--font-body)', fontStyle: 'italic', color: 'var(--ink-mute)' }}>
        Memuat peta…
      </p>
    </div>
  )},
)

function HeatmapPage() {
  const { data, isLoading } = useMapData()

  const sorted = [...(data ?? [])].sort((a, b) => b.count - a.count)

  return (
    <AdminShell breadcrumb="Pengelolaan · Peta Jepara">
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 280px', gap: 20, height: 'calc(100vh - 56px - 48px - 48px)' }}>
        {/* Map */}
        <div style={{ border: '0.5px solid var(--ink)', overflow: 'hidden', position: 'relative' }}>
          {!isLoading && data && <JeparaMap data={data} />}
          {isLoading && (
            <div style={{
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              height: '100%', fontFamily: 'var(--font-body)', fontStyle: 'italic',
              color: 'var(--ink-mute)',
            }}>
              Memuat…
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div style={{
          background: 'var(--paper-2)', border: '0.5px solid var(--ink)',
          overflow: 'auto',
        }}>
          <div style={{ padding: '16px 18px', borderBottom: '0.5px solid var(--ink)' }}>
            <div className="smallcaps" style={{ marginBottom: 4 }}>Sebaran Anggota</div>
            <div className="masthead" style={{ fontSize: 20 }}>Per Kecamatan</div>
          </div>
          <div style={{ padding: '8px 0' }}>
            {sorted.map((item, i) => (
              <div key={item.kecamatan} style={{
                display: 'flex', alignItems: 'center', gap: 12,
                padding: '8px 18px',
                borderBottom: i < sorted.length - 1 ? '0.5px solid var(--border)' : 'none',
              }}>
                <div style={{
                  minWidth: 24, textAlign: 'right',
                  fontFamily: 'var(--font-meta)', fontSize: 10, color: 'var(--ink-mute)',
                }}>
                  {i + 1}
                </div>
                <div style={{ flex: 1, fontFamily: 'var(--font-display)', fontSize: 14 }}>
                  {item.kecamatan}
                </div>
                <div style={{ fontFamily: 'var(--font-meta)', fontSize: 13, color: 'var(--brick)' }}>
                  {item.count}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </AdminShell>
  )
}

export default function MapPage() {
  return <AdminGuard><HeatmapPage /></AdminGuard>
}
```

- [ ] **Step 4: Add leaflet CSS to layout**

`src/app/layout.tsx` — add leaflet stylesheet:
```typescript
import type { Metadata } from 'next'
import './globals.css'
import { Providers } from '@/components/providers'

export const metadata: Metadata = {
  title: 'Pustaka Admin',
  description: 'Pengelolaan Bookclub Jepara',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <head>
        <link
          rel="stylesheet"
          href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"
        />
      </head>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  )
}
```

- [ ] **Step 5: Commit**

```bash
git add packages/admin-web/src/lib/queries/map.ts packages/admin-web/src/components/JeparaMap.tsx packages/admin-web/src/app/map/ packages/admin-web/src/app/layout.tsx
git commit -m "feat(admin-web): add Jepara heatmap with Leaflet.js circle markers per kecamatan"
```

---

### Task 8: Events Management

**Files:**
- Create: `packages/admin-web/src/lib/queries/events.ts`
- Create: `packages/admin-web/src/app/events/page.tsx`
- Create: `packages/admin-web/src/app/events/new/page.tsx`
- Create: `packages/admin-web/src/app/events/[id]/edit/page.tsx`

- [ ] **Step 1: Create event queries**

`src/lib/queries/events.ts`:
```typescript
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { apiClient } from '@/lib/api'

export interface AdminEvent {
  id: string
  title: string
  description: string
  location: string
  posterUrl: string | null
  startTime: string
  maxRsvp: number | null
  status: string
  createdAt: string
  _count: { eventRsvps: number }
}

export function useAdminEvents() {
  return useQuery<AdminEvent[]>({
    queryKey: ['admin', 'events'],
    queryFn: () => apiClient('/admin/events'),
  })
}

export function useAdminEvent(id: string) {
  return useQuery<AdminEvent>({
    queryKey: ['admin', 'events', id],
    queryFn: () => apiClient(`/admin/events/${id}`),
    enabled: !!id,
  })
}

export function useCreateEvent() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: Omit<AdminEvent, 'id' | 'createdAt' | '_count'>) =>
      apiClient('/admin/events', { method: 'POST', body: JSON.stringify(data) }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin', 'events'] }),
  })
}

export function useUpdateEvent() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<AdminEvent> }) =>
      apiClient(`/admin/events/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin', 'events'] }),
  })
}

export function useDeleteEvent() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) =>
      apiClient(`/admin/events/${id}`, { method: 'DELETE' }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin', 'events'] }),
  })
}
```

- [ ] **Step 2: Create events list page**

`src/app/events/page.tsx`:
```typescript
'use client'
import { AdminGuard } from '@/components/guards/AdminGuard'
import { AdminShell } from '@/components/AdminShell'
import { useAdminEvents, useDeleteEvent } from '@/lib/queries/events'
import Link from 'next/link'

function EventsList() {
  const { data: events, isLoading } = useAdminEvents()
  const deleteEvent = useDeleteEvent()

  function handleDelete(id: string, title: string) {
    if (!window.confirm(`Hapus acara "${title}"?`)) return
    deleteEvent.mutate(id)
  }

  return (
    <AdminShell
      breadcrumb="Pengelolaan · Acara"
      action={
        <Link href="/events/new">
          <div style={{
            padding: '7px 14px', background: 'var(--ink)', color: 'var(--paper-3)',
            fontFamily: 'var(--font-meta)', fontSize: 11, letterSpacing: '0.06em',
            textTransform: 'uppercase', cursor: 'pointer',
          }}>
            + Acara Baru
          </div>
        </Link>
      }
    >
      <div style={{ marginBottom: 18 }}>
        <div className="smallcaps" style={{ marginBottom: 4 }}>
          {events?.length ?? 0} acara
        </div>
        <h1 className="masthead" style={{ margin: 0, fontSize: 32 }}>Daftar Acara</h1>
      </div>

      <div style={{ background: 'var(--paper-2)', border: '0.5px solid var(--ink)' }}>
        {/* Header */}
        <div style={{
          display: 'grid', gridTemplateColumns: '2.5fr 1.5fr 1fr 1fr 1fr 0.8fr',
          padding: '10px 16px', gap: 10, borderBottom: '0.5px solid var(--ink)',
          background: 'var(--paper)',
        }}>
          {['Judul', 'Lokasi', 'Tanggal', 'RSVP', 'Status', ''].map((h, i) => (
            <div key={i} className="smallcaps" style={{ fontSize: 9 }}>{h}</div>
          ))}
        </div>

        {isLoading && (
          <div style={{ padding: 32, textAlign: 'center', fontStyle: 'italic', color: 'var(--ink-mute)' }}>
            Memuat…
          </div>
        )}

        {(events ?? []).map((e, i, arr) => (
          <div key={e.id} style={{
            display: 'grid', gridTemplateColumns: '2.5fr 1.5fr 1fr 1fr 1fr 0.8fr',
            padding: '12px 16px', gap: 10, alignItems: 'center',
            borderBottom: i < arr.length - 1 ? '0.5px solid var(--border)' : 'none',
          }}>
            <div>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: 14 }}>{e.title}</div>
            </div>
            <div style={{ fontFamily: 'var(--font-body)', fontSize: 13, color: 'var(--ink-soft)' }}>
              {e.location}
            </div>
            <div style={{ fontFamily: 'var(--font-meta)', fontSize: 11, color: 'var(--ink-mute)' }}>
              {new Date(e.startTime).toLocaleDateString('id-ID', {
                day: 'numeric', month: 'short', year: 'numeric',
              })}
            </div>
            <div style={{ fontFamily: 'var(--font-meta)', fontSize: 11, color: 'var(--ink-soft)' }}>
              {e._count.eventRsvps}{e.maxRsvp ? `/${e.maxRsvp}` : ''}
            </div>
            <span style={{
              display: 'inline-block', padding: '2px 8px',
              fontFamily: 'var(--font-meta)', fontSize: 9, letterSpacing: '0.04em',
              border: `0.5px solid ${e.status === 'CANCELLED' ? 'var(--brick)' : 'var(--ink-mute)'}`,
              color: e.status === 'CANCELLED' ? 'var(--brick)' : 'var(--ink-mute)',
              textTransform: 'uppercase',
            }}>
              {e.status}
            </span>
            <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
              <Link href={`/events/${e.id}/edit`} style={{
                fontFamily: 'var(--font-meta)', fontSize: 10, color: 'var(--ink-mute)',
                textDecoration: 'none',
              }}>
                Sunting
              </Link>
              <button onClick={() => handleDelete(e.id, e.title)} style={{
                fontFamily: 'var(--font-meta)', fontSize: 10, color: 'var(--brick)',
                background: 'transparent', border: 'none', cursor: 'pointer', padding: 0,
              }}>
                Hapus
              </button>
            </div>
          </div>
        ))}
      </div>
    </AdminShell>
  )
}

export default function EventsPage() {
  return <AdminGuard><EventsList /></AdminGuard>
}
```

- [ ] **Step 3: Create shared EventForm component inline in new/edit pages**

`src/app/events/new/page.tsx`:
```typescript
'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { AdminGuard } from '@/components/guards/AdminGuard'
import { AdminShell } from '@/components/AdminShell'
import { useCreateEvent } from '@/lib/queries/events'
import { apiClient } from '@/lib/api'

function fieldStyle(extra?: object) {
  return {
    width: '100%', padding: '10px 12px',
    border: '0.5px solid var(--ink)', background: 'var(--paper-3)',
    fontFamily: 'var(--font-body)', fontSize: 15, color: 'var(--ink)',
    outline: 'none', boxSizing: 'border-box' as const,
    ...extra,
  }
}

function labelStyle() {
  return { display: 'block', marginBottom: 6, fontFamily: 'var(--font-meta)', fontSize: 10, letterSpacing: '0.08em', textTransform: 'uppercase' as const, color: 'var(--ink-mute)' }
}

function NewEventForm() {
  const router = useRouter()
  const createEvent = useCreateEvent()
  const [form, setForm] = useState({
    title: '', description: '', location: '',
    startTime: '', maxRsvp: '', posterUrl: '',
  })
  const [uploading, setUploading] = useState(false)

  function set(key: string, value: string) {
    setForm(prev => ({ ...prev, [key]: value }))
  }

  async function handlePosterUpload(file: File) {
    setUploading(true)
    try {
      const { uploadUrl, publicUrl } = await apiClient<{ uploadUrl: string; publicUrl: string }>(
        '/media/upload-url',
        {
          method: 'POST',
          body: JSON.stringify({ filename: file.name, contentType: file.type }),
        },
      )
      await fetch(uploadUrl, { method: 'PUT', body: file, headers: { 'Content-Type': file.type } })
      set('posterUrl', publicUrl)
    } finally {
      setUploading(false)
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    await createEvent.mutateAsync({
      title: form.title,
      description: form.description,
      location: form.location,
      startTime: new Date(form.startTime).toISOString(),
      maxRsvp: form.maxRsvp ? parseInt(form.maxRsvp) : null,
      posterUrl: form.posterUrl || null,
      status: 'UPCOMING',
    })
    router.push('/events')
  }

  return (
    <AdminShell breadcrumb="Pengelolaan · Acara · Baru">
      <div style={{ maxWidth: 640 }}>
        <div style={{ marginBottom: 24 }}>
          <div className="smallcaps" style={{ marginBottom: 4 }}>Buat Acara Baru</div>
          <h1 className="masthead" style={{ margin: 0, fontSize: 32 }}>Acara Baru</h1>
        </div>

        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: 20 }}>
            <label style={labelStyle()}>Judul</label>
            <input
              required
              value={form.title}
              onChange={e => set('title', e.target.value)}
              style={fieldStyle()}
            />
          </div>

          <div style={{ marginBottom: 20 }}>
            <label style={labelStyle()}>Deskripsi</label>
            <textarea
              required
              rows={4}
              value={form.description}
              onChange={e => set('description', e.target.value)}
              style={fieldStyle({ resize: 'vertical' })}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 20 }}>
            <div>
              <label style={labelStyle()}>Lokasi</label>
              <input
                required
                value={form.location}
                onChange={e => set('location', e.target.value)}
                style={fieldStyle()}
              />
            </div>
            <div>
              <label style={labelStyle()}>Waktu Mulai</label>
              <input
                required
                type="datetime-local"
                value={form.startTime}
                onChange={e => set('startTime', e.target.value)}
                style={fieldStyle()}
              />
            </div>
          </div>

          <div style={{ marginBottom: 20 }}>
            <label style={labelStyle()}>Maks. RSVP (kosongkan jika tidak terbatas)</label>
            <input
              type="number"
              min={1}
              value={form.maxRsvp}
              onChange={e => set('maxRsvp', e.target.value)}
              style={fieldStyle({ width: 160 })}
            />
          </div>

          <div style={{ marginBottom: 28 }}>
            <label style={labelStyle()}>Poster Acara</label>
            <input
              type="file"
              accept="image/*"
              onChange={e => e.target.files?.[0] && handlePosterUpload(e.target.files[0])}
              style={{ fontFamily: 'var(--font-meta)', fontSize: 12 }}
            />
            {uploading && (
              <div style={{ fontFamily: 'var(--font-meta)', fontSize: 10, color: 'var(--ink-mute)', marginTop: 6 }}>
                Mengunggah…
              </div>
            )}
            {form.posterUrl && (
              <div style={{ marginTop: 10 }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={form.posterUrl} alt="Poster" style={{ maxHeight: 160, border: '0.5px solid var(--ink)' }} />
              </div>
            )}
          </div>

          <div style={{ display: 'flex', gap: 8 }}>
            <button type="submit" disabled={createEvent.isPending || uploading} style={{
              padding: '10px 24px', background: 'var(--ink)', color: 'var(--paper-3)',
              border: 'none', fontFamily: 'var(--font-meta)', fontSize: 11,
              letterSpacing: '0.06em', textTransform: 'uppercase', cursor: 'pointer',
            }}>
              {createEvent.isPending ? 'Menyimpan…' : 'Simpan Acara'}
            </button>
            <button type="button" onClick={() => router.back()} style={{
              padding: '10px 16px', background: 'transparent',
              border: '0.5px solid var(--ink-mute)', fontFamily: 'var(--font-meta)', fontSize: 11,
              letterSpacing: '0.06em', textTransform: 'uppercase', cursor: 'pointer',
              color: 'var(--ink-soft)',
            }}>
              Batal
            </button>
          </div>
        </form>
      </div>
    </AdminShell>
  )
}

export default function NewEventPage() {
  return <AdminGuard><NewEventForm /></AdminGuard>
}
```

- [ ] **Step 4: Create edit event page**

`src/app/events/[id]/edit/page.tsx`:
```typescript
'use client'
import { use, useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { AdminGuard } from '@/components/guards/AdminGuard'
import { AdminShell } from '@/components/AdminShell'
import { useAdminEvent, useUpdateEvent } from '@/lib/queries/events'
import { apiClient } from '@/lib/api'

export const dynamic = 'force-static'

function fieldStyle(extra?: object) {
  return {
    width: '100%', padding: '10px 12px',
    border: '0.5px solid var(--ink)', background: 'var(--paper-3)',
    fontFamily: 'var(--font-body)', fontSize: 15, color: 'var(--ink)',
    outline: 'none', boxSizing: 'border-box' as const,
    ...extra,
  }
}

function labelStyle() {
  return { display: 'block', marginBottom: 6, fontFamily: 'var(--font-meta)', fontSize: 10, letterSpacing: '0.08em', textTransform: 'uppercase' as const, color: 'var(--ink-mute)' }
}

function EditEventForm({ id }: { id: string }) {
  const router = useRouter()
  const { data: event } = useAdminEvent(id)
  const updateEvent = useUpdateEvent()
  const [form, setForm] = useState({
    title: '', description: '', location: '',
    startTime: '', maxRsvp: '', posterUrl: '',
  })
  const [uploading, setUploading] = useState(false)

  useEffect(() => {
    if (!event) return
    setForm({
      title: event.title,
      description: event.description,
      location: event.location,
      startTime: new Date(event.startTime).toISOString().slice(0, 16),
      maxRsvp: event.maxRsvp ? String(event.maxRsvp) : '',
      posterUrl: event.posterUrl ?? '',
    })
  }, [event])

  function set(key: string, value: string) {
    setForm(prev => ({ ...prev, [key]: value }))
  }

  async function handlePosterUpload(file: File) {
    setUploading(true)
    try {
      const { uploadUrl, publicUrl } = await apiClient<{ uploadUrl: string; publicUrl: string }>(
        '/media/upload-url',
        {
          method: 'POST',
          body: JSON.stringify({ filename: file.name, contentType: file.type }),
        },
      )
      await fetch(uploadUrl, { method: 'PUT', body: file, headers: { 'Content-Type': file.type } })
      set('posterUrl', publicUrl)
    } finally {
      setUploading(false)
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    await updateEvent.mutateAsync({
      id,
      data: {
        title: form.title,
        description: form.description,
        location: form.location,
        startTime: new Date(form.startTime).toISOString(),
        maxRsvp: form.maxRsvp ? parseInt(form.maxRsvp) : null,
        posterUrl: form.posterUrl || null,
      },
    })
    router.push('/events')
  }

  if (!event) {
    return (
      <AdminShell breadcrumb="Pengelolaan · Acara · Sunting">
        <p style={{ fontFamily: 'var(--font-body)', fontStyle: 'italic', color: 'var(--ink-mute)' }}>
          Memuat…
        </p>
      </AdminShell>
    )
  }

  return (
    <AdminShell breadcrumb={`Pengelolaan · Acara · ${event.title} · Sunting`}>
      <div style={{ maxWidth: 640 }}>
        <div style={{ marginBottom: 24 }}>
          <div className="smallcaps" style={{ marginBottom: 4 }}>Sunting Acara</div>
          <h1 className="masthead" style={{ margin: 0, fontSize: 32 }}>{event.title}</h1>
        </div>

        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: 20 }}>
            <label style={labelStyle()}>Judul</label>
            <input required value={form.title} onChange={e => set('title', e.target.value)} style={fieldStyle()} />
          </div>

          <div style={{ marginBottom: 20 }}>
            <label style={labelStyle()}>Deskripsi</label>
            <textarea required rows={4} value={form.description} onChange={e => set('description', e.target.value)} style={fieldStyle({ resize: 'vertical' })} />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 20 }}>
            <div>
              <label style={labelStyle()}>Lokasi</label>
              <input required value={form.location} onChange={e => set('location', e.target.value)} style={fieldStyle()} />
            </div>
            <div>
              <label style={labelStyle()}>Waktu Mulai</label>
              <input required type="datetime-local" value={form.startTime} onChange={e => set('startTime', e.target.value)} style={fieldStyle()} />
            </div>
          </div>

          <div style={{ marginBottom: 20 }}>
            <label style={labelStyle()}>Maks. RSVP</label>
            <input type="number" min={1} value={form.maxRsvp} onChange={e => set('maxRsvp', e.target.value)} style={fieldStyle({ width: 160 })} />
          </div>

          <div style={{ marginBottom: 28 }}>
            <label style={labelStyle()}>Poster Acara</label>
            {form.posterUrl && (
              <div style={{ marginBottom: 10 }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={form.posterUrl} alt="Poster" style={{ maxHeight: 160, border: '0.5px solid var(--ink)' }} />
              </div>
            )}
            <input type="file" accept="image/*" onChange={e => e.target.files?.[0] && handlePosterUpload(e.target.files[0])} style={{ fontFamily: 'var(--font-meta)', fontSize: 12 }} />
            {uploading && <div style={{ fontFamily: 'var(--font-meta)', fontSize: 10, color: 'var(--ink-mute)', marginTop: 6 }}>Mengunggah…</div>}
          </div>

          <div style={{ display: 'flex', gap: 8 }}>
            <button type="submit" disabled={updateEvent.isPending || uploading} style={{
              padding: '10px 24px', background: 'var(--ink)', color: 'var(--paper-3)',
              border: 'none', fontFamily: 'var(--font-meta)', fontSize: 11,
              letterSpacing: '0.06em', textTransform: 'uppercase', cursor: 'pointer',
            }}>
              {updateEvent.isPending ? 'Menyimpan…' : 'Simpan Perubahan'}
            </button>
            <button type="button" onClick={() => router.back()} style={{
              padding: '10px 16px', background: 'transparent',
              border: '0.5px solid var(--ink-mute)', fontFamily: 'var(--font-meta)', fontSize: 11,
              letterSpacing: '0.06em', textTransform: 'uppercase', cursor: 'pointer', color: 'var(--ink-soft)',
            }}>
              Batal
            </button>
          </div>
        </form>
      </div>
    </AdminShell>
  )
}

export default function EditEventPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  return <AdminGuard><EditEventForm id={id} /></AdminGuard>
}
```

- [ ] **Step 5: Commit**

```bash
git add packages/admin-web/src/lib/queries/events.ts packages/admin-web/src/app/events/
git commit -m "feat(admin-web): add events management (list, create, edit) with poster upload"
```

---

### Task 9: Static Export Verification

**Files:**
- Modify: `packages/admin-web/next.config.ts` (confirm correct)

- [ ] **Step 1: Build admin-web**

```bash
cd packages/admin-web && bun run build
```

Expected: `out/` directory created. No TypeScript errors.

- [ ] **Step 2: Verify static output**

```bash
ls packages/admin-web/out/
```

Expected: `index.html`, `login/`, `members/`, `stories/`, `map/`, `events/` directories present.

- [ ] **Step 3: Serve locally and smoke-test**

```bash
cd packages/admin-web && npx serve out -p 4002
```

Visit `http://localhost:4002` — should redirect to `/login` (or show login page). Verify:
- Masthead "Pustaka" + "Admin · Bookclub Jepara" subtitle renders
- Google sign-in div is present
- Navigation to `/members`, `/stories`, `/map`, `/events` shows skeleton UI without errors

- [ ] **Step 4: Final commit**

```bash
git add packages/admin-web/
git commit -m "feat(admin-web): verify static export builds cleanly"
```

---

## Summary

All 4 phases are now planned:

| Phase | File | What It Builds |
|---|---|---|
| 1 — Infrastructure | `2026-05-18-pustaka-01-infrastructure.md` | Monorepo, Docker, Nginx, Makefile |
| 2 — Backend | `2026-05-18-pustaka-02-backend.md` | Hono API, Prisma, auth, all routes |
| 3 — Member Web | `2026-05-18-pustaka-03-member-web.md` | 17-screen member app, Klasik UI |
| 4 — Admin Web | `2026-05-18-pustaka-04-admin-web.md` | Admin dashboard, moderation, heatmap |

Execute phases in order — each depends on the previous.
