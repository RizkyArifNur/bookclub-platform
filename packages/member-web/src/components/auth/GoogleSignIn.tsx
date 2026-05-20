'use client'
import { signInWithPopup, GoogleAuthProvider } from 'firebase/auth'
import { useRouter } from 'next/navigation'
import { firebaseAuth } from '@/lib/firebase'
import { useAuth } from '@/lib/auth'

export function GoogleSignIn() {
  const { login } = useAuth()
  const router    = useRouter()

  async function handleSignIn() {
    const result  = await signInWithPopup(firebaseAuth, new GoogleAuthProvider())
    const idToken = await result.user.getIdToken()
    await login(idToken)
    router.push('/')
  }

  return (
    <div style={{ display: 'flex', justifyContent: 'center' }}>
      <button
        onClick={handleSignIn}
        style={{
          display: 'flex', alignItems: 'center', gap: 10,
          padding: '10px 24px',
          border: '0.5px solid var(--ink)',
          background: 'transparent',
          color: 'var(--ink)',
          fontFamily: 'var(--font-meta)', fontSize: 12, letterSpacing: '0.06em',
          cursor: 'pointer',
        }}
      >
        Masuk dengan Google
      </button>
    </div>
  )
}
