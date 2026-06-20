'use client'
import {
  createContext, useContext, useEffect, useState, type ReactNode,
} from 'react'
import { apiClient } from './api'

interface AdminUser {
  id: string
  name: string
  email: string
  role: 'ADMIN' | 'MEMBER'
  status: string
}

interface AuthState {
  user: AdminUser | null
  token: string | null
  login: (idToken: string) => Promise<void>
  logout: () => void
}

const AuthCtx = createContext<AuthState | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AdminUser | null>(null)
  const [token, setToken] = useState<string | null>(null)

  useEffect(() => {
    const stored = localStorage.getItem('admin_token')
    const storedUser = localStorage.getItem('admin_user')
    if (stored && storedUser) {
      try {
        setToken(stored)
        setUser(JSON.parse(storedUser) as AdminUser)
      } catch {
        localStorage.removeItem('admin_token')
        localStorage.removeItem('admin_user')
      }
    }
  }, [])

  async function login(idToken: string) {
    const res = await apiClient<{ accessToken: string; user: AdminUser }>(
      '/auth/firebase/admin',
      { method: 'POST', body: JSON.stringify({ idToken }) },
    )
    localStorage.setItem('admin_token', res.accessToken)
    localStorage.setItem('admin_user', JSON.stringify(res.user))
    setToken(res.accessToken)
    setUser(res.user)
  }

  function logout() {
    localStorage.removeItem('admin_token')
    localStorage.removeItem('admin_user')
    setToken(null)
    setUser(null)
  }

  return (
    <AuthCtx.Provider value={{ user, token, login, logout }}>
      {children}
    </AuthCtx.Provider>
  )
}

export function useAdminAuth() {
  const ctx = useContext(AuthCtx)
  if (!ctx) throw new Error('useAdminAuth must be inside AuthProvider')
  return ctx
}
