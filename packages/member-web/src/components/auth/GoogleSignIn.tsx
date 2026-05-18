'use client'
import { useAuth } from '../../lib/auth'
import { useRouter } from 'next/navigation'

declare global {
  interface Window {
    google: {
      accounts: {
        id: {
          initialize: (config: object) => void
          renderButton: (el: HTMLElement, config: object) => void
          prompt: () => void
        }
      }
    }
  }
}

export function GoogleSignIn() {
  const { login } = useAuth()
  const router    = useRouter()

  function handleCredentialResponse(response: { credential: string }) {
    login(response.credential)
      .then(() => router.push('/'))
      .catch(console.error)
  }

  function initGoogle(el: HTMLDivElement | null) {
    if (!el || !window.google) return
    window.google.accounts.id.initialize({
      client_id:          process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID,
      callback:           handleCredentialResponse,
      auto_select:        false,
      cancel_on_tap_outside: true,
    })
    window.google.accounts.id.renderButton(el, {
      type:  'standard',
      theme: 'outline',
      size:  'large',
      text:  'signin_with',
      locale: 'id',
    })
  }

  return <div ref={initGoogle} style={{ display: 'flex', justifyContent: 'center' }} />
}
