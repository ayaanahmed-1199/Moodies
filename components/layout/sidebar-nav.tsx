'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  CalendarHeartIcon,
  LayoutDashboardIcon,
  LogOutIcon,
  PackageIcon,
  StoreIcon,
  type LucideIcon,
} from 'lucide-react'
import { useAuth } from '@/components/providers/auth-provider'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

export const NAV_ITEMS: Array<{ href: string; label: string; icon: LucideIcon }> = [
  { href: '/', label: 'Dashboard', icon: LayoutDashboardIcon },
  { href: '/events', label: 'Events', icon: CalendarHeartIcon },
  { href: '/merch', label: 'Merchandising', icon: PackageIcon },
  { href: '/vendors', label: 'Vendors', icon: StoreIcon },
]

export function isActivePath(pathname: string, href: string) {
  return href === '/' ? pathname === '/' : pathname === href || pathname.startsWith(`${href}/`)
}

export function SidebarNav({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname()
  const { session, signOut } = useAuth()

  return (
    <div className="flex h-full flex-col gap-6 p-4">
      <div className="flex items-center gap-3 px-2 pt-1">
        <div
          aria-hidden="true"
          className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary text-lg font-semibold text-primary-foreground"
        >
          M
        </div>
        <div className="flex min-w-0 flex-col leading-tight">
          <span className="truncate text-base font-semibold">Moodies</span>
          <span className="truncate text-xs text-muted-foreground">
            Events &amp; Experiences
          </span>
        </div>
      </div>

      <nav aria-label="Primary" className="flex flex-col gap-1">
        {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
          const active = isActivePath(pathname, href)
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? 'page' : undefined}
              onClick={onNavigate}
              className={cn(
                'flex h-10 items-center gap-3 rounded-lg px-3 text-sm font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring',
                active
                  ? 'bg-primary text-primary-foreground'
                  : 'text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground',
              )}
            >
              <Icon className="size-4" aria-hidden="true" />
              {label}
            </Link>
          )
        })}
      </nav>

      <div className="mt-auto flex flex-col gap-3">
        <div className="rounded-xl border border-sidebar-border bg-sidebar-accent/50 p-3">
          <p className="text-xs font-medium">Moodies Merchandisers</p>
          <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
            All amounts are shown in Pakistani Rupees (PKR).
          </p>
        </div>
        <div className="flex items-center gap-3 border-t border-sidebar-border px-2 pt-3">
          <div className="flex min-w-0 flex-1 flex-col leading-tight">
            <span className="truncate text-sm font-medium">{session?.name}</span>
            <span className="truncate text-xs text-muted-foreground">{session?.email}</span>
          </div>
          <Button
            variant="ghost"
            size="icon"
            aria-label="Log out"
            title="Log out"
            onClick={signOut}
          >
            <LogOutIcon />
          </Button>
        </div>
      </div>
    </div>
  )
}
