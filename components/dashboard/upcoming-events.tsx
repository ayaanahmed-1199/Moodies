'use client'

import Link from 'next/link'
import { ArrowRightIcon, CalendarHeartIcon } from 'lucide-react'
import { useApp } from '@/components/providers/app-provider'
import { TypeBadge } from '@/components/shared/status-badges'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty'
import { formatShortDate, todayISO } from '@/lib/format'
import { eventMetrics } from '@/lib/metrics'
import { formatPKR } from '@/lib/format'

export function UpcomingEvents() {
  const { events } = useApp()
  const today = todayISO()

  const upcoming = events
    .filter((e) => e.status === 'upcoming' && e.date >= today)
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(0, 5)

  return (
    <Card>
      <CardHeader>
        <CardTitle>Upcoming events</CardTitle>
        <CardDescription>Next on the calendar</CardDescription>
        <CardAction>
          <Button variant="ghost" size="sm" nativeButton={false} render={<Link href="/events" />}>
            View all
            <ArrowRightIcon data-icon="inline-end" />
          </Button>
        </CardAction>
      </CardHeader>
      <CardContent>
        {upcoming.length === 0 ? (
          <Empty>
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <CalendarHeartIcon />
              </EmptyMedia>
              <EmptyTitle>No upcoming events</EmptyTitle>
              <EmptyDescription>Create an event to see it here.</EmptyDescription>
            </EmptyHeader>
          </Empty>
        ) : (
          <ul className="flex flex-col divide-y">
            {upcoming.map((event) => {
              const { pending } = eventMetrics(event)
              return (
                <li key={event.id}>
                  <Link
                    href={`/events/${event.id}`}
                    className="flex w-full items-center gap-4 rounded-lg py-3 text-left transition-colors outline-none hover:bg-accent/50 focus-visible:ring-2 focus-visible:ring-ring sm:px-2"
                  >
                    <div className="flex size-12 shrink-0 flex-col items-center justify-center rounded-lg bg-primary/25 text-highlight">
                      <span className="text-sm leading-none font-semibold">
                        {formatShortDate(event.date).split(' ')[0]}
                      </span>
                      <span className="text-[10px] tracking-wide uppercase">
                        {formatShortDate(event.date).split(' ')[1]}
                      </span>
                    </div>
                    <div className="flex min-w-0 flex-1 flex-col gap-1">
                      <span className="truncate text-sm font-medium">
                        {event.name}
                      </span>
                      <span className="truncate text-xs text-muted-foreground">
                        {event.venue}
                      </span>
                    </div>
                    <div className="hidden flex-col items-end gap-1 sm:flex">
                      <TypeBadge>{event.type}</TypeBadge>
                      <span className="text-xs text-muted-foreground tabular-nums">
                        {pending > 0 ? `${formatPKR(pending)} due` : 'Fully paid'}
                      </span>
                    </div>
                  </Link>
                </li>
              )
            })}
          </ul>
        )}
      </CardContent>
    </Card>
  )
}
