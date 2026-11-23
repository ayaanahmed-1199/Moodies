import type { EventRecord, MerchOrder } from '@/lib/types'

const sum = (values: number[]) => values.reduce((a, b) => a + b, 0)

export function eventMetrics(event: EventRecord) {
  const itemsTotal = sum(event.items.map((i) => i.charged))
  const used = sum(event.items.map((i) => i.paidToVendor))
  const paymentsTotal = sum(event.payments.map((p) => p.amount))
  const collected = event.advancePaid + paymentsTotal
  const pending = Math.max(event.expectedPayment - collected, 0)
  const profit = event.expectedPayment - used
  return { itemsTotal, used, collected, pending, profit }
}

export function merchMetrics(order: MerchOrder) {
  const total = sum(order.items.map((i) => i.quantity * i.unitPrice))
  const quantity = sum(order.items.map((i) => i.quantity))
  const used =
    sum(order.items.map((i) => i.used)) + sum(order.usages.map((u) => u.amount))
  const received =
    sum(order.items.map((i) => i.advance)) +
    sum(order.receipts.map((r) => r.amount))
  const pending = Math.max(total - received, 0)
  const profit = total - used
  return { total, quantity, used, received, pending, profit }
}
