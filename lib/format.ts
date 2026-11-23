export function formatPKR(amount: number) {
  return `PKR ${Math.round(amount).toLocaleString('en-US')}`
}

export function formatCompactPKR(amount: number) {
  const abs = Math.abs(amount)
  const sign = amount < 0 ? '-' : ''
  if (abs >= 1_000_000) return `${sign}PKR ${(abs / 1_000_000).toFixed(2)}M`
  if (abs >= 1_000) return `${sign}PKR ${(abs / 1_000).toFixed(0)}K`
  return `${sign}PKR ${abs}`
}

export function formatAxisPKR(amount: number) {
  if (amount >= 1_000_000) return `${(amount / 1_000_000).toFixed(1)}M`
  if (amount >= 1_000) return `${Math.round(amount / 1_000)}K`
  return String(amount)
}

const dateFormatter = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
})

const shortDateFormatter = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  timeZone: 'UTC',
})

export function formatDate(iso: string) {
  if (!iso) return '—'
  return dateFormatter.format(new Date(`${iso}T00:00:00Z`))
}

export function formatShortDate(iso: string) {
  if (!iso) return '—'
  return shortDateFormatter.format(new Date(`${iso}T00:00:00Z`))
}

export function todayISO() {
  return new Date().toISOString().slice(0, 10)
}

export function addDays(iso: string, days: number) {
  const d = new Date(`${iso}T00:00:00Z`)
  d.setUTCDate(d.getUTCDate() + days)
  return d.toISOString().slice(0, 10)
}

export function monthKey(iso: string) {
  return iso.slice(0, 7)
}

const monthLabelFormatter = new Intl.DateTimeFormat('en-GB', {
  month: 'short',
  timeZone: 'UTC',
})

export function monthLabel(key: string) {
  return monthLabelFormatter.format(new Date(`${key}-01T00:00:00Z`))
}

export function shiftMonth(key: string, offset: number) {
  const [y, m] = key.split('-').map(Number)
  const d = new Date(Date.UTC(y, m - 1 + offset, 1))
  return d.toISOString().slice(0, 7)
}

export function whatsappLink(phone: string) {
  const digits = phone.replace(/\D/g, '')
  const normalized = digits.startsWith('0') ? `92${digits.slice(1)}` : digits
  return `https://wa.me/${normalized}`
}

export function telLink(phone: string) {
  return `tel:${phone.replace(/[^\d+]/g, '')}`
}
