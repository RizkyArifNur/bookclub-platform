'use client'
import { useEffect, type ReactNode } from 'react'
import { useRouter } from 'next/navigation'
import { useAdminAuth } from '@/lib/auth'

export function AdminGuard({ children }: { children: ReactNode }) {
  const { user, token } = useAdminAuth()
  const router = useRouter()

  useEffect(() => {
    if (token === null && typeof window !== 'undefined') {
      const stored = localStorage.getItem('admin_token')
      if (!stored) {
        router.replace('/login')
        return
      }
    }
    if (user && user.role !== 'ADMIN') {
      router.replace('/login')
    }
  }, [user, token, router])

  if (!user || user.role !== 'ADMIN') return null

  return <>{children}</>
}
