'use client'
import { useState, useEffect } from 'react'
import { signInWithPopup, GoogleAuthProvider } from 'firebase/auth'
import { useRouter } from 'next/navigation'
import { useAdminAuth } from '@/lib/auth'
import { firebaseAuth } from '@/lib/firebase'

export default function AdminLoginPage() {
  const { login, user } = useAdminAuth()
  const router = useRouter()
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (user?.role === 'ADMIN') router.replace('/')
  }, [user, router])

  async function handleSignIn() {
    if (loading) return
    setLoading(true)
    try {
      const result  = await signInWithPopup(firebaseAuth, new GoogleAuthProvider())
      const idToken = await result.user.getIdToken()
      await login(idToken)
      router.replace('/')
    } catch (err: any) {
      if (err?.code === 'auth/popup-closed-by-user') return
      if (err?.code === 'auth/popup-blocked') {
        alert('Pop-up diblokir browser. Izinkan pop-up untuk situs ini.')
        return
      }
      alert('Akses ditolak. Pastikan akun ini terdaftar sebagai Admin.')
      console.error('Admin sign-in error', err)
    } finally {
      setLoading(false)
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
          type="button"
          onClick={handleSignIn}
          disabled={loading}
          style={{
            padding: '10px 24px',
            border: '0.5px solid var(--ink)',
            background: 'transparent',
            color: 'var(--ink)',
            fontFamily: 'var(--font-meta)', fontSize: 12, letterSpacing: '0.06em',
            cursor: loading ? 'not-allowed' : 'pointer',
            opacity: loading ? 0.6 : 1,
          }}
        >
          {loading ? 'Memuat...' : 'Masuk dengan Google'}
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
