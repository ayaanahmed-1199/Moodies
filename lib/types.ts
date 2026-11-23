export const EVENT_TYPES = [
  'Nikah',
  'Mehndi',
  'Birthday',
  'Rukhsati',
  'Valima',
  'Corporate',
] as const
export type EventType = (typeof EVENT_TYPES)[number]

export const VENDOR_TYPES = [
  'Catering',
  'Floral',
  'Lighting',
  'Décor',
  'Trussing',
  'Furniture',
  'Carpeting',
  'Pens',
  'Diaries',
  'Keychains',
  'Bottles',
  'Mugs',
  'Clothing',
  'Transport',
] as const
export type VendorType = (typeof VENDOR_TYPES)[number]

export const DEFAULT_EVENT_ITEMS = [
  'Basic Décor Package',
  'Trussing',
  'Complete Lighting Setup',
  'Walkway Ramp',
  'Wall Panel',
  'Pillar Separation',
  'Flower Setup',
  'Deco Chairs',
  'Deco Tables',
  'Cocktail Tables with Chairs',
  'Head Table',
  'Sofa Lounges',
  'Carpeting',
] as const

export const DEFAULT_MERCH_ITEMS = [
  'Pens',
  'Diaries',
  'Keychains',
  'Bottles',
  'Mugs',
  'Clothing',
  'Transport',
] as const

export interface Payment {
  id: string
  date: string
  amount: number
  note?: string
}

export interface EventItem {
  id: string
  name: string
  quantity: number
  vendorId: string
  charged: number
  paidToVendor: number
}

export type EventStatus = 'upcoming' | 'complete'

export interface EventRecord {
  id: string
  name: string
  customerName: string
  cnic: string
  type: EventType
  expectedPayment: number
  venue: string
  contact: string
  brideName: string
  groomName: string
  advancePaid: number
  guests: number
  date: string
  status: EventStatus
  items: EventItem[]
  payments: Payment[]
}

export type EventDraft = Omit<EventRecord, 'id' | 'status' | 'payments'>

export interface MerchItem {
  id: string
  name: string
  quantity: number
  unitPrice: number
  used: number
  advance: number
}

export type MerchStatus = 'in-progress' | 'delivered'

export interface MerchOrder {
  id: string
  company: string
  address: string
  contact: string
  email: string
  deliveryDate: string
  status: MerchStatus
  items: MerchItem[]
  receipts: Payment[]
  usages: Payment[]
}

export type MerchDraft = Omit<MerchOrder, 'id' | 'status' | 'receipts' | 'usages'>

export interface Vendor {
  id: string
  name: string
  phone: string
  type: VendorType
  address: string
}

export type VendorDraft = Omit<Vendor, 'id'>
