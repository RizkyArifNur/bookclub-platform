'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

const tabs = [
  { id: 'home',   href: '/',        label: 'Beranda', icon: HomeIcon },
  { id: 'search', href: '/explore', label: 'Jelajah', icon: SearchIcon },
  { id: 'write',  href: '/write',   label: 'Tulis',   icon: PenIcon, primary: true },
  { id: 'events', href: '/events',  label: 'Acara',   icon: CalIcon },
  { id: 'me',     href: '/me',      label: 'Saya',    icon: UserIcon },
]

export function TabBar() {
  const pathname = usePathname()

  return (
    <nav style={{
      position:       'fixed',
      bottom:          0,
      left:            0,
      right:           0,
      background:     'var(--paper)',
      borderTop:      '1px solid var(--border)',
      padding:        '8px 8px 22px',
      display:        'flex',
      justifyContent: 'space-around',
      alignItems:     'center',
      zIndex:          50,
    }}>
      {tabs.map(t => {
        const Icon = t.icon
        const active = pathname === t.href || (t.href !== '/' && pathname.startsWith(t.href))
        if (t.primary) {
          return (
            <Link key={t.id} href={t.href} style={{ flex: 1, display: 'flex', justifyContent: 'center' }}>
              <div style={{
                width: 48, height: 48, borderRadius: '50%',
                background:      'var(--pink)',
                color:           '#fff',
                display:         'flex',
                alignItems:      'center',
                justifyContent:  'center',
                boxShadow:       '0 6px 16px rgba(255,79,168,.4)',
                border:          '3px solid var(--paper)',
                marginTop:       -22,
              }}>
                <Icon size={20} color="#fff" />
              </div>
            </Link>
          )
        }
        return (
          <Link key={t.id} href={t.href} style={{
            display:        'flex',
            flexDirection:  'column',
            alignItems:     'center',
            gap:             3,
            color:          active ? 'var(--pink)' : '#b6b2a9',
            flex:            1,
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
