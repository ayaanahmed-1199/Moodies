'use client'

import * as React from 'react'
import { MapPinIcon, MessageCircleIcon, PencilIcon, PhoneIcon, PlusIcon, SearchIcon, StoreIcon } from 'lucide-react'
import { useApp } from '@/components/providers/app-provider'
import { PageHeader } from '@/components/shared/page-header'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { formatPKR, telLink, whatsappLink } from '@/lib/format'
import { VENDOR_TYPES } from '@/lib/types'

const filterItems = [
  { value: 'all', label: 'All vendor types' },
  ...VENDOR_TYPES.map((t) => ({ value: t, label: t })),
]

export function VendorsView() {
  const { vendors, events, openVendorForm } = useApp()
  const [query, setQuery] = React.useState('')
  const [type, setType] = React.useState('all')

  const stats = React.useMemo(() => {
    const map = new Map<string, { jobs: number; paid: number }>()
    for (const event of events) {
      for (const item of event.items) {
        if (!item.vendorId) continue
        const current = map.get(item.vendorId) ?? { jobs: 0, paid: 0 }
        current.jobs += 1
        current.paid += item.paidToVendor
        map.set(item.vendorId, current)
      }
    }
    return map
  }, [events])

  const q = query.trim().toLowerCase()
  const rows = vendors
    .filter((v) => type === 'all' || v.type === type)
    .filter(
      (v) =>
        !q ||
        v.name.toLowerCase().includes(q) ||
        v.phone.toLowerCase().includes(q) ||
        v.address.toLowerCase().includes(q),
    )
    .sort((a, b) => a.name.localeCompare(b.name))

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Vendors"
        description="Everyone who supplies décor, catering, printing and logistics, with contact details and how much they have been paid."
        actions={
          <Button onClick={() => openVendorForm()}>
            <PlusIcon data-icon="inline-start" />
            New vendor
          </Button>
        }
      />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative w-full sm:w-80">
          <SearchIcon
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground"
          />
          <Input
            aria-label="Search vendors"
            placeholder="Search by name, phone or address"
            className="pl-8"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <Select items={filterItems} value={type} onValueChange={(v) => setType(v ?? 'all')}>
          <SelectTrigger aria-label="Filter by vendor type" className="w-full sm:w-52">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              {filterItems.map((t) => (
                <SelectItem key={t.value} value={t.value}>
                  {t.label}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
      </div>

      {rows.length === 0 ? (
        <Card>
          <Empty>
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <StoreIcon />
              </EmptyMedia>
              <EmptyTitle>No vendors found</EmptyTitle>
              <EmptyDescription>
                Adjust your search or add a new vendor.
              </EmptyDescription>
            </EmptyHeader>
          </Empty>
        </Card>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {rows.map((vendor) => {
            const s = stats.get(vendor.id)
            return (
              <li key={vendor.id}>
                <Card className="h-full">
                  <CardContent className="flex h-full flex-col gap-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex min-w-0 flex-col gap-1.5">
                        <h2 className="truncate text-base font-semibold">{vendor.name}</h2>
                        <Badge variant="outline" className="w-fit border-primary/60 text-highlight">
                          {vendor.type}
                        </Badge>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label={`Edit ${vendor.name}`}
                        onClick={() => openVendorForm(vendor.id)}
                      >
                        <PencilIcon />
                      </Button>
                    </div>

                    <div className="flex flex-col gap-2 text-sm text-muted-foreground">
                      <a
                        href={telLink(vendor.phone)}
                        className="flex items-center gap-2 hover:text-foreground"
                      >
                        <PhoneIcon className="size-4 shrink-0" aria-hidden="true" />
                        {vendor.phone}
                      </a>
                      <span className="flex items-start gap-2">
                        <MapPinIcon className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                        {vendor.address || 'No address on file'}
                      </span>
                    </div>

                    <div className="mt-auto flex items-center justify-between gap-3 border-t pt-4">
                      <div className="flex flex-col">
                        <span className="text-xs text-muted-foreground">
                          {s ? `${s.jobs} event ${s.jobs === 1 ? 'item' : 'items'}` : 'No jobs yet'}
                        </span>
                        <span className="text-sm font-medium tabular-nums">
                          {formatPKR(s?.paid ?? 0)} paid
                        </span>
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        nativeButton={false}
                        render={
                          <a
                            href={whatsappLink(vendor.phone)}
                            target="_blank"
                            rel="noopener noreferrer"
                          />
                        }
                      >
                        <MessageCircleIcon data-icon="inline-start" />
                        WhatsApp
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
