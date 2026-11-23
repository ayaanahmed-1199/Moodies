'use client'

import * as React from 'react'
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from 'recharts'
import { useApp } from '@/components/providers/app-provider'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from '@/components/ui/chart'
import {
  formatAxisPKR,
  formatPKR,
  monthKey,
  monthLabel,
  shiftMonth,
  todayISO,
} from '@/lib/format'
import { eventMetrics, merchMetrics } from '@/lib/metrics'

const chartConfig = {
  received: { label: 'Total amount received', color: 'var(--chart-1)' },
  spend: { label: 'Monthly spend', color: 'var(--chart-2)' },
} satisfies ChartConfig

export function RevenueChart() {
  const { events, merch } = useApp()

  const data = React.useMemo(() => {
    const current = monthKey(todayISO())
    const keys = Array.from({ length: 8 }, (_, i) => shiftMonth(current, i - 4))
    const buckets = new Map(
      keys.map((key) => [key, { month: monthLabel(key), received: 0, spend: 0 }]),
    )

    for (const event of events) {
      const bucket = buckets.get(monthKey(event.date))
      if (!bucket) continue
      const metrics = eventMetrics(event)
      bucket.received += metrics.collected
      bucket.spend += metrics.used
    }
    for (const order of merch) {
      const bucket = buckets.get(monthKey(order.deliveryDate))
      if (!bucket) continue
      const metrics = merchMetrics(order)
      bucket.received += metrics.received
      bucket.spend += metrics.used
    }
    return keys.map((key) => buckets.get(key)!)
  }, [events, merch])

  return (
    <Card>
      <CardHeader>
        <CardTitle>Monthly spend vs. amount received</CardTitle>
        <CardDescription>
          Events by event date and merchandise orders by delivery date, four
          months back to three months ahead.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={chartConfig} className="h-72 w-full">
          <BarChart data={data} margin={{ left: 4, right: 4 }}>
            <CartesianGrid vertical={false} />
            <XAxis
              dataKey="month"
              tickLine={false}
              axisLine={false}
              tickMargin={8}
            />
            <YAxis
              tickLine={false}
              axisLine={false}
              tickFormatter={formatAxisPKR}
              width={44}
            />
            <ChartTooltip
              cursor={{ fill: 'var(--muted)', opacity: 0.4 }}
              content={
                <ChartTooltipContent
                  formatter={(value, name) => (
                    <div className="flex w-full items-center justify-between gap-6">
                      <span className="text-muted-foreground">
                        {chartConfig[name as keyof typeof chartConfig]?.label}
                      </span>
                      <span className="font-medium tabular-nums">
                        {formatPKR(Number(value))}
                      </span>
                    </div>
                  )}
                />
              }
            />
            <ChartLegend content={<ChartLegendContent />} />
            <Bar
              dataKey="received"
              fill="var(--color-received)"
              radius={[4, 4, 0, 0]}
            />
            <Bar
              dataKey="spend"
              fill="var(--color-spend)"
              radius={[4, 4, 0, 0]}
            />
          </BarChart>
        </ChartContainer>
      </CardContent>
    </Card>
  )
}
