'use client'

import * as React from 'react'
import Link from 'next/link'
import {
  CalendarDaysIcon,
  CheckCircle2Icon,
  ChevronDownIcon,
  PlusIcon,
  TruckIcon,
} from 'lucide-react'
import { toast } from 'sonner'
import { useApp } from '@/components/providers/app-provider'
import { AmountDialog } from '@/components/shared/amount-dialog'
import { MerchStatusBadge } from '@/components/shared/status-badges'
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
import { merchMetrics } from '@/lib/metrics'
import type { MerchOrder } from '@/lib/types'

export function MerchCard({ order }: { order: MerchOrder }) {
  const { addMerchReceipt, setMerchStatus } = useApp()
  const [paymentOpen, setPaymentOpen] = React.useState(false)
  const m = merchMetrics(order)
  const delivered = order.status === 'delivered'

  return (
    <Card className="h-full">
      <CardContent className="flex h-full flex-col gap-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 flex-col gap-2">
            <MerchStatusBadge status={order.status} />
            <h2 className="text-lg leading-snug font-semibold text-balance">
              <Link
                href={`/merch/${order.id}`}
                className="rounded-sm outline-none hover:text-highlight focus-visible:ring-2 focus-visible:ring-ring"
              >
                {order.company}
              </Link>
            </h2>
          </div>
          <div className="flex shrink-0 flex-col items-end gap-1 text-right">
            <span className="text-xs text-muted-foreground">Delivery</span>
            <span className="flex items-center gap-1.5 text-sm font-medium whitespace-nowrap">
              <CalendarDaysIcon className="size-3.5 text-highlight" aria-hidden="true" />
              {formatDate(order.deliveryDate)}
            </span>
          </div>
        </div>

        <dl className="grid grid-cols-3 gap-4 rounded-lg bg-muted/60 p-3">
          <div className="flex min-w-0 flex-col gap-0.5">
            <dt className="text-xs text-muted-foreground">Total amount</dt>
            <dd className="truncate text-base font-semibold tabular-nums">
              {formatPKR(m.total)}
            </dd>
          </div>
          <div className="flex min-w-0 flex-col gap-0.5">
            <dt className="text-xs text-muted-foreground">Amount used</dt>
            <dd className="truncate text-base font-semibold tabular-nums">
              {formatPKR(m.used)}
            </dd>
          </div>
          <div className="flex min-w-0 flex-col gap-0.5">
            <dt className="text-xs text-muted-foreground">Quantity</dt>
            <dd className="truncate text-base font-semibold tabular-nums">
              {m.quantity.toLocaleString('en-PK')}
            </dd>
          </div>
        </dl>

        <div className="flex flex-wrap gap-2">
          <Badge className="bg-primary/30 text-highlight tabular-nums">
            Received: {formatPKR(m.received)}
          </Badge>
          {m.pending > 0 && (
            <Badge className="bg-warning/15 text-warning tabular-nums">
              Pending: {formatPKR(m.pending)}
            </Badge>
          )}
        </div>

        <div className="mt-auto flex flex-wrap gap-2 border-t pt-4">
          <Button size="sm" disabled={m.pending === 0} onClick={() => setPaymentOpen(true)}>
            <PlusIcon data-icon="inline-start" />
            Add Payment
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger render={<Button variant="outline" size="sm" />}>
              {delivered ? (
                <CheckCircle2Icon data-icon="inline-start" />
              ) : (
                <TruckIcon data-icon="inline-start" />
              )}
              {delivered ? 'Delivered' : 'In production'}
              <ChevronDownIcon data-icon="inline-end" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start">
              <DropdownMenuGroup>
                <DropdownMenuItem
                  onClick={() => {
                    setMerchStatus(order.id, 'in-progress')
                    toast.success('Order moved to production')
                  }}
                >
                  <TruckIcon />
                  In production
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => {
                    setMerchStatus(order.id, 'delivered')
                    toast.success('Order marked as delivered')
                  }}
                >
                  <CheckCircle2Icon />
                  Delivered
                </DropdownMenuItem>
              </DropdownMenuGroup>
            </DropdownMenuContent>
          </DropdownMenu>
          <Button
            variant="ghost"
            size="sm"
            className="ml-auto"
            nativeButton={false}
            render={<Link href={`/merch/${order.id}`} />}
          >
            Details
          </Button>
        </div>
      </CardContent>

      <AmountDialog
        open={paymentOpen}
        onOpenChange={setPaymentOpen}
        title="Add payment"
        description={`Record a payment received from ${order.company}.`}
        submitLabel="Save payment"
        remaining={m.pending}
        remainingLabel="Pending"
        onSubmit={(amount, date, note) => {
          addMerchReceipt(order.id, amount, date, note || undefined)
          toast.success(`${formatPKR(amount)} payment recorded`)
        }}
      />
    </Card>
  )
}
