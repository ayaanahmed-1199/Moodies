'use client'

import * as React from 'react'
import { CheckCheckIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Field, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { NumberInput } from '@/components/shared/number-input'
import { formatPKR, todayISO } from '@/lib/format'

interface AmountDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  description: string
  submitLabel: string
  remaining?: number
  remainingLabel?: string
  fillLabel?: string
  onSubmit: (amount: number, date: string, note: string) => void
}

export function AmountDialog({ open, onOpenChange, ...rest }: AmountDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <AmountForm onClose={() => onOpenChange(false)} {...rest} />
      </DialogContent>
    </Dialog>
  )
}

function AmountForm({
  title,
  description,
  submitLabel,
  remaining,
  remainingLabel = 'Remaining',
  fillLabel = 'Mark as fully paid',
  onSubmit,
  onClose,
}: Omit<AmountDialogProps, 'open' | 'onOpenChange'> & { onClose: () => void }) {
  const [amount, setAmount] = React.useState(0)
  const [date, setDate] = React.useState(todayISO)
  const [note, setNote] = React.useState('')

  const canSubmit = amount > 0

  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={(e) => {
        e.preventDefault()
        if (!canSubmit) return
        onSubmit(amount, date, note.trim())
        onClose()
      }}
    >
      <DialogHeader>
        <DialogTitle>{title}</DialogTitle>
        <DialogDescription>{description}</DialogDescription>
      </DialogHeader>

      <FieldGroup>
        <Field>
          <FieldLabel htmlFor="amount-input">Amount (PKR)</FieldLabel>
          <NumberInput
            id="amount-input"
            autoFocus
            value={amount}
            onValueChange={setAmount}
          />
          {remaining !== undefined && (
            <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
              <span>
                {remainingLabel}:{' '}
                <span className="font-medium text-foreground">
                  {formatPKR(remaining)}
                </span>
              </span>
              {remaining > 0 && (
                <Button
                  type="button"
                  variant="secondary"
                  size="xs"
                  onClick={() => setAmount(remaining)}
                >
                  <CheckCheckIcon data-icon="inline-start" />
                  {fillLabel}
                </Button>
              )}
            </div>
          )}
        </Field>
        <Field>
          <FieldLabel htmlFor="amount-date">Date</FieldLabel>
          <Input
            id="amount-date"
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
        </Field>
        <Field>
          <FieldLabel htmlFor="amount-note">Note (optional)</FieldLabel>
          <Input
            id="amount-note"
            value={note}
            placeholder="e.g. Bank transfer, cash"
            onChange={(e) => setNote(e.target.value)}
          />
        </Field>
      </FieldGroup>

      <DialogFooter>
        <Button type="button" variant="outline" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit" disabled={!canSubmit}>
          {submitLabel}
        </Button>
      </DialogFooter>
    </form>
  )
}
