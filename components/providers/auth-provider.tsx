'use client'

import * as React from 'react'
import { supabase } from '@/lib/supabase'

export interface Session {
  email: string
  name: string
}

type AuthStatus = 'loading' | 'authenticated' | 'unauthenticated'

interface AuthContextValue {
  status: AuthStatus
  session: Session | null
  signIn: (email: string, passwordOrRemember?: string | boolean, remember?: boolean) => Promise<{ error?: string }>
  signOut: () => Promise<void>
}

const AuthContext = React.createContext<AuthContextValue | null>(null)

function nameFromEmail(email: string) {
  const local = email.split('@')[0] ?? email
  const words = local.split(/[._-]+/).filter(Boolean)
  if (words.length === 0) return 'Moodies Admin'
  return words.map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [status, setStatus] = React.useState<AuthStatus>('loading')
  const [session, setSession] = React.useState<Session | null>(null)

  React.useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      const user = data.session?.user
      if (user?.email) {
        setSession({ email: user.email, name: nameFromEmail(user.email) })
        setStatus('authenticated')
      } else {
        setSession(null)
        setStatus('unauthenticated')
      }
    })

    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      const user = nextSession?.user
      if (user?.email) {
        setSession({ email: user.email, name: nameFromEmail(user.email) })
        setStatus('authenticated')
      } else {
        setSession(null)
        setStatus('unauthenticated')
      }
    })

    return () => listener.subscription.unsubscribe()
  }, [])

  const signIn = React.useCallback(
    async (email: string, passwordOrRemember?: string | boolean) => {
      const password = typeof passwordOrRemember === 'string' ? passwordOrRemember : ''
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      })

      if (error) {
        return { error: error.message }
      }

      if (data.user?.email) {
        setSession({ email: data.user.email, name: nameFromEmail(data.user.email) })
        setStatus('authenticated')
      }
      return {}
    },
    [],
  )

  const signOut = React.useCallback(async () => {
    await supabase.auth.signOut()
    setSession(null)
    setStatus('unauthenticated')
  }, [])

  const value = React.useMemo(
    () => ({ status, session, signIn, signOut }),
    [status, session, signIn, signOut],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = React.useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}