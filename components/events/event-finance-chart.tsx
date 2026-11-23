'use client'

import { Bar, BarChart, CartesianGrid, Cell, XAxis, YAxis } from 'recharts'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from '@/components/ui/chart'
import { formatAxisPKR, formatPKR } from '@/lib/format'

const chartConfig = {
  amount: { label: 'Amount' },
  received: { label: 'Received', color: 'var(--chart-1)' },
  pending: { label: 'Pending', color: 'var(--chart-2)' },
  used: { label: 'Used', color: 'var(--chart-4)' },
} satisfies ChartConfig

interface EventFinanceChartProps {
  received: number
  pending: number
  used: number
}

export function EventFinanceChart({ received, pending, used }: EventFinanceChartProps) {
  const data = [
    { key: 'received', label: 'Received', amount: received, fill: 'var(--color-received)' },
    { key: 'pending', label: 'Pending', amount: pending, fill: 'var(--color-pending)' },
    { key: 'used', label: 'Used', amount: used, fill: 'var(--color-used)' },
  ]

  return (
    <Card>
      <CardHeader>
        <CardTitle>Money overview</CardTitle>
        <CardDescription>Received, pending and used for this event</CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={chartConfig} className="h-56 w-full">
          <BarChart data={data} margin={{ left: 4, right: 4 }}>
            <CartesianGrid vertical={false} />
            <XAxis dataKey="label" tickLine={false} axisLine={false} tickMargin={8} />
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
                  hideLabel
                  formatter={(value, _name, item) => (
                    <div className="flex w-full items-center justify-between gap-6">
                      <span className="text-muted-foreground">{item.payload.label}</span>
                      <span className="font-medium tabular-nums">
                        {formatPKR(Number(value))}
                      </span>
                    </div>
                  )}
                />
              }
            />
            <Bar dataKey="amount" radius={[4, 4, 0, 0]}>
              {data.map((d) => (
                <Cell key={d.key} fill={d.fill} />
              ))}
            </Bar>
          </BarChart>
        </ChartContainer>
      </CardContent>
    </Card>
  )
}
