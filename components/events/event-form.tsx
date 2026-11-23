'use client'

import * as React from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ArrowLeftIcon, PlusIcon, SparklesIcon, Trash2Icon } from 'lucide-react'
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
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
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
import {
  DEFAULT_EVENT_ITEMS,
  EVENT_TYPES,
  type EventItem,
  type EventRecord,
  type EventType,
} from '@/lib/types'

const typeItems = EVENT_TYPES.map((t) => ({ value: t, label: t }))

function blankItem(name = ''): EventItem {
  return {
    id: crypto.randomUUID(),
    name,
    quantity: 1,
    vendorId: '',
    charged: 0,
    paidToVendor: 0,
  }
}

export function EventForm({ editingId }: { editingId?: string }) {
  const { events } = useApp()
  const editing = editingId ? events.find((e) => e.id === editingId) : undefined

  if (editingId && !editing) {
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

  return <EventFormBody key={editing?.id ?? 'new'} editing={editing} />
}

function EventFormBody({ editing }: { editing?: EventRecord }) {
  const router = useRouter()
  const { saveEvent, vendors } = useApp()

  const [name, setName] = React.useState(editing?.name ?? '')
  const [customerName, setCustomerName] = React.useState(editing?.customerName ?? '')
  const [cnic, setCnic] = React.useState(editing?.cnic ?? '')
  const [type, setType] = React.useState<EventType>(editing?.type ?? 'Nikah')
  const [expectedPayment, setExpectedPayment] = React.useState(editing?.expectedPayment ?? 0)
  const [venue, setVenue] = React.useState(editing?.venue ?? '')
  const [contact, setContact] = React.useState(editing?.contact ?? '')
  const [brideName, setBrideName] = React.useState(editing?.brideName ?? '')
  const [groomName, setGroomName] = React.useState(editing?.groomName ?? '')
  const [advancePaid, setAdvancePaid] = React.useState(editing?.advancePaid ?? 0)
  const [guests, setGuests] = React.useState(editing?.guests ?? 0)
  const [date, setDate] = React.useState(editing?.date ?? todayISO())
  const [items, setItems] = React.useState<EventItem[]>(
    editing?.items ?? DEFAULT_EVENT_ITEMS.map((n) => blankItem(n)),
  )
  const [attempted, setAttempted] = React.useState(false)
  const [saving, setSaving] = React.useState(false)

  const vendorItems = React.useMemo(
    () => [
      { value: '', label: 'Select vendor' },
      ...vendors.map((v) => ({ value: v.id, label: `${v.name} · ${v.type}` })),
    ],
    [vendors],
  )

  const chargedTotal = items.reduce((t, i) => t + i.charged, 0)
  const paidTotal = items.reduce((t, i) => t + i.paidToVendor, 0)

  const nameInvalid = attempted && !name.trim()
  const customerInvalid = attempted && !customerName.trim()
  const dateInvalid = attempted && !date

  function updateItem(id: string, patch: Partial<EventItem>) {
    setItems((prev) => prev.map((i) => (i.id === id ? { ...i, ...patch } : i)))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (saving) return
    setAttempted(true)
    if (!name.trim() || !customerName.trim() || !date) {
      toast.error('Please fill in the required fields')
      return
    }

    setSaving(true)
    try {
      const id = await saveEvent(
        {
          name: name.trim(),
          customerName: customerName.trim(),
          cnic: cnic.trim(),
          type,
          expectedPayment: expectedPayment || chargedTotal,
          venue: venue.trim(),
          contact: contact.trim(),
          brideName: brideName.trim(),
          groomName: groomName.trim(),
          advancePaid,
          guests,
          date,
          items: items.filter((i) => i.name.trim()),
        },
        editing?.id,
      )
      toast.success(editing ? 'Event updated' : 'Event created')
      router.push(`/events/${id}`)
    } catch {
      setSaving(false)
    }
  }

  const backHref = editing ? `/events/${editing.id}` : '/events'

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
          {editing ? 'Back to event' : 'All events'}
        </Button>
        <PageHeader
          title={editing ? 'Edit event' : 'New event'}
          description="Fill in the booking details, then price each item and assign its vendor."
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
                {saving ? 'Saving...' : editing ? 'Save changes' : 'Create event'}
              </Button>
            </>
          }
        />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Basic information</CardTitle>
          <CardDescription>Client, venue and payment basics.</CardDescription>
        </CardHeader>
        <CardContent>
          <FieldGroup>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <Field data-invalid={nameInvalid || undefined}>
                <FieldLabel htmlFor="ev-name">Event name</FieldLabel>
                <Input
                  id="ev-name"
                  value={name}
                  aria-invalid={nameInvalid}
                  placeholder="e.g. Sana & Faisal Nikah"
                  onChange={(e) => setName(e.target.value)}
                />
                {nameInvalid && <FieldError>Event name is required.</FieldError>}
              </Field>
              <Field>
                <FieldLabel htmlFor="ev-type">Event type</FieldLabel>
                <Select
                  items={typeItems}
                  value={type}
                  onValueChange={(v) => v && setType(v as EventType)}
                >
                  <SelectTrigger id="ev-type" className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      {typeItems.map((t) => (
                        <SelectItem key={t.value} value={t.value}>
                          {t.label}
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </Field>
              <Field data-invalid={dateInvalid || undefined}>
                <FieldLabel htmlFor="ev-date">Event date</FieldLabel>
                <Input
                  id="ev-date"
                  type="date"
                  value={date}
                  aria-invalid={dateInvalid}
                  onChange={(e) => setDate(e.target.value)}
                />
                {dateInvalid && <FieldError>Pick an event date.</FieldError>}
              </Field>
              <Field data-invalid={customerInvalid || undefined}>
                <FieldLabel htmlFor="ev-customer">Customer name</FieldLabel>
                <Input
                  id="ev-customer"
                  value={customerName}
                  aria-invalid={customerInvalid}
                  onChange={(e) => setCustomerName(e.target.value)}
                />
                {customerInvalid && <FieldError>Customer name is required.</FieldError>}
              </Field>
              <Field>
                <FieldLabel htmlFor="ev-cnic">CNIC</FieldLabel>
                <Input
                  id="ev-cnic"
                  value={cnic}
                  placeholder="35202-0000000-0"
                  onChange={(e) => setCnic(e.target.value)}
                />
              </Field>
              <Field>
                <FieldLabel htmlFor="ev-contact">Contact info</FieldLabel>
                <Input
                  id="ev-contact"
                  type="tel"
                  value={contact}
                  placeholder="03XX XXXXXXX"
                  onChange={(e) => setContact(e.target.value)}
                />
              </Field>
              <Field>
                <FieldLabel htmlFor="ev-bride">Bride name</FieldLabel>
                <Input
                  id="ev-bride"
                  value={brideName}
                  onChange={(e) => setBrideName(e.target.value)}
                />
              </Field>
              <Field>
                <FieldLabel htmlFor="ev-groom">Groom name</FieldLabel>
                <Input
                  id="ev-groom"
                  value={groomName}
                  onChange={(e) => setGroomName(e.target.value)}
                />
              </Field>
              <Field>
                <FieldLabel htmlFor="ev-guests">Number of guests</FieldLabel>
                <NumberInput id="ev-guests" value={guests} onValueChange={setGuests} />
              </Field>
              <Field className="sm:col-span-2 lg:col-span-3">
                <FieldLabel htmlFor="ev-venue">Venue</FieldLabel>
                <Input
                  id="ev-venue"
                  value={venue}
                  placeholder="Venue name and city"
                  onChange={(e) => setVenue(e.target.value)}
                />
              </Field>
              <Field>
                <FieldLabel htmlFor="ev-expected">Expected payment (PKR)</FieldLabel>
                <NumberInput
                  id="ev-expected"
                  value={expectedPayment}
                  onValueChange={setExpectedPayment}
                />
                <Button
                  type="button"
                  variant="secondary"
                  size="xs"
                  className="w-fit"
                  disabled={chargedTotal === 0}
                  onClick={() => setExpectedPayment(chargedTotal)}
                >
                  <SparklesIcon data-icon="inline-start" />
                  Use items total
                </Button>
              </Field>
              <Field>
                <FieldLabel htmlFor="ev-advance">Advance paid (PKR)</FieldLabel>
                <NumberInput
                  id="ev-advance"
                  value={advancePaid}
                  onValueChange={setAdvancePaid}
                />
              </Field>
            </div>
          </FieldGroup>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Items &amp; expenses</CardTitle>
          <CardDescription>
            One row per item. Scroll sideways on small screens to see every column.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4 px-0">
          <div className="w-full overflow-x-auto">
            <Table className="min-w-[960px]">
              <TableHeader>
                <TableRow>
                  <TableHead className="w-14 pl-4">Sr No</TableHead>
                  <TableHead className="min-w-52">Item Name</TableHead>
                  <TableHead className="w-24">Quantity</TableHead>
                  <TableHead className="min-w-56">Vendor</TableHead>
                  <TableHead className="w-40">Charged to Client</TableHead>
                  <TableHead className="w-40">Paid to Vendor</TableHead>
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
                      <Select
                        items={vendorItems}
                        value={item.vendorId}
                        onValueChange={(v) => updateItem(item.id, { vendorId: v ?? '' })}
                      >
                        <SelectTrigger
                          aria-label={`Item ${index + 1} vendor`}
                          className="w-full"
                        >
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectGroup>
                            {vendorItems.map((v) => (
                              <SelectItem key={v.value || 'none'} value={v.value}>
                                {v.label}
                              </SelectItem>
                            ))}
                          </SelectGroup>
                        </SelectContent>
                      </Select>
                    </TableCell>
                    <TableCell>
                      <NumberInput
                        aria-label={`Item ${index + 1} charged to client`}
                        value={item.charged}
                        onValueChange={(v) => updateItem(item.id, { charged: v })}
                      />
                    </TableCell>
                    <TableCell>
                      <NumberInput
                        aria-label={`Item ${index + 1} paid to vendor`}
                        value={item.paidToVendor}
                        onValueChange={(v) => updateItem(item.id, { paidToVendor: v })}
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
                  <TableCell className="font-medium tabular-nums">
                    {formatPKR(chargedTotal)}
                  </TableCell>
                  <TableCell className="font-medium tabular-nums">
                    {formatPKR(paidTotal)}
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
          {saving ? 'Saving...' : editing ? 'Save changes' : 'Create event'}
        </Button>
      </div>
    </form>
  )
}