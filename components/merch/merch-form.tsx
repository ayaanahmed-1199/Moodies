'use client'

import * as React from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ArrowLeftIcon, PlusIcon, Trash2Icon } from 'lucide-react'
import { toast } from 'sonner'
import { useApp } from '@/components/providers/app-provider'
import { NumberInput } from '@/components/shared/number-input'
import { PageHeader } from '@/components/shared/page-header'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from '@/components/ui/empty'
import { Field, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import {
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { formatPKR, todayISO } from '@/lib/format'
import { DEFAULT_MERCH_ITEMS, type MerchItem, type MerchOrder } from '@/lib/types'

function blankItem(name = ''): MerchItem {
  return { id: crypto.randomUUID(), name, quantity: 0, unitPrice: 0, used: 0, advance: 0 }
}

export function MerchForm({ editingId }: { editingId?: string }) {
  const { merch } = useApp()
  const editing = editingId ? merch.find((m) => m.id === editingId) : undefined

  if (editingId && !editing) {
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

  return <MerchFormBody key={editing?.id ?? 'new'} editing={editing} />
}

function MerchFormBody({ editing }: { editing?: MerchOrder }) {
  const router = useRouter()
  const { saveMerch } = useApp()

  const [company, setCompany] = React.useState(editing?.company ?? '')
  const [address, setAddress] = React.useState(editing?.address ?? '')
  const [contact, setContact] = React.useState(editing?.contact ?? '')
  const [email, setEmail] = React.useState(editing?.email ?? '')
  const [deliveryDate, setDeliveryDate] = React.useState(editing?.deliveryDate ?? todayISO())
  const [items, setItems] = React.useState<MerchItem[]>(
    editing?.items ?? DEFAULT_MERCH_ITEMS.map((n) => blankItem(n)),
  )
  const [attempted, setAttempted] = React.useState(false)
  const [saving, setSaving] = React.useState(false)

  const total = items.reduce((t, i) => t + i.quantity * i.unitPrice, 0)
  const usedTotal = items.reduce((t, i) => t + i.used, 0)
  const advanceTotal = items.reduce((t, i) => t + i.advance, 0)
  const companyInvalid = attempted && !company.trim()
  const dateInvalid = attempted && !deliveryDate

  function updateItem(id: string, patch: Partial<MerchItem>) {
    setItems((prev) => prev.map((i) => (i.id === id ? { ...i, ...patch } : i)))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (saving) return
    setAttempted(true)
    if (!company.trim() || !deliveryDate) {
      toast.error('Please fill in the required fields')
      return
    }

    setSaving(true)
    try {
      const id = await saveMerch(
        {
          company: company.trim(),
          address: address.trim(),
          contact: contact.trim(),
          email: email.trim(),
          deliveryDate,
          items: items.filter((i) => i.name.trim()),
        },
        editing?.id,
      )
      toast.success(editing ? 'Order updated' : 'Order created')
      router.push(`/merch/${id}`)
    } catch {
      setSaving(false)
    }
  }

  const backHref = editing ? `/merch/${editing.id}` : '/merch'

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-6" noValidate>
      <div className="flex flex-col gap-4">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="w-fit"
          nativeButton={false}
          render={<Link href={backHref} />}
        >
          <ArrowLeftIcon data-icon="inline-start" />
          {editing ? 'Back to order' : 'All orders'}
        </Button>
        <PageHeader
          title={editing ? 'Edit merchandise order' : 'New merchandise order'}
          description="Capture the company, delivery date and what is being produced."
          actions={
            <>
              <Button
                type="button"
                variant="outline"
                nativeButton={false}
                render={<Link href={backHref} />}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={saving}>
                {saving ? 'Saving...' : editing ? 'Save changes' : 'Create order'}
              </Button>
            </>
          }
        />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Company details</CardTitle>
          <CardDescription>Who the order is for and when it is due.</CardDescription>
        </CardHeader>
        <CardContent>
          <FieldGroup>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <Field data-invalid={companyInvalid || undefined}>
                <FieldLabel htmlFor="mo-company">Company name</FieldLabel>
                <Input
                  id="mo-company"
                  value={company}
                  aria-invalid={companyInvalid}
                  onChange={(e) => setCompany(e.target.value)}
                />
                {companyInvalid && <FieldError>Company name is required.</FieldError>}
              </Field>
              <Field>
                <FieldLabel htmlFor="mo-contact">Contact number</FieldLabel>
                <Input
                  id="mo-contact"
                  type="tel"
                  value={contact}
                  placeholder="03XX XXXXXXX"
                  onChange={(e) => setContact(e.target.value)}
                />
              </Field>
              <Field>
                <FieldLabel htmlFor="mo-email">Email</FieldLabel>
                <Input
                  id="mo-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </Field>
              <Field className="sm:col-span-2">
                <FieldLabel htmlFor="mo-address">Address</FieldLabel>
                <Input
                  id="mo-address"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                />
              </Field>
              <Field data-invalid={dateInvalid || undefined}>
                <FieldLabel htmlFor="mo-date">Delivery date</FieldLabel>
                <Input
                  id="mo-date"
                  type="date"
                  value={deliveryDate}
                  aria-invalid={dateInvalid}
                  onChange={(e) => setDeliveryDate(e.target.value)}
                />
                {dateInvalid && <FieldError>Pick a delivery date.</FieldError>}
              </Field>
            </div>
          </FieldGroup>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Items</CardTitle>
          <CardDescription>
            One row per item. Total price is calculated from quantity and unit price.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4 px-0">
          <div className="w-full overflow-x-auto">
            <Table className="min-w-[960px]">
              <TableHeader>
                <TableRow>
                  <TableHead className="w-14 pl-4">Sr No</TableHead>
                  <TableHead className="min-w-52">Item Name</TableHead>
                  <TableHead className="w-28">Quantity</TableHead>
                  <TableHead className="w-36">Unit Price</TableHead>
                  <TableHead className="w-40 text-right">Total Price</TableHead>
                  <TableHead className="w-36">Amount Used</TableHead>
                  <TableHead className="w-36">Advance</TableHead>
                  <TableHead className="w-14 pr-4 text-right">
                    <span className="sr-only">Delete</span>
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {items.map((item, index) => (
                  <TableRow key={item.id}>
                    <TableCell className="pl-4 text-muted-foreground tabular-nums">
                      {index + 1}
                    </TableCell>
                    <TableCell>
                      <Input
                        aria-label={`Item ${index + 1} name`}
                        value={item.name}
                        placeholder="Item name"
                        onChange={(e) => updateItem(item.id, { name: e.target.value })}
                      />
                    </TableCell>
                    <TableCell>
                      <NumberInput
                        aria-label={`Item ${index + 1} quantity`}
                        value={item.quantity}
                        onValueChange={(v) => updateItem(item.id, { quantity: v })}
                      />
                    </TableCell>
                    <TableCell>
                      <NumberInput
                        aria-label={`Item ${index + 1} unit price`}
                        value={item.unitPrice}
                        onValueChange={(v) => updateItem(item.id, { unitPrice: v })}
                      />
                    </TableCell>
                    <TableCell className="text-right font-medium whitespace-nowrap tabular-nums">
                      {formatPKR(item.quantity * item.unitPrice)}
                    </TableCell>
                    <TableCell>
                      <NumberInput
                        aria-label={`Item ${index + 1} amount used`}
                        value={item.used}
                        onValueChange={(v) => updateItem(item.id, { used: v })}
                      />
                    </TableCell>
                    <TableCell>
                      <NumberInput
                        aria-label={`Item ${index + 1} advance`}
                        value={item.advance}
                        onValueChange={(v) => updateItem(item.id, { advance: v })}
                      />
                    </TableCell>
                    <TableCell className="pr-4 text-right">
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        aria-label={`Remove ${item.name || `item ${index + 1}`}`}
                        onClick={() => setItems((prev) => prev.filter((i) => i.id !== item.id))}
                      >
                        <Trash2Icon />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
              <TableFooter>
                <TableRow>
                  <TableCell className="pl-4 font-medium" colSpan={4}>
                    Totals
                  </TableCell>
                  <TableCell className="text-right font-medium whitespace-nowrap tabular-nums">
                    {formatPKR(total)}
                  </TableCell>
                  <TableCell className="font-medium whitespace-nowrap tabular-nums">
                    {formatPKR(usedTotal)}
                  </TableCell>
                  <TableCell className="font-medium whitespace-nowrap tabular-nums">
                    {formatPKR(advanceTotal)}
                  </TableCell>
                  <TableCell />
                </TableRow>
              </TableFooter>
            </Table>
          </div>
          <div className="px-4">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setItems((prev) => [...prev, blankItem()])}
            >
              <PlusIcon data-icon="inline-start" />
              Add item
            </Button>
          </div>
        </CardContent>
      </Card>

      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <Button
          type="button"
          variant="outline"
          nativeButton={false}
          render={<Link href={backHref} />}
        >
          Cancel
        </Button>
        <Button type="submit" disabled={saving}>
          {saving ? 'Saving...' : editing ? 'Save changes' : 'Create order'}
        </Button>
      </div>
    </form>
  )
}