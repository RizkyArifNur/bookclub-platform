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
