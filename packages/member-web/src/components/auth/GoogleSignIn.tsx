'use client'
import { useState } from 'react'
import { signInWithPopup, GoogleAuthProvider } from 'firebase/auth'
import { useRouter } from 'next/navigation'
import { firebaseAuth } from '@/lib/firebase'
import { useAuth } from '@/lib/auth'

export function GoogleSignIn() {
  const { login }       = useAuth()
  const router          = useRouter()
  const [loading, setLoading] = useState(false)

  async function handleSignIn() {
    if (loading) return
    setLoading(true)
    try {
      const result  = await signInWithPopup(firebaseAuth, new GoogleAuthProvider())
      const idToken = await result.user.getIdToken()
      await login(idToken)
      router.push('/')
    } catch (err: any) {
      if (err?.code === 'auth/popup-closed-by-user') return
      if (err?.code === 'auth/popup-blocked') {
        alert('Pop-up diblokir browser. Izinkan pop-up untuk situs ini, lalu coba lagi.')
        return
      }
      console.error('Sign-in error', err)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ display: 'flex', justifyContent: 'center' }}>
      <button
        type="button"
        onClick={handleSignIn}
        disabled={loading}
        style={{
          display: 'flex', alignItems: 'center', gap: 10,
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
    </div>
  )
}
