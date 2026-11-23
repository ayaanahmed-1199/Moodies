import { cn } from '@/lib/utils'
import { formatPKR } from '@/lib/format'

interface MoneyStatProps {
  label: string
  amount: number
  emphasis?: 'default' | 'positive' | 'warning'
  className?: string
}

export function MoneyStat({
  label,
  amount,
  emphasis = 'default',
  className,
}: MoneyStatProps) {
  return (
    <div className={cn('flex min-w-0 flex-col gap-0.5', className)}>
      <span className="text-xs text-muted-foreground">{label}</span>
      <span
        className={cn(
          'truncate text-sm font-medium tabular-nums',
          emphasis === 'positive' && 'text-highlight',
          emphasis === 'warning' && 'text-warning',
        )}
      >
        {formatPKR(amount)}
      </span>
    </div>
  )
}
