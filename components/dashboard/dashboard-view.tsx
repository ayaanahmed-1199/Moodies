'use client'

import { useApp } from '@/components/providers/app-provider'
import { RevenueChart } from '@/components/dashboard/revenue-chart'
import { UpcomingEvents } from '@/components/dashboard/upcoming-events'
import { PageHeader } from '@/components/shared/page-header'
import { Card, CardContent } from '@/components/ui/card'
import { formatCompactPKR, formatPKR } from '@/lib/format'
import { eventMetrics, merchMetrics } from '@/lib/metrics'
import { cn } from '@/lib/utils'

export function DashboardView() {
  const { events, merch, vendors } = useApp()

  const eventProfit = events.reduce((t, e) => t + eventMetrics(e).profit, 0)
  const merchProfit = merch.reduce((t, m) => t + merchMetrics(m).profit, 0)
  const upcomingCount = events.filter((e) => e.status === 'upcoming').length

  const activeVendorIds = new Set(
    events
      .filter((e) => e.status === 'upcoming')
      .flatMap((e) => e.items.map((i) => i.vendorId))
      .filter(Boolean),
  )
  const activeVendors = vendors.filter((v) => activeVendorIds.has(v.id)).length

  const stats = [
    {
      label: 'Total profit (Events)',
      value: formatCompactPKR(eventProfit),
      title: formatPKR(eventProfit),
      hint: `Across ${events.length} events`,
      tone: 'positive' as const,
    },
    {
      label: 'Total profit (Merch)',
      value: formatCompactPKR(merchProfit),
      title: formatPKR(merchProfit),
      hint: `Across ${merch.length} merchandise orders`,
      tone: 'positive' as const,
    },
    {
      label: 'Upcoming events',
      value: String(upcomingCount),
      hint: 'Booked and not yet complete',
    },
    {
      label: 'Total active vendors',
      value: String(activeVendors),
      hint: `${vendors.length} vendors on file`,
    },
  ]

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Dashboard"
        description="Profit, spending and what is coming up across events and merchandising."
      />

      <section
        aria-label="Key figures"
        className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        {stats.map((stat) => (
          <Card key={stat.label}>
            <CardContent className="flex flex-col gap-2">
              <span className="text-sm text-muted-foreground">{stat.label}</span>
              <span
                title={stat.title}
                className={cn(
                  'text-2xl font-semibold tracking-tight tabular-nums',
                  stat.tone === 'positive' && 'text-highlight',
                )}
              >
                {stat.value}
              </span>
              <span className="text-xs text-muted-foreground">{stat.hint}</span>
            </CardContent>
          </Card>
        ))}
      </section>

      <RevenueChart />

      <UpcomingEvents />
    </div>
  )
}
