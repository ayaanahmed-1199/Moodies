'use client'

import * as React from 'react'
import Link from 'next/link'
import {
  CalendarDaysIcon,
  CheckCircle2Icon,
  ChevronDownIcon,
  ClockIcon,
  MapPinIcon,
  PlusIcon,
} from 'lucide-react'
import { toast } from 'sonner'
import { useApp } from '@/components/providers/app-provider'
import { AmountDialog } from '@/components/shared/amount-dialog'
import { TypeBadge } from '@/components/shared/status-badges'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { formatDate, formatPKR } from '@/lib/format'
import { eventMetrics } from '@/lib/metrics'
import type { EventRecord } from '@/lib/types'

export function EventCard({ event }: { event: EventRecord }) {
  const { addEventPayment, setEventStatus } = useApp()
  const [paymentOpen, setPaymentOpen] = React.useState(false)
  const m = eventMetrics(event)
  const complete = event.status === 'complete'

  return (
    <Card className="h-full">
      <CardContent className="flex h-full flex-col gap-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 flex-col gap-2">
            <TypeBadge>{event.type}</TypeBadge>
            <h2 className="text-lg leading-snug font-semibold text-balance">
              <Link
                href={`/events/${event.id}`}
                className="rounded-sm outline-none hover:text-highlight focus-visible:ring-2 focus-visible:ring-ring"
              >
                {event.name}
              </Link>
            </h2>
          </div>
          <div className="flex shrink-0 flex-col items-end gap-1 text-right">
            <span className="text-xs text-muted-foreground">Date</span>
            <span className="flex items-center gap-1.5 text-sm font-medium whitespace-nowrap">
              <CalendarDaysIcon className="size-3.5 text-highlight" aria-hidden="true" />
              {formatDate(event.date)}
            </span>
          </div>
        </div>

        <p className="flex items-start gap-2 text-sm text-muted-foreground">
          <MapPinIcon className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          {event.venue || 'Venue not set'}
        </p>

        <dl className="grid grid-cols-2 gap-4 rounded-lg bg-muted/60 p-3">
          <div className="flex min-w-0 flex-col gap-0.5">
            <dt className="text-xs text-muted-foreground">Amount to receive</dt>
            <dd className="truncate text-base font-semibold tabular-nums">
              {formatPKR(event.expectedPayment)}
            </dd>
          </div>
          <div className="flex min-w-0 flex-col gap-0.5">
            <dt className="text-xs text-muted-foreground">Estimated profit</dt>
            <dd className="truncate text-base font-semibold text-highlight tabular-nums">
              {formatPKR(m.profit)}
            </dd>
          </div>
        </dl>

        <div className="flex flex-wrap gap-2">
          <Badge variant="secondary" className="tabular-nums">
            Used: {formatPKR(m.used)}
          </Badge>
          <Badge className="bg-primary/30 text-highlight tabular-nums">
            Collected: {formatPKR(m.collected)}
          </Badge>
          {m.pending > 0 && (
            <Badge className="bg-warning/15 text-warning tabular-nums">
              Pending: {formatPKR(m.pending)}
            </Badge>
          )}
        </div>

        <div className="mt-auto flex flex-wrap gap-2 border-t pt-4">
          <Button
            size="sm"
            disabled={m.pending === 0}
            onClick={() => setPaymentOpen(true)}
          >
            <PlusIcon data-icon="inline-start" />
            Add Payment
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger render={<Button variant="outline" size="sm" />}>
              {complete ? (
                <CheckCircle2Icon data-icon="inline-start" />
              ) : (
                <ClockIcon data-icon="inline-start" />
              )}
              {complete ? 'Complete' : 'Upcoming'}
              <ChevronDownIcon data-icon="inline-end" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start">
              <DropdownMenuGroup>
                <DropdownMenuItem
                  onClick={() => {
                    setEventStatus(event.id, 'upcoming')
                    toast.success('Marked as upcoming')
                  }}
                >
                  <ClockIcon />
                  Upcoming
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => {
                    setEventStatus(event.id, 'complete')
                    toast.success('Marked as complete')
                  }}
                >
                  <CheckCircle2Icon />
                  Complete
                </DropdownMenuItem>
              </DropdownMenuGroup>
            </DropdownMenuContent>
          </DropdownMenu>
          <Button
            variant="ghost"
            size="sm"
            className="ml-auto"
            nativeButton={false}
            render={<Link href={`/events/${event.id}`} />}
          >
            Details
          </Button>
        </div>
      </CardContent>

      <AmountDialog
        open={paymentOpen}
        onOpenChange={setPaymentOpen}
        title="Add payment"
        description={`Record a payment received for ${event.name}.`}
        submitLabel="Save payment"
        remaining={m.pending}
        remainingLabel="Pending"
        onSubmit={(amount, date, note) => {
          addEventPayment(event.id, amount, date, note || undefined)
          toast.success(`${formatPKR(amount)} payment recorded`)
        }}
      />
    </Card>
  )
}
