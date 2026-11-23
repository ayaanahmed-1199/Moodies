'use client'

import * as React from 'react'
import { toast } from 'sonner'
import { useApp } from '@/components/providers/app-provider'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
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
import { VENDOR_TYPES, type Vendor, type VendorType } from '@/lib/types'

const typeItems = VENDOR_TYPES.map((t) => ({ value: t, label: t }))

export function VendorFormDialog() {
  const { vendorForm, closeVendorForm, vendors } = useApp()
  const editing = vendorForm.id ? vendors.find((v) => v.id === vendorForm.id) : undefined

  return (
    <Dialog open={vendorForm.open} onOpenChange={(open) => !open && closeVendorForm()}>
      <DialogContent>
        {vendorForm.open && (
          <VendorForm key={vendorForm.id ?? 'new'} editing={editing} onClose={closeVendorForm} />
        )}
      </DialogContent>
    </Dialog>
  )
}

function VendorForm({ editing, onClose }: { editing?: Vendor; onClose: () => void }) {
  const { saveVendor } = useApp()
  const [name, setName] = React.useState(editing?.name ?? '')
  const [phone, setPhone] = React.useState(editing?.phone ?? '')
  const [type, setType] = React.useState<VendorType>(editing?.type ?? 'Décor')
  const [address, setAddress] = React.useState(editing?.address ?? '')
  const [attempted, setAttempted] = React.useState(false)
  const [saving, setSaving] = React.useState(false)

  const nameInvalid = attempted && !name.trim()
  const phoneInvalid = attempted && !phone.trim()

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (saving) return
    setAttempted(true)
    if (!name.trim() || !phone.trim()) return

    setSaving(true)
    try {
      await saveVendor(
        { name: name.trim(), phone: phone.trim(), type, address: address.trim() },
        editing?.id,
      )
      toast.success(editing ? 'Vendor updated' : 'Vendor added')
      onClose()
    } catch {
      setSaving(false)
    }
  }

  return (
    <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
      <DialogHeader>
        <DialogTitle>{editing ? 'Edit vendor' : 'New vendor'}</DialogTitle>
        <DialogDescription>
          Vendors can be assigned to event items so you can track what each one is owed.
        </DialogDescription>
      </DialogHeader>

      <FieldGroup>
        <Field data-invalid={nameInvalid || undefined}>
          <FieldLabel htmlFor="vd-name">Vendor name</FieldLabel>
          <Input
            id="vd-name"
            value={name}
            aria-invalid={nameInvalid}
            onChange={(e) => setName(e.target.value)}
          />
          {nameInvalid && <FieldError>Vendor name is required.</FieldError>}
        </Field>
        <Field data-invalid={phoneInvalid || undefined}>
          <FieldLabel htmlFor="vd-phone">Phone number</FieldLabel>
          <Input
            id="vd-phone"
            type="tel"
            value={phone}
            aria-invalid={phoneInvalid}
            placeholder="03XX XXXXXXX"
            onChange={(e) => setPhone(e.target.value)}
          />
          {phoneInvalid && <FieldError>Phone number is required.</FieldError>}
        </Field>
        <Field>
          <FieldLabel htmlFor="vd-type">Vendor type</FieldLabel>
          <Select
            items={typeItems}
            value={type}
            onValueChange={(v) => v && setType(v as VendorType)}
          >
            <SelectTrigger id="vd-type" className="w-full">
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
        <Field>
          <FieldLabel htmlFor="vd-address">Address</FieldLabel>
          <Input id="vd-address" value={address} onChange={(e) => setAddress(e.target.value)} />
        </Field>
      </FieldGroup>

      <DialogFooter>
        <Button type="button" variant="outline" onClick={onClose} disabled={saving}>
          Cancel
        </Button>
        <Button type="submit" disabled={saving}>
          {saving ? 'Saving...' : editing ? 'Save changes' : 'Add vendor'}
        </Button>
      </DialogFooter>
    </form>
  )
}