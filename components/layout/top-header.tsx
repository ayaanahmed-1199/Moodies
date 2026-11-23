'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  CalendarHeartIcon,
  LogOutIcon,
  MenuIcon,
  PackageIcon,
  PlusIcon,
  StoreIcon,
} from 'lucide-react'
import { useApp } from '@/components/providers/app-provider'
import { useAuth } from '@/components/providers/auth-provider'
import { NAV_ITEMS, isActivePath } from '@/components/layout/sidebar-nav'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'

export function TopHeader({ onOpenMenu }: { onOpenMenu: () => void }) {
  const pathname = usePathname()
  const { events, merch, openVendorForm } = useApp()
  const { session, signOut } = useAuth()
  const initials = (session?.name ?? 'MA')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w.charAt(0).toUpperCase())
    .join('')

  const section = NAV_ITEMS.find((n) => isActivePath(pathname, n.href)) ?? NAV_ITEMS[0]
  const segments = pathname.split('/').filter(Boolean)

  let detailLabel: string | null = null
  if (segments.length >= 2) {
    const [root, id, tail] = segments
    if (root === 'events') {
      detailLabel = id === 'new' ? 'New event' : (events.find((e) => e.id === id)?.name ?? null)
    } else if (root === 'merch') {
      detailLabel = id === 'new' ? 'New order' : (merch.find((m) => m.id === id)?.company ?? null)
    }
    if (detailLabel && tail === 'edit') detailLabel = `Edit ${detailLabel}`
  }

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b bg-background/80 px-4 backdrop-blur md:px-8">
      <Button
        variant="ghost"
        size="icon"
        className="md:hidden"
        onClick={onOpenMenu}
        aria-label="Open navigation menu"
      >
        <MenuIcon />
      </Button>

      <Breadcrumb className="min-w-0 flex-1">
        <BreadcrumbList className="flex-nowrap">
          <BreadcrumbItem className="hidden sm:inline-flex">
            <span className="text-muted-foreground">Moodies</span>
          </BreadcrumbItem>
          <BreadcrumbSeparator className="hidden sm:block" />
          <BreadcrumbItem>
            {detailLabel ? (
              <Link
                href={section.href}
                className="text-muted-foreground transition-colors hover:text-foreground"
              >
                {section.label}
              </Link>
            ) : (
              <BreadcrumbPage>{section.label}</BreadcrumbPage>
            )}
          </BreadcrumbItem>
          {detailLabel && (
            <>
              <BreadcrumbSeparator />
              <BreadcrumbItem className="min-w-0">
                <BreadcrumbPage className="truncate">{detailLabel}</BreadcrumbPage>
              </BreadcrumbItem>
            </>
          )}
        </BreadcrumbList>
      </Breadcrumb>

      <DropdownMenu>
        <DropdownMenuTrigger render={<Button />}>
          <PlusIcon data-icon="inline-start" />
          <span className="hidden sm:inline">Create New</span>
          <span className="sm:hidden">New</span>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-52">
          <DropdownMenuGroup>
            <DropdownMenuItem render={<Link href="/events/new" />}>
              <CalendarHeartIcon />
              New Event
            </DropdownMenuItem>
            <DropdownMenuItem render={<Link href="/merch/new" />}>
              <PackageIcon />
              New Merch Order
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => openVendorForm()}>
              <StoreIcon />
              New Vendor
            </DropdownMenuItem>
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>

      <div className="border-l pl-3">
        <DropdownMenu>
          <DropdownMenuTrigger
            render={<Button variant="ghost" className="h-auto gap-3 px-2 py-1" />}
            aria-label="Open profile menu"
          >
            <Avatar>
              <AvatarFallback className="bg-primary text-primary-foreground">
                {initials}
              </AvatarFallback>
            </Avatar>
            <span className="hidden flex-col items-start leading-tight lg:flex">
              <span className="text-sm font-medium">{session?.name}</span>
              <span className="text-xs font-normal text-muted-foreground">Operations</span>
            </span>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuGroup>
              <DropdownMenuLabel className="flex flex-col">
                <span className="text-sm font-medium text-foreground">{session?.name}</span>
                <span className="text-xs font-normal text-muted-foreground">
                  {session?.email}
                </span>
              </DropdownMenuLabel>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              <DropdownMenuItem onClick={signOut}>
                <LogOutIcon />
                Log out
              </DropdownMenuItem>
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  )
}
