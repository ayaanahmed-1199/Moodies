'use client'

import * as React from 'react'
import Link from 'next/link'
import { CalendarHeartIcon, PlusIcon, SearchIcon } from 'lucide-react'
import { EventCard } from '@/components/events/event-card'
import { useApp } from '@/components/providers/app-provider'
import { PageHeader } from '@/components/shared/page-header'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty'
import { Input } from '@/components/ui/input'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'

type Filter = 'all' | 'upcoming' | 'complete'

export function EventsView() {
  const { events } = useApp()
  const [filter, setFilter] = React.useState<Filter>('upcoming')
  const [query, setQuery] = React.useState('')

  const counts = {
    all: events.length,
    upcoming: events.filter((e) => e.status === 'upcoming').length,
    complete: events.filter((e) => e.status === 'complete').length,
  }

  const q = query.trim().toLowerCase()
  const rows = events
    .filter((e) => filter === 'all' || e.status === filter)
    .filter(
      (e) =>
        !q ||
        e.name.toLowerCase().includes(q) ||
        e.customerName.toLowerCase().includes(q) ||
        e.venue.toLowerCase().includes(q),
    )
    .sort((a, b) =>
      filter === 'complete' ? b.date.localeCompare(a.date) : a.date.localeCompare(b.date),
    )

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Events"
        description="Weddings, birthdays and corporate functions: track bookings, vendor costs and client payments."
        actions={
          <Button nativeButton={false} render={<Link href="/events/new" />}>
            <PlusIcon data-icon="inline-start" />
            New event
          </Button>
        }
      />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Tabs value={filter} onValueChange={(v) => setFilter(v as Filter)}>
          <TabsList>
            <TabsTrigger value="upcoming">Upcoming ({counts.upcoming})</TabsTrigger>
            <TabsTrigger value="complete">Complete ({counts.complete})</TabsTrigger>
            <TabsTrigger value="all">All ({counts.all})</TabsTrigger>
          </TabsList>
        </Tabs>
        <div className="relative w-full sm:w-72">
          <SearchIcon
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground"
          />
          <Input
            aria-label="Search events"
            placeholder="Search by event, customer or venue"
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
                <CalendarHeartIcon />
              </EmptyMedia>
              <EmptyTitle>No events found</EmptyTitle>
              <EmptyDescription>
                Try a different filter or create a new event.
              </EmptyDescription>
            </EmptyHeader>
          </Empty>
        </Card>
      ) : (
        <ul className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {rows.map((event) => (
            <li key={event.id}>
              <EventCard event={event} />
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
