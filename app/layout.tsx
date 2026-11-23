import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import { Rubik } from 'next/font/google'
import { AuthGate } from '@/components/auth/auth-gate'
import { AppProvider } from '@/components/providers/app-provider'
import { AuthProvider } from '@/components/providers/auth-provider'
import { TooltipProvider } from '@/components/ui/tooltip'
import { Toaster } from '@/components/ui/sonner'
import './globals.css'

const rubik = Rubik({
  subsets: ['latin'],
  variable: '--font-rubik',
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'Moodies Events & Experiences | Merchandisers',
  description:
    'Manage events, merchandise orders, vendors and payments for Moodies Events & Experiences | Merchandisers.',
  generator: 'v0.app',
}

export const viewport: Viewport = {
  colorScheme: 'dark',
  themeColor: '#090c0d',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className={`dark bg-background ${rubik.variable}`} suppressHydrationWarning>
      <body className="font-sans antialiased" suppressHydrationWarning>
        <TooltipProvider>
          <AuthProvider>
            <AppProvider>
              <AuthGate>{children}</AuthGate>
            </AppProvider>
          </AuthProvider>
        </TooltipProvider>
        <Toaster position="bottom-right" />
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}