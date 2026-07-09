'use client'
import { useState } from 'react'
import { signInWithPopup, GoogleAuthProvider } from 'firebase/auth'
import type { ReactNode } from 'react'
import { useAuth }      from '../../lib/auth'
import { firebaseAuth } from '../../lib/firebase'

export function RequireAuth({ children }: { children: ReactNode }) {
  const { user, loading, login } = useAuth()
  const [dismissed, setDismissed] = useState(false)
  const [signingIn, setSigningIn] = useState(false)

  async function handleSignIn() {
    if (signingIn) return
    setSigningIn(true)
    try {
      const result  = await signInWithPopup(firebaseAuth, new GoogleAuthProvider())
      const idToken = await result.user.getIdToken()
      await login(idToken)
    } catch (err: any) {
      if (err?.code === 'auth/popup-closed-by-user') return
      if (err?.code === 'auth/popup-blocked') {
        alert('Pop-up diblokir browser. Izinkan pop-up untuk situs ini, lalu coba lagi.')
      }
    } finally {
      setSigningIn(false)
    }
  }

  if (loading) {
    return <div style={{ minHeight: '100svh', background: 'var(--paper)' }} />
  }

  if (user || dismissed) {
    return <>{children}</>
  }

  return (
    <div style={{ position: 'relative', minHeight: '100svh' }}>
      {/* Dimmed children */}
      <div style={{ opacity: 0.28, pointerEvents: 'none', userSelect: 'none' }}>
        {children}
      </div>

      {/* Tap-to-dismiss backdrop */}
      <div
        style={{ position: 'fixed', inset: 0, zIndex: 40 }}
        onClick={() => setDismissed(true)}
      />

      {/* Bottom sheet */}
      <div style={{
        position:     'fixed',
        bottom:        0,
        left:          0,
        right:         0,
        zIndex:        50,
        background:   '#ffffff',
        borderRadius: '26px 26px 0 0',
        boxShadow:    '0 -16px 48px rgba(20,20,20,.18)',
        padding:      '0 28px 48px',
        animation:    'sheet-up .38s cubic-bezier(.2,.7,.3,1) both',
      }}>
        {/* Drag handle */}
        <div style={{ display: 'flex', justifyContent: 'center', padding: '14px 0 22px' }}>
          <div style={{ width: 36, height: 4, borderRadius: 2, background: 'var(--border)' }} />
        </div>

        {/* Lock circle */}
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 22 }}>
          <div style={{
            width:          72,
            height:         72,
            borderRadius:   '50%',
            background:     'var(--pink)',
            display:        'flex',
            alignItems:     'center',
            justifyContent: 'center',
          }}>
            <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="11" width="18" height="11" rx="2"/>
              <path d="M7 11V7a5 5 0 0110 0v4"/>
            </svg>
          </div>
        </div>

        {/* Heading */}
        <h2 style={{
          fontFamily:  'var(--font-display)',
          fontWeight:   800,
          fontSize:     24,
          color:       'var(--ink)',
          margin:      '0 0 12px',
          textAlign:   'center',
          lineHeight:   1.1,
        }}>
          Masuk dulu, ya
        </h2>

        {/* Description */}
        <p style={{
          fontFamily:  'var(--font-meta)',
          fontSize:     13,
          lineHeight:   1.6,
          color:       'var(--ink-mute)',
          textAlign:   'center',
          margin:      '0 0 26px',
        }}>
          Untuk{' '}
          <strong style={{ color: 'var(--ink)', fontWeight: 700 }}>menulis</strong>,{' '}
          <strong style={{ color: 'var(--ink)', fontWeight: 700 }}>berkomentar</strong>, dan{' '}
          <strong style={{ color: 'var(--ink)', fontWeight: 700 }}>menyorot</strong>{' '}
          cerita, kamu perlu masuk terlebih dahulu.
        </p>

        {/* Google sign-in */}
        <button
          onClick={handleSignIn}
          disabled={signingIn}
          style={{
            width:           '100%',
            padding:          '14px',
            background:      'var(--pink)',
            color:           '#ffffff',
            border:          'none',
            borderRadius:     999,
            fontFamily:      'var(--font-meta)',
            fontSize:         13,
            fontWeight:       700,
            cursor:           signingIn ? 'not-allowed' : 'pointer',
            opacity:          signingIn ? 0.65 : 1,
            display:         'flex',
            alignItems:      'center',
            justifyContent:  'center',
            gap:              10,
            marginBottom:     14,
          }}
        >
          <GoogleSvg />
          {signingIn ? 'Memuat...' : 'Masuk dengan Google'}
        </button>

        {/* Dismiss */}
        <button
          onClick={() => setDismissed(true)}
          style={{
            display:     'block',
            width:       '100%',
            background:  'none',
            border:      'none',
            cursor:      'pointer',
            fontFamily:  'var(--font-meta)',
            fontSize:     12,
            color:       'var(--ink-faint)',
            textAlign:   'center',
            padding:     '6px 0',
          }}
        >
          Nanti saja — kembali menjelajah
        </button>
      </div>
    </div>
  )
}

function GoogleSvg() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
      <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
    </svg>
  )
}
