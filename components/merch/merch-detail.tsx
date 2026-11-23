'use client'

import * as React from 'react'
import Link from 'next/link'
import {
  ArrowLeftIcon,
  MailIcon,
  MapPinIcon,
  PencilIcon,
  PhoneIcon,
  PlusIcon,
  RotateCcwIcon,
  TruckIcon,
} from 'lucide-react'
import { toast } from 'sonner'
import { useApp } from '@/components/providers/app-provider'
import { AmountDialog } from '@/components/shared/amount-dialog'
import { MoneyStat } from '@/components/shared/money-stat'
import { MerchStatusBadge } from '@/components/shared/status-badges'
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
import { merchMetrics } from '@/lib/metrics'
import type { Payment } from '@/lib/types'

function Ledger({ entries, empty }: { entries: Payment[]; empty: string }) {
  if (entries.length === 0) {
    return <p className="text-sm text-muted-foreground">{empty}</p>
  }
  return (
    <ul className="flex flex-col divide-y">
      {[...entries]
        .sort((a, b) => b.date.localeCompare(a.date))
        .map((entry) => (
          <li key={entry.id} className="flex items-center justify-between gap-3 py-2.5">
            <div className="flex min-w-0 flex-col">
              <span className="text-sm font-medium tabular-nums">
                {formatPKR(entry.amount)}
              </span>
              <span className="truncate text-xs text-muted-foreground">
                {entry.note || 'Entry'}
              </span>
            </div>
            <span className="shrink-0 text-xs text-muted-foreground">
              {formatDate(entry.date)}
            </span>
          </li>
        ))}
    </ul>
  )
}

export function MerchDetail({ id }: { id: string }) {
  const { merch, addMerchReceipt, addMerchUsage, setMerchStatus } = useApp()
  const [receiptOpen, setReceiptOpen] = React.useState(false)
  const [usageOpen, setUsageOpen] = React.useState(false)

  const order = merch.find((m) => m.id === id)
  if (!order) {
    return (
      <Empty>
        <EmptyHeader>
          <EmptyTitle>Order not found</EmptyTitle>
          <EmptyDescription>This order does not exist or was removed.</EmptyDescription>
        </EmptyHeader>
        <Button nativeButton={false} render={<Link href="/merch" />}>
          Back to merchandising
        </Button>
      </Empty>
    )
  }

  const m = merchMetrics(order)
  const receivedPct = Math.min(100, Math.round((m.received / Math.max(m.total, 1)) * 100))
  const delivered = order.status === 'delivered'

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4">
        <Button
          variant="ghost"
          size="sm"
          className="w-fit"
          nativeButton={false}
          render={<Link href="/merch" />}
        >
          <ArrowLeftIcon data-icon="inline-start" />
          All orders
        </Button>
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="flex flex-col gap-2">
            <MerchStatusBadge status={order.status} />
            <h1 className="text-2xl font-semibold tracking-tight text-balance md:text-3xl">
              {order.company}
            </h1>
            <p className="text-sm text-muted-foreground">
              Delivery on {formatDate(order.deliveryDate)}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button
              variant="outline"
              nativeButton={false}
              render={<Link href={`/merch/${order.id}/edit`} />}
            >
              <PencilIcon data-icon="inline-start" />
              Update
            </Button>
            {delivered ? (
              <Button
                variant="outline"
                onClick={() => {
                  setMerchStatus(order.id, 'in-progress')
                  toast.success('Order moved back to production')
                }}
              >
                <RotateCcwIcon data-icon="inline-start" />
                Reopen
              </Button>
            ) : (
              <Button
                onClick={() => {
                  setMerchStatus(order.id, 'delivered')
                  toast.success('Order marked as delivered')
                }}
              >
                <TruckIcon data-icon="inline-start" />
                Mark delivered
              </Button>
            )}
          </div>
        </div>
      </div>

      <section aria-label="Financial summary">
        <Card>
          <CardContent className="grid grid-cols-2 gap-x-4 gap-y-5 md:grid-cols-5">
            <MoneyStat label="Order total" amount={m.total} />
            <MoneyStat label="Received" amount={m.received} emphasis="positive" />
            <MoneyStat
              label="Pending"
              amount={m.pending}
              emphasis={m.pending > 0 ? 'warning' : 'default'}
            />
            <MoneyStat label="Production cost" amount={m.used} />
            <MoneyStat label="Net profit" amount={m.profit} emphasis="positive" />
          </CardContent>
        </Card>
      </section>

      <div className="grid gap-6 xl:grid-cols-3">
        <div className="flex flex-col gap-6 xl:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Order items</CardTitle>
              <CardDescription>
                Quantities, unit prices and the cost used so far per line.
              </CardDescription>
            </CardHeader>
            <CardContent className="px-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="pl-4">Item</TableHead>
                    <TableHead className="text-right">Qty</TableHead>
                    <TableHead className="hidden text-right sm:table-cell">Unit price</TableHead>
                    <TableHead className="text-right">Total</TableHead>
                    <TableHead className="hidden text-right md:table-cell">Cost used</TableHead>
                    <TableHead className="hidden pr-4 text-right md:table-cell">Advance</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {order.items.map((item) => (
                    <TableRow key={item.id}>
                      <TableCell className="pl-4 font-medium">{item.name}</TableCell>
                      <TableCell className="text-right tabular-nums">
                        {item.quantity.toLocaleString('en-PK')}
                      </TableCell>
                      <TableCell className="hidden text-right tabular-nums sm:table-cell">
                        {formatPKR(item.unitPrice)}
                      </TableCell>
                      <TableCell className="text-right tabular-nums">
                        {formatPKR(item.quantity * item.unitPrice)}
                      </TableCell>
                      <TableCell className="hidden text-right text-muted-foreground tabular-nums md:table-cell">
                        {item.used > 0 ? formatPKR(item.used) : '—'}
                      </TableCell>
                      <TableCell className="hidden pr-4 text-right text-muted-foreground tabular-nums md:table-cell">
                        {item.advance > 0 ? formatPKR(item.advance) : '—'}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
                <TableFooter>
                  <TableRow>
                    <TableCell className="pl-4 font-medium">Totals</TableCell>
                    <TableCell className="text-right font-medium tabular-nums">
                      {m.quantity.toLocaleString('en-PK')}
                    </TableCell>
                    <TableCell className="hidden sm:table-cell" />
                    <TableCell className="text-right font-medium tabular-nums">
                      {formatPKR(m.total)}
                    </TableCell>
                    <TableCell className="hidden md:table-cell" />
                    <TableCell className="hidden md:table-cell" />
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
              <dl className="grid gap-5 sm:grid-cols-2">
                <div className="flex min-w-0 flex-col gap-0.5">
                  <dt className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <PhoneIcon className="size-3" aria-hidden="true" />
                    Contact
                  </dt>
                  <dd className="text-sm">
                    {order.contact ? (
                      <a href={telLink(order.contact)} className="text-highlight hover:underline">
                        {order.contact}
                      </a>
                    ) : (
                      '—'
                    )}
                  </dd>
                </div>
                <div className="flex min-w-0 flex-col gap-0.5">
                  <dt className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <MailIcon className="size-3" aria-hidden="true" />
                    Email
                  </dt>
                  <dd className="text-sm break-all">
                    {order.email ? (
                      <a href={`mailto:${order.email}`} className="text-highlight hover:underline">
                        {order.email}
                      </a>
                    ) : (
                      '—'
                    )}
                  </dd>
                </div>
                <div className="flex min-w-0 flex-col gap-0.5 sm:col-span-2">
                  <dt className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <MapPinIcon className="size-3" aria-hidden="true" />
                    Address
                  </dt>
                  <dd className="text-sm">{order.address || '—'}</dd>
                </div>
              </dl>
            </CardContent>
          </Card>
        </div>

        <div className="flex flex-col gap-6">
          <Card className="h-fit">
            <CardHeader>
              <CardTitle>Payments received</CardTitle>
              <CardDescription>{receivedPct}% of the order has been paid</CardDescription>
              <CardAction>
                <Button size="sm" disabled={m.pending === 0} onClick={() => setReceiptOpen(true)}>
                  <PlusIcon data-icon="inline-start" />
                  Record
                </Button>
              </CardAction>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <Progress value={receivedPct} aria-label="Received share of order" />
              {m.received - order.receipts.reduce((t, r) => t + r.amount, 0) > 0 && (
                <p className="text-xs text-muted-foreground">
                  Includes{' '}
                  {formatPKR(m.received - order.receipts.reduce((t, r) => t + r.amount, 0))} in
                  line-item advances.
                </p>
              )}
              <Ledger entries={order.receipts} empty="No payments recorded yet." />
            </CardContent>
          </Card>

          <Card className="h-fit">
            <CardHeader>
              <CardTitle>Production spend</CardTitle>
              <CardDescription>Extra costs logged against this order</CardDescription>
              <CardAction>
                <Button size="sm" variant="outline" onClick={() => setUsageOpen(true)}>
                  <PlusIcon data-icon="inline-start" />
                  Log cost
                </Button>
              </CardAction>
            </CardHeader>
            <CardContent>
              <Ledger entries={order.usages} empty="No extra costs logged." />
            </CardContent>
          </Card>
        </div>
      </div>

      <AmountDialog
        open={receiptOpen}
        onOpenChange={setReceiptOpen}
        title="Record payment received"
        description={`Add a payment received from ${order.company}.`}
        submitLabel="Save payment"
        remaining={m.pending}
        remainingLabel="Pending"
        onSubmit={(amount, date, note) => {
          addMerchReceipt(order.id, amount, date, note || undefined)
          toast.success(`${formatPKR(amount)} payment recorded`)
        }}
      />
      <AmountDialog
        open={usageOpen}
        onOpenChange={setUsageOpen}
        title="Log production cost"
        description="Record money spent on materials, printing or transport for this order."
        submitLabel="Save cost"
        onSubmit={(amount, date, note) => {
          addMerchUsage(order.id, amount, date, note || undefined)
          toast.success(`${formatPKR(amount)} cost logged`)
        }}
      />
    </div>
  )
}
