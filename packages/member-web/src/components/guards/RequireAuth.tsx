'use client'
import { useRouter } from 'next/navigation'
import type { ReactNode } from 'react'
import { useAuth } from '../../lib/auth'
import { Fleuron } from '../ui/Fleuron'

export function RequireAuth({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth()
  const router = useRouter()

  if (loading) {
    return <div style={{ minHeight: '100svh', background: 'var(--paper)' }} />
  }

  if (!user) {
    return (
      <div style={{ minHeight: '100svh', background: 'var(--paper)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 16 }}>
        <Fleuron />
        <p style={{ fontFamily: 'var(--font-body)', fontStyle: 'italic', color: 'var(--ink-mute)' }}>Silakan masuk dulu.</p>
        <button onClick={() => router.push('/login')} style={{ padding: '10px 24px', background: 'var(--brick)', color: 'var(--paper-3)', border: 'none', fontFamily: 'var(--font-meta)', fontSize: 11, letterSpacing: '0.08em', textTransform: 'uppercase', cursor: 'pointer' }}>
          Masuk
        </button>
      </div>
    )
  }

  return <>{children}</>
}
