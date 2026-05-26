'use client'
import { createContext, useContext, useState, useEffect, type ReactNode } from 'react'
import { TOKEN_STORAGE_KEY, apiClient } from './api'

type AuthUser = {
  id:     string
  name:   string
  role:   'MEMBER' | 'ADMIN'
  status: 'ACTIVE' | 'FROZEN' | 'BANNED'
}

type AuthContextValue = {
  user:    AuthUser | null
  token:   string | null
  loading: boolean
  login:   (idToken: string) => Promise<void>
  logout:  () => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user,    setUser]    = useState<AuthUser | null>(null)
  const [token,   setToken]   = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const stored = localStorage.getItem(TOKEN_STORAGE_KEY)
    if (stored) {
      setToken(stored)
      apiClient<{ id: string; name: string; role: 'MEMBER' | 'ADMIN'; status: 'ACTIVE' | 'FROZEN' | 'BANNED' }>('/users/me')
        .then(setUser)
        .catch((err) => {
          // Only clear the token if it is actually invalid/expired (401/403).
          // Network errors or server errors (5xx) should not force a re-login.
          if (err?.status === 401 || err?.status === 403) {
            localStorage.removeItem(TOKEN_STORAGE_KEY)
            setToken(null)
          }
        })
        .finally(() => setLoading(false))
    } else {
      setLoading(false)
    }
  }, [])

  async function login(idToken: string) {
    const res = await apiClient<{ accessToken: string; user: AuthUser }>(
      '/auth/firebase',
      { method: 'POST', body: JSON.stringify({ idToken }), skipAuth: true }
    )
    localStorage.setItem(TOKEN_STORAGE_KEY, res.accessToken)
    setToken(res.accessToken)
    setUser(res.user)
  }

  function logout() {
    localStorage.removeItem(TOKEN_STORAGE_KEY)
    setToken(null)
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, token, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
