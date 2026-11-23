'use client'

import * as React from 'react'
import { AppShell } from '@/components/app-shell'
import { LoginScreen } from '@/components/auth/login-screen'
import { useAuth } from '@/components/providers/auth-provider'
import { Spinner } from '@/components/ui/spinner'

export function AuthGate({ children }: { children: React.ReactNode }) {
  const { status } = useAuth()

  if (status === 'loading') {
    return (
      <div
        role="status"
        className="flex min-h-dvh items-center justify-center bg-background text-muted-foreground"
      >
        <Spinner className="size-5" />
        <span className="sr-only">Loading</span>
      </div>
    )
  }

  if (status === 'unauthenticated') return <LoginScreen />

  return (
    <div className="animate-in fade-in-0 duration-500">
      <AppShell>{children}</AppShell>
    </div>
  )
}
