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
            Admin &nbsp;·&nbsp; Bookdate Jepara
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
