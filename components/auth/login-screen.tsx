'use client'

import * as React from 'react'
import { EyeIcon, EyeOffIcon, LockKeyholeIcon, MailIcon } from 'lucide-react'
import { toast } from 'sonner'
import { useAuth } from '@/components/providers/auth-provider'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Field, FieldGroup, FieldLabel } from '@/components/ui/field'
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from '@/components/ui/input-group'
import { Spinner } from '@/components/ui/spinner'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function LoginScreen() {
  const { signIn } = useAuth()
  const [email, setEmail] = React.useState('')
  const [password, setPassword] = React.useState('')
  const [remember, setRemember] = React.useState(true)
  const [showPassword, setShowPassword] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)
  const [submitting, setSubmitting] = React.useState(false)

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (submitting) return
    const trimmed = email.trim()
    if (!trimmed || !password) {
      setError('Enter both your email address and password to sign in.')
      return
    }
    if (!EMAIL_PATTERN.test(trimmed)) {
      setError('Enter a valid email address, for example admin@moodies.pk.')
      return
    }

    setError(null)
    setSubmitting(true)
    const result = await signIn(trimmed, password, remember)
    if (result?.error) {
      setError(result.error)
      setSubmitting(false)
    }
  }

  function handleForgot() {
    toast.info('Please contact the system administrator to reset your password.')
  }

  const hasError = error !== null

  return (
    <main className="relative isolate flex min-h-dvh items-center justify-center overflow-hidden bg-background p-4">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(to_right,var(--border)_1px,transparent_1px),linear-gradient(to_bottom,var(--border)_1px,transparent_1px)] bg-[size:48px_48px] opacity-40 [mask-image:radial-gradient(ellipse_at_center,black_20%,transparent_72%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top,color-mix(in_oklab,var(--primary)_35%,transparent),transparent_60%)]"
      />

      <Card className="w-full max-w-md animate-in fade-in-0 zoom-in-95 duration-500">
        <CardHeader className="justify-items-center text-center">
          <div
            aria-hidden="true"
            className="mb-2 flex size-12 items-center justify-center rounded-xl bg-primary text-xl font-semibold text-primary-foreground"
          >
            M
          </div>
          <CardTitle className="text-balance text-xl">
            Moodies Events &amp; Experiences | Merchandisers
          </CardTitle>
          <CardDescription>Event Finance &amp; Operations Portal</CardDescription>
        </CardHeader>

        <form onSubmit={handleSubmit} noValidate>
          <CardContent className="pb-6">
            <FieldGroup>
              {hasError && (
                <Alert variant="destructive" role="alert">
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}

              <Field data-invalid={hasError && !email.trim() ? true : undefined}>
                <FieldLabel htmlFor="login-email">Email address</FieldLabel>
                <InputGroup>
                  <InputGroupAddon>
                    <MailIcon />
                  </InputGroupAddon>
                  <InputGroupInput
                    id="login-email"
                    type="email"
                    autoComplete="email"
                    placeholder="abdullah@modies.com"
                    value={email}
                    disabled={submitting}
                    aria-invalid={hasError && !email.trim() ? true : undefined}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </InputGroup>
              </Field>

              <Field data-invalid={hasError && !password ? true : undefined}>
                <FieldLabel htmlFor="login-password">Password</FieldLabel>
                <InputGroup>
                  <InputGroupAddon>
                    <LockKeyholeIcon />
                  </InputGroupAddon>
                  <InputGroupInput
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    placeholder="Enter your password"
                    value={password}
                    disabled={submitting}
                    aria-invalid={hasError && !password ? true : undefined}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                  <InputGroupAddon align="inline-end">
                    <InputGroupButton
                      type="button"
                      size="icon-xs"
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      aria-pressed={showPassword}
                      onClick={() => setShowPassword((v) => !v)}
                    >
                      {showPassword ? <EyeOffIcon /> : <EyeIcon />}
                    </InputGroupButton>
                  </InputGroupAddon>
                </InputGroup>
              </Field>

              <div className="flex items-center justify-between gap-3">
                <Field orientation="horizontal" className="w-auto">
                  <Checkbox
                    id="login-remember"
                    checked={remember}
                    disabled={submitting}
                    onCheckedChange={(checked) => setRemember(checked === true)}
                  />
                  <FieldLabel htmlFor="login-remember" className="font-normal">
                    Remember me
                  </FieldLabel>
                </Field>
                <Button
                  type="button"
                  variant="link"
                  size="sm"
                  className="h-auto p-0 text-muted-foreground"
                  onClick={handleForgot}
                >
                  Forgot password?
                </Button>
              </div>

              <Button type="submit" size="lg" className="w-full" disabled={submitting}>
                {submitting && <Spinner data-icon="inline-start" />}
                {submitting ? 'Signing in' : 'Sign In'}
              </Button>
            </FieldGroup>
          </CardContent>
        </form>
      </Card>
    </main>
  )
}