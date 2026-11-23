'use client'

import * as React from 'react'
import Link from 'next/link'
import { PackageIcon, PlusIcon, SearchIcon } from 'lucide-react'
import { MerchCard } from '@/components/merch/merch-card'
import { useApp } from '@/components/providers/app-provider'
import { PageHeader } from '@/components/shared/page-header'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty'
import { Input } from '@/components/ui/input'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'

type Filter = 'all' | 'in-progress' | 'delivered'

export function MerchView() {
  const { merch } = useApp()
  const [filter, setFilter] = React.useState<Filter>('in-progress')
  const [query, setQuery] = React.useState('')

  const counts = {
    all: merch.length,
    'in-progress': merch.filter((m) => m.status === 'in-progress').length,
    delivered: merch.filter((m) => m.status === 'delivered').length,
  }

  const q = query.trim().toLowerCase()
  const rows = merch
    .filter((m) => filter === 'all' || m.status === filter)
    .filter((m) => !q || m.company.toLowerCase().includes(q))
    .sort((a, b) =>
      filter === 'delivered'
        ? b.deliveryDate.localeCompare(a.deliveryDate)
        : a.deliveryDate.localeCompare(b.deliveryDate),
    )

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Merchandising"
        description="Branded pens, diaries, mugs, apparel and more for corporate clients: orders, production costs and payments."
        actions={
          <Button nativeButton={false} render={<Link href="/merch/new" />}>
            <PlusIcon data-icon="inline-start" />
            New order
          </Button>
        }
      />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Tabs value={filter} onValueChange={(v) => setFilter(v as Filter)}>
          <TabsList>
            <TabsTrigger value="in-progress">
              In production ({counts['in-progress']})
            </TabsTrigger>
            <TabsTrigger value="delivered">Delivered ({counts.delivered})</TabsTrigger>
            <TabsTrigger value="all">All ({counts.all})</TabsTrigger>
          </TabsList>
        </Tabs>
        <div className="relative w-full sm:w-72">
          <SearchIcon
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground"
          />
          <Input
            aria-label="Search orders"
            placeholder="Search by company"
            className="pl-8"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
      </div>

      {rows.length === 0 ? (
        <Card>
          <Empty>
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <PackageIcon />
              </EmptyMedia>
              <EmptyTitle>No orders found</EmptyTitle>
              <EmptyDescription>
                Try a different filter or create a new merchandise order.
              </EmptyDescription>
            </EmptyHeader>
          </Empty>
        </Card>
      ) : (
        <ul className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {rows.map((order) => (
            <li key={order.id}>
              <MerchCard order={order} />
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
