'use client'

import * as React from 'react'
import Link from 'next/link'
import {
  ArrowLeftIcon,
  CheckCircle2Icon,
  PencilIcon,
  PhoneIcon,
  PlusIcon,
  RotateCcwIcon,
} from 'lucide-react'
import { toast } from 'sonner'
import { useApp } from '@/components/providers/app-provider'
import { EventFinanceChart } from '@/components/events/event-finance-chart'
import { AmountDialog } from '@/components/shared/amount-dialog'
import { MoneyStat } from '@/components/shared/money-stat'
import { EventStatusBadge, TypeBadge } from '@/components/shared/status-badges'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from '@/components/ui/empty'
import { Progress } from '@/components/ui/progress'
import {
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { formatDate, formatPKR, telLink } from '@/lib/format'
import { eventMetrics } from '@/lib/metrics'

function Detail({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex min-w-0 flex-col gap-0.5">
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="text-sm break-words">{value || '—'}</dd>
    </div>
  )
}

export function EventDetail({ id }: { id: string }) {
  const { events, vendors, addEventPayment, setEventStatus } = useApp()
  const [paymentOpen, setPaymentOpen] = React.useState(false)

  const event = events.find((e) => e.id === id)
  if (!event) {
    return (
      <Empty>
        <EmptyHeader>
          <EmptyTitle>Event not found</EmptyTitle>
          <EmptyDescription>This event does not exist or was removed.</EmptyDescription>
        </EmptyHeader>
        <Button nativeButton={false} render={<Link href="/events" />}>
          Back to events
        </Button>
      </Empty>
    )
  }

  const m = eventMetrics(event)
  const vendorName = (vendorId: string) =>
    vendors.find((v) => v.id === vendorId)?.name ?? 'Unassigned'
  const paidPct = Math.min(
    100,
    Math.round((m.collected / Math.max(event.expectedPayment, 1)) * 100),
  )
  const isWedding = event.brideName || event.groomName
  const complete = event.status === 'complete'

  const ledger = [
    ...(event.advancePaid > 0
      ? [{ id: 'advance', date: '', amount: event.advancePaid, note: 'Advance at booking' }]
      : []),
    ...[...event.payments].sort((a, b) => a.date.localeCompare(b.date)),
  ]

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4">
        <Button
          variant="ghost"
          size="sm"
          className="w-fit"
          nativeButton={false}
          render={<Link href="/events" />}
        >
          <ArrowLeftIcon data-icon="inline-start" />
          All events
        </Button>
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="flex flex-col gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <TypeBadge>{event.type}</TypeBadge>
              <EventStatusBadge status={event.status} />
            </div>
            <h1 className="text-2xl font-semibold tracking-tight text-balance md:text-3xl">
              {event.name}
            </h1>
            <p className="text-sm text-muted-foreground">
              {formatDate(event.date)} · {event.venue}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button
              variant="outline"
              nativeButton={false}
              render={<Link href={`/events/${event.id}/edit`} />}
            >
              <PencilIcon data-icon="inline-start" />
              Update
            </Button>
            {complete ? (
              <Button
                variant="outline"
                onClick={() => {
                  setEventStatus(event.id, 'upcoming')
                  toast.success('Event reopened')
                }}
              >
                <RotateCcwIcon data-icon="inline-start" />
                Reopen
              </Button>
            ) : (
              <Button
                onClick={() => {
                  setEventStatus(event.id, 'complete')
                  toast.success('Event marked as complete')
                }}
              >
                <CheckCircle2Icon data-icon="inline-start" />
                Mark complete
              </Button>
            )}
          </div>
        </div>
      </div>

      <section aria-label="Financial summary">
        <Card>
          <CardContent className="grid grid-cols-2 gap-x-4 gap-y-5 md:grid-cols-5">
            <MoneyStat label="Contract value" amount={event.expectedPayment} />
            <MoneyStat label="Collected" amount={m.collected} emphasis="positive" />
            <MoneyStat
              label="Pending"
              amount={m.pending}
              emphasis={m.pending > 0 ? 'warning' : 'default'}
            />
            <MoneyStat label="Vendor cost" amount={m.used} />
            <MoneyStat label="Net profit" amount={m.profit} emphasis="positive" />
          </CardContent>
        </Card>
      </section>

      <div className="grid gap-6 md:grid-cols-2">
        <EventFinanceChart
          received={m.collected}
          pending={m.pending}
          used={m.used}
        />

        <Card>
          <CardHeader>
            <CardTitle>Payment log</CardTitle>
            <CardDescription>
              {paidPct}% of the contract has been collected
            </CardDescription>
            <CardAction>
              <Button
                size="sm"
                disabled={m.pending === 0}
                onClick={() => setPaymentOpen(true)}
              >
                <PlusIcon data-icon="inline-start" />
                Add Payment
              </Button>
            </CardAction>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <Progress value={paidPct} aria-label="Collected share of contract" />
            {ledger.length === 0 ? (
              <p className="text-sm text-muted-foreground">No payments recorded yet.</p>
            ) : (
              <ul className="flex max-h-56 flex-col divide-y overflow-y-auto">
                {ledger.map((entry) => (
                  <li
                    key={entry.id}
                    className="flex items-center justify-between gap-3 py-2.5"
                  >
                    <div className="flex min-w-0 flex-col">
                      <span className="text-sm font-medium tabular-nums">
                        {formatPKR(entry.amount)}
                      </span>
                      <span className="truncate text-xs text-muted-foreground">
                        {entry.note || 'Payment'}
                      </span>
                    </div>
                    <span className="shrink-0 text-xs text-muted-foreground">
                      {entry.date ? formatDate(entry.date) : 'At booking'}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Item breakdown</CardTitle>
          <CardDescription>
            What the client is charged versus what each vendor has been paid.
          </CardDescription>
        </CardHeader>
        <CardContent className="px-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-14 pl-4">Sr No</TableHead>
                <TableHead>Item</TableHead>
                <TableHead>Vendor</TableHead>
                <TableHead className="text-right">Qty</TableHead>
                <TableHead className="text-right">Charged to Client</TableHead>
                <TableHead className="pr-4 text-right">Paid to Vendor</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {event.items.map((item, index) => (
                <TableRow key={item.id}>
                  <TableCell className="pl-4 text-muted-foreground tabular-nums">
                    {index + 1}
                  </TableCell>
                  <TableCell className="font-medium">{item.name}</TableCell>
                  <TableCell className="text-muted-foreground">
                    {vendorName(item.vendorId)}
                  </TableCell>
                  <TableCell className="text-right tabular-nums">{item.quantity}</TableCell>
                  <TableCell className="text-right tabular-nums">
                    {formatPKR(item.charged)}
                  </TableCell>
                  <TableCell className="pr-4 text-right text-muted-foreground tabular-nums">
                    {item.paidToVendor > 0 ? formatPKR(item.paidToVendor) : '—'}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
            <TableFooter>
              <TableRow>
                <TableCell className="pl-4 font-medium" colSpan={4}>
                  Totals
                </TableCell>
                <TableCell className="text-right font-medium tabular-nums">
                  {formatPKR(m.itemsTotal)}
                </TableCell>
                <TableCell className="pr-4 text-right font-medium tabular-nums">
                  {formatPKR(m.used)}
                </TableCell>
              </TableRow>
            </TableFooter>
          </Table>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Client details</CardTitle>
        </CardHeader>
        <CardContent>
          <dl className="grid grid-cols-2 gap-x-4 gap-y-5 md:grid-cols-4">
            <Detail label="Customer" value={event.customerName} />
            <Detail label="CNIC" value={event.cnic} />
            <Detail
              label="Contact"
              value={
                event.contact ? (
                  <a
                    href={telLink(event.contact)}
                    className="inline-flex items-center gap-1.5 text-highlight hover:underline"
                  >
                    <PhoneIcon className="size-3.5" aria-hidden="true" />
                    {event.contact}
                  </a>
                ) : null
              }
            />
            <Detail label="Venue" value={event.venue} />
            <Detail label="Guests" value={event.guests ? `${event.guests} guests` : ''} />
            <Detail label="Event date" value={formatDate(event.date)} />
            {isWedding && (
              <>
                <Detail label="Bride" value={event.brideName} />
                <Detail label="Groom" value={event.groomName} />
              </>
            )}
          </dl>
        </CardContent>
      </Card>

      <AmountDialog
        open={paymentOpen}
        onOpenChange={setPaymentOpen}
        title="Record client payment"
        description={`Add a payment received for ${event.name}.`}
        submitLabel="Save payment"
        remaining={m.pending}
        remainingLabel="Pending"
        onSubmit={(amount, date, note) => {
          addEventPayment(event.id, amount, date, note || undefined)
          toast.success(`${formatPKR(amount)} payment recorded`)
        }}
      />
    </div>
  )
}
