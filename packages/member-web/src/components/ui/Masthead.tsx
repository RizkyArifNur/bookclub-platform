import Link from 'next/link'

export function Masthead(_props: { edition?: string; date?: string; showNotificationDot?: boolean }) {
  const { showNotificationDot } = _props
  return (
    <header style={{
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      padding: '12px 22px 10px',
      borderBottom: '1px solid var(--border)',
    }}>
      <span style={{ fontFamily: 'var(--font-brand)', fontSize: 13, letterSpacing: '-0.01em', color: 'var(--ink)' }}>
        BOOK CLUB JEPARA
      </span>
      <Link href="/me/notifications" style={{ color: 'inherit', textDecoration: 'none', position: 'relative', display: 'flex', alignItems: 'center' }}>
        <BellIcon />
        {showNotificationDot && (
          <span style={{
            position: 'absolute', top: -2, right: -2,
            width: 7, height: 7, borderRadius: '50%',
            background: 'var(--pink)',
          }} />
        )}
      </Link>
    </header>
  )
}

function BellIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M6 8a6 6 0 0112 0v5l2 3H4l2-3V8zM10 19a2 2 0 004 0" />
    </svg>
  )
}
