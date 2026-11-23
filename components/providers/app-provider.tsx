'use client'

import * as React from 'react'
import { toast } from 'sonner'
import { todayISO } from '@/lib/format'
import { supabase } from '@/lib/supabase'
import type {
  EventDraft,
  EventItem,
  EventRecord,
  EventStatus,
  EventType,
  MerchDraft,
  MerchItem,
  MerchOrder,
  MerchStatus,
  Payment,
  Vendor,
  VendorDraft,
  VendorType,
} from '@/lib/types'

interface VendorFormState {
  open: boolean
  id: string | null
}

interface AppContextValue {
  events: EventRecord[]
  merch: MerchOrder[]
  vendors: Vendor[]
  loading: boolean

  vendorForm: VendorFormState
  openVendorForm: (id?: string) => void
  closeVendorForm: () => void

  saveEvent: (draft: EventDraft, id?: string) => Promise<string>
  addEventPayment: (id: string, amount: number, date: string, note?: string) => Promise<void>
  setEventStatus: (id: string, status: EventStatus) => Promise<void>

  saveMerch: (draft: MerchDraft, id?: string) => Promise<string>
  addMerchReceipt: (id: string, amount: number, date: string, note?: string) => Promise<void>
  addMerchUsage: (id: string, amount: number, date: string, note?: string) => Promise<void>
  setMerchStatus: (id: string, status: MerchStatus) => Promise<void>

  saveVendor: (draft: VendorDraft, id?: string) => Promise<string>
}

const AppContext = React.createContext<AppContextValue | null>(null)

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [events, setEvents] = React.useState<EventRecord[]>([])
  const [merch, setMerch] = React.useState<MerchOrder[]>([])
  const [vendors, setVendors] = React.useState<Vendor[]>([])
  const [loading, setLoading] = React.useState(true)
  const [vendorForm, setVendorForm] = React.useState<VendorFormState>({
    open: false,
    id: null,
  })

  const fetchAll = React.useCallback(async () => {
    setLoading(true)
    const [vendorsRes, eventsRes, merchRes] = await Promise.all([
      supabase.from('vendors').select('*').order('created_at', { ascending: true }),
      supabase
        .from('events')
        .select('*, event_items(*), event_payments(*)')
        .order('date', { ascending: true }),
      supabase
        .from('merch_orders')
        .select('*, merch_items(*), merch_transactions(*)')
        .order('delivery_date', { ascending: true }),
    ])

    if (vendorsRes.error) console.error('Fetch vendors error:', vendorsRes.error)
    if (eventsRes.error) console.error('Fetch events error:', eventsRes.error)
    if (merchRes.error) console.error('Fetch merch error:', merchRes.error)

    if (vendorsRes.data) {
      setVendors(
        vendorsRes.data.map((v) => ({
          id: v.id,
          name: v.name,
          phone: v.phone ?? '',
          type: v.type as VendorType,
          address: v.address ?? '',
        })),
      )
    }

    if (eventsRes.data) {
      setEvents(
        eventsRes.data.map((e) => ({
          id: e.id,
          name: e.name,
          customerName: e.customer_name,
          cnic: e.cnic ?? '',
          type: e.type as EventType,
          expectedPayment: Number(e.expected_payment),
          venue: e.venue ?? '',
          contact: e.contact ?? '',
          brideName: e.bride_name ?? '',
          groomName: e.groom_name ?? '',
          advancePaid: Number(e.advance_paid),
          guests: Number(e.guests),
          date: e.date,
          status: e.status as EventStatus,
          items: (e.event_items ?? [])
            .sort((a: { sort_order: number }, b: { sort_order: number }) => a.sort_order - b.sort_order)
            .map(
              (item: {
                id: string
                name: string
                quantity: number
                vendor_id: string | null
                charged: number
                paid_to_vendor: number
              }): EventItem => ({
                id: item.id,
                name: item.name,
                quantity: Number(item.quantity),
                vendorId: item.vendor_id ?? '',
                charged: Number(item.charged),
                paidToVendor: Number(item.paid_to_vendor),
              }),
            ),
          payments: (e.event_payments ?? []).map(
            (p: { id: string; date: string; amount: number; note?: string }): Payment => ({
              id: p.id,
              date: p.date,
              amount: Number(p.amount),
              note: p.note ?? undefined,
            }),
          ),
        })),
      )
    }

    if (merchRes.data) {
      setMerch(
        merchRes.data.map((m) => {
          const txs = m.merch_transactions ?? []
          return {
            id: m.id,
            company: m.company,
            address: m.address ?? '',
            contact: m.contact ?? '',
            email: m.email ?? '',
            deliveryDate: m.delivery_date,
            status: m.status as MerchStatus,
            items: (m.merch_items ?? [])
              .sort((a: { sort_order: number }, b: { sort_order: number }) => a.sort_order - b.sort_order)
              .map(
                (item: {
                  id: string
                  name: string
                  quantity: number
                  unit_price: number
                  used: number
                  advance: number
                }): MerchItem => ({
                  id: item.id,
                  name: item.name,
                  quantity: Number(item.quantity),
                  unitPrice: Number(item.unit_price),
                  used: Number(item.used),
                  advance: Number(item.advance),
                }),
              ),
            receipts: txs
              .filter((t: { kind: string }) => t.kind === 'receipt')
              .map((t: { id: string; date: string; amount: number; note?: string }) => ({
                id: t.id,
                date: t.date,
                amount: Number(t.amount),
                note: t.note ?? undefined,
              })),
            usages: txs
              .filter((t: { kind: string }) => t.kind === 'usage')
              .map((t: { id: string; date: string; amount: number; note?: string }) => ({
                id: t.id,
                date: t.date,
                amount: Number(t.amount),
                note: t.note ?? undefined,
              })),
          }
        }),
      )
    }

    setLoading(false)
  }, [])

  React.useEffect(() => {
    fetchAll()
    const { data: listener } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'SIGNED_IN') fetchAll()
    })
    return () => listener.subscription.unsubscribe()
  }, [fetchAll])

  const saveEvent = React.useCallback(
    async (draft: EventDraft, id?: string) => {
      const payload = {
        name: draft.name,
        customer_name: draft.customerName,
        cnic: draft.cnic || '',
        type: draft.type,
        expected_payment: Number(draft.expectedPayment) || 0,
        venue: draft.venue || '',
        contact: draft.contact || '',
        bride_name: draft.brideName || '',
        groom_name: draft.groomName || '',
        advance_paid: Number(draft.advancePaid) || 0,
        guests: Number(draft.guests) || 0,
        date: draft.date,
      }

      let eventId = id
      if (eventId) {
        const { error } = await supabase.from('events').update(payload).eq('id', eventId)
        if (error) {
          console.error('Supabase update event error:', error)
          toast.error(`Database error: ${error.message}`)
          throw new Error(error.message)
        }
        await supabase.from('event_items').delete().eq('event_id', eventId)
      } else {
        const { data, error } = await supabase
          .from('events')
          .insert({ ...payload, status: 'upcoming' })
          .select('id')
          .single()
        if (error || !data) {
          console.error('Supabase insert event error:', error)
          toast.error(`Database error: ${error?.message || 'Could not save event'}`)
          throw new Error(error?.message || 'Could not save event')
        }
        eventId = data.id
      }

      if (draft.items.length > 0) {
        const { error: itemsError } = await supabase.from('event_items').insert(
          draft.items.map((item, idx) => ({
            event_id: eventId,
            name: item.name,
            quantity: Number(item.quantity) || 1,
            vendor_id: item.vendorId && UUID_REGEX.test(item.vendorId) ? item.vendorId : null,
            charged: Number(item.charged) || 0,
            paid_to_vendor: Number(item.paidToVendor) || 0,
            sort_order: idx,
          })),
        )
        if (itemsError) {
          console.error('Supabase insert event_items error:', itemsError)
          toast.error(`Line items error: ${itemsError.message}`)
          throw new Error(itemsError.message)
        }
      }

      await fetchAll()
      return eventId!
    },
    [fetchAll],
  )

  const addEventPayment = React.useCallback(
    async (id: string, amount: number, date: string, note?: string) => {
      const { error } = await supabase.from('event_payments').insert({
        event_id: id,
        amount: Number(amount) || 0,
        date: date || todayISO(),
        note: note || null,
      })
      if (error) {
        console.error('Supabase insert payment error:', error)
        toast.error(`Payment error: ${error.message}`)
        throw new Error(error.message)
      }
      await fetchAll()
    },
    [fetchAll],
  )

  const setEventStatus = React.useCallback(
    async (id: string, status: EventStatus) => {
      const { error } = await supabase.from('events').update({ status }).eq('id', id)
      if (error) {
        toast.error(`Status error: ${error.message}`)
        throw new Error(error.message)
      }
      await fetchAll()
    },
    [fetchAll],
  )

  const saveMerch = React.useCallback(
    async (draft: MerchDraft, id?: string) => {
      const payload = {
        company: draft.company,
        address: draft.address || '',
        contact: draft.contact || '',
        email: draft.email || '',
        delivery_date: draft.deliveryDate,
      }

      let merchId = id
      if (merchId) {
        const { error } = await supabase.from('merch_orders').update(payload).eq('id', merchId)
        if (error) {
          console.error('Supabase update merch error:', error)
          toast.error(`Database error: ${error.message}`)
          throw new Error(error.message)
        }
        await supabase.from('merch_items').delete().eq('merch_id', merchId)
      } else {
        const { data, error } = await supabase
          .from('merch_orders')
          .insert({ ...payload, status: 'in-progress' })
          .select('id')
          .single()
        if (error || !data) {
          console.error('Supabase insert merch error:', error)
          toast.error(`Database error: ${error?.message || 'Could not save merch order'}`)
          throw new Error(error?.message || 'Could not save merch order')
        }
        merchId = data.id
      }

      if (draft.items.length > 0) {
        const { error: itemsError } = await supabase.from('merch_items').insert(
          draft.items.map((item, idx) => ({
            merch_id: merchId,
            name: item.name,
            quantity: Number(item.quantity) || 0,
            unit_price: Number(item.unitPrice) || 0,
            used: Number(item.used) || 0,
            advance: Number(item.advance) || 0,
            sort_order: idx,
          })),
        )
        if (itemsError) {
          console.error('Supabase insert merch_items error:', itemsError)
          toast.error(`Merch items error: ${itemsError.message}`)
          throw new Error(itemsError.message)
        }
      }

      await fetchAll()
      return merchId!
    },
    [fetchAll],
  )

  const addMerchReceipt = React.useCallback(
    async (id: string, amount: number, date: string, note?: string) => {
      const { error } = await supabase.from('merch_transactions').insert({
        merch_id: id,
        kind: 'receipt',
        amount: Number(amount) || 0,
        date: date || todayISO(),
        note: note || null,
      })
      if (error) {
        toast.error(`Receipt error: ${error.message}`)
        throw new Error(error.message)
      }
      await fetchAll()
    },
    [fetchAll],
  )

  const addMerchUsage = React.useCallback(
    async (id: string, amount: number, date: string, note?: string) => {
      const { error } = await supabase.from('merch_transactions').insert({
        merch_id: id,
        kind: 'usage',
        amount: Number(amount) || 0,
        date: date || todayISO(),
        note: note || null,
      })
      if (error) {
        toast.error(`Usage error: ${error.message}`)
        throw new Error(error.message)
      }
      await fetchAll()
    },
    [fetchAll],
  )

  const setMerchStatus = React.useCallback(
    async (id: string, status: MerchStatus) => {
      const { error } = await supabase.from('merch_orders').update({ status }).eq('id', id)
      if (error) {
        toast.error(`Status error: ${error.message}`)
        throw new Error(error.message)
      }
      await fetchAll()
    },
    [fetchAll],
  )

  const saveVendor = React.useCallback(
    async (draft: VendorDraft, id?: string) => {
      const payload = {
        name: draft.name,
        phone: draft.phone || '',
        type: draft.type,
        address: draft.address || '',
      }

      if (id) {
        const { error } = await supabase.from('vendors').update(payload).eq('id', id)
        if (error) {
          toast.error(`Vendor error: ${error.message}`)
          throw new Error(error.message)
        }
        await fetchAll()
        return id
      }
      const { data, error } = await supabase
        .from('vendors')
        .insert(payload)
        .select('id')
        .single()
      if (error || !data) {
        console.error('Supabase insert vendor error:', error)
        toast.error(`Vendor error: ${error?.message || 'Could not save vendor'}`)
        throw new Error(error?.message || 'Could not save vendor')
      }
      await fetchAll()
      return data.id
    },
    [fetchAll],
  )

  const openVendorForm = React.useCallback(
    (id?: string) => setVendorForm({ open: true, id: id ?? null }),
    [],
  )
  const closeVendorForm = React.useCallback(
    () => setVendorForm({ open: false, id: null }),
    [],
  )

  const value = React.useMemo<AppContextValue>(
    () => ({
      events,
      merch,
      vendors,
      loading,
      vendorForm,
      openVendorForm,
      closeVendorForm,
      saveEvent,
      addEventPayment,
      setEventStatus,
      saveMerch,
      addMerchReceipt,
      addMerchUsage,
      setMerchStatus,
      saveVendor,
    }),
    [
      events,
      merch,
      vendors,
      loading,
      vendorForm,
      openVendorForm,
      closeVendorForm,
      saveEvent,
      addEventPayment,
      setEventStatus,
      saveMerch,
      addMerchReceipt,
      addMerchUsage,
      setMerchStatus,
      saveVendor,
    ],
  )

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export function useApp() {
  const ctx = React.useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used within AppProvider')
  return ctx
}