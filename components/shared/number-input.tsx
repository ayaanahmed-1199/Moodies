'use client'

import { Input } from '@/components/ui/input'

interface NumberInputProps
  extends Omit<React.ComponentProps<'input'>, 'value' | 'onChange' | 'type'> {
  value: number
  onValueChange: (value: number) => void
}

export function NumberInput({ value, onValueChange, ...props }: NumberInputProps) {
  return (
    <Input
      type="number"
      inputMode="numeric"
      min={0}
      placeholder="0"
      value={value === 0 ? '' : value}
      onChange={(e) => {
        const next = e.target.value === '' ? 0 : Number(e.target.value)
        onValueChange(Number.isFinite(next) ? Math.max(0, next) : 0)
      }}
      {...props}
    />
  )
}
