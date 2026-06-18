'use client'
import { createContext, useContext, useState, useEffect, type ReactNode } from 'react'
import { useAuth } from '../../lib/auth'
import { useMe } from '../../lib/queries/users'
import { OnboardingModal } from './OnboardingModal'

interface OnboardingContextValue {
  openOnboarding: () => void
}

const OnboardingContext = createContext<OnboardingContextValue>({ openOnboarding: () => {} })

export function OnboardingProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false)
  const { user } = useAuth()
  const { data: me } = useMe()

  useEffect(() => {
    if (user && me && me.onboardedAt === null) {
      setOpen(true)
    }
  }, [user, me])

  return (
    <OnboardingContext.Provider value={{ openOnboarding: () => setOpen(true) }}>
      {children}
      {open && <OnboardingModal onClose={() => setOpen(false)} />}
    </OnboardingContext.Provider>
  )
}

export function useOnboarding() {
  return useContext(OnboardingContext)
}
