import { CheckCircle2Icon, ClockIcon, TruckIcon, PackageIcon } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import type { EventStatus, MerchStatus } from '@/lib/types'

export function EventStatusBadge({ status }: { status: EventStatus }) {
  if (status === 'complete') {
    return (
      <Badge variant="secondary" className="text-muted-foreground">
        <CheckCircle2Icon data-icon="inline-start" />
        Complete
      </Badge>
    )
  }
  return (
    <Badge className="bg-primary/30 text-highlight">
      <ClockIcon data-icon="inline-start" />
      Upcoming
    </Badge>
  )
}

export function MerchStatusBadge({ status }: { status: MerchStatus }) {
  if (status === 'delivered') {
    return (
      <Badge variant="secondary" className="text-muted-foreground">
        <TruckIcon data-icon="inline-start" />
        Delivered
      </Badge>
    )
  }
  return (
    <Badge className="bg-warning/15 text-warning">
      <PackageIcon data-icon="inline-start" />
      In production
    </Badge>
  )
}

export function TypeBadge({ children }: { children: React.ReactNode }) {
  return (
    <Badge variant="outline" className="border-primary/60 text-highlight">
      {children}
    </Badge>
  )
}
