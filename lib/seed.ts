import { addDays, todayISO } from '@/lib/format'
import type {
  EventItem,
  EventRecord,
  EventStatus,
  EventType,
  MerchItem,
  MerchOrder,
  MerchStatus,
  Payment,
  Vendor,
} from '@/lib/types'

const round1k = (n: number) => Math.round(n / 1000) * 1000

export const seedVendors: Vendor[] = [
  { id: 'v-decor', name: 'Rangrez Décor Studio', phone: '0300 4412876', type: 'Décor', address: 'Model Town, Lahore' },
  { id: 'v-truss', name: 'Al-Noor Trussing & Stage', phone: '0321 8890214', type: 'Trussing', address: 'Shahdara Industrial Area, Lahore' },
  { id: 'v-light', name: 'Lumen Lighting Co.', phone: '0333 5107742', type: 'Lighting', address: 'Gulberg III, Lahore' },
  { id: 'v-floral', name: 'Gulnaar Florals', phone: '0345 2219083', type: 'Floral', address: 'Liberty Market, Lahore' },
  { id: 'v-furn', name: 'Shaheen Furniture Rentals', phone: '0302 7741098', type: 'Furniture', address: 'Ferozepur Road, Lahore' },
  { id: 'v-carpet', name: 'Royal Carpets Lahore', phone: '0311 6630125', type: 'Carpeting', address: 'Badami Bagh, Lahore' },
  { id: 'v-cater', name: 'Dawat Catering Services', phone: '0322 9084471', type: 'Catering', address: 'Johar Town, Lahore' },
  { id: 'v-pens', name: 'PrintPoint Pens', phone: '0301 3345920', type: 'Pens', address: 'Urdu Bazaar, Lahore' },
  { id: 'v-diary', name: 'Paper Trail Diaries', phone: '0340 1178362', type: 'Diaries', address: 'Mozang Chungi, Lahore' },
  { id: 'v-key', name: 'MetalCraft Keychains', phone: '0315 5520967', type: 'Keychains', address: 'Sundar Industrial Estate, Lahore' },
  { id: 'v-bottle', name: 'HydroMark Bottles', phone: '0332 4408815', type: 'Bottles', address: 'Kot Lakhpat, Lahore' },
  { id: 'v-mug', name: 'Ceramica Mugs & Gifts', phone: '0346 7762034', type: 'Mugs', address: 'Gulshan-e-Ravi, Lahore' },
  { id: 'v-cloth', name: 'Stitchline Apparel', phone: '0307 2285540', type: 'Clothing', address: 'Faisalabad Road, Lahore' },
  { id: 'v-trans', name: 'Swift Cargo Transport', phone: '0334 9916270', type: 'Transport', address: 'Badami Bagh Truck Stand, Lahore' },
]

const ITEM_BASE: Array<[string, number, string, number]> = [
  ['Basic Décor Package', 180000, 'v-decor', 1],
  ['Trussing', 90000, 'v-truss', 1],
  ['Complete Lighting Setup', 120000, 'v-light', 1],
  ['Walkway Ramp', 45000, 'v-truss', 1],
  ['Wall Panel', 60000, 'v-decor', 1],
  ['Pillar Separation', 35000, 'v-decor', 1],
  ['Flower Setup', 150000, 'v-floral', 1],
  ['Deco Chairs', 70000, 'v-furn', 200],
  ['Deco Tables', 40000, 'v-furn', 25],
  ['Cocktail Tables with Chairs', 55000, 'v-furn', 6],
  ['Head Table', 30000, 'v-decor', 1],
  ['Sofa Lounges', 65000, 'v-furn', 3],
  ['Carpeting', 40000, 'v-carpet', 1],
]

function buildItems(
  eventId: string,
  scale: number,
  costRatio: number,
  paidCount: number,
): EventItem[] {
  return ITEM_BASE.map(([name, base, vendorId, qty], index) => {
    const charged = round1k(base * scale)
    return {
      id: `${eventId}-i${index}`,
      name,
      quantity: qty > 1 ? Math.max(1, Math.round(qty * scale)) : 1,
      vendorId,
      charged,
      paidToVendor: index < paidCount ? round1k(charged * costRatio) : 0,
    }
  })
}

interface EventSpec {
  id: string
  name: string
  type: EventType
  customerName: string
  cnic: string
  contact: string
  venue: string
  brideName: string
  groomName: string
  guests: number
  offset: number
  scale: number
  costRatio: number
  paidCount: number
  advance: number
  payments: Array<[number, number]>
  status: EventStatus
}

const eventSpecs: EventSpec[] = [
  { id: 'e1', name: 'Sana & Faisal Nikah', type: 'Nikah', customerName: 'Tariq Mehmood', cnic: '35202-4471920-3', contact: '0300 8841276', venue: 'Pearl Continental, Lahore', brideName: 'Sana Tariq', groomName: 'Faisal Rauf', guests: 250, offset: -118, scale: 0.9, costRatio: 0.7, paidCount: 13, advance: 0.3, payments: [[0.4, -160], [0.3, -122]], status: 'complete' },
  { id: 'e2', name: 'Mehreen Mehndi Night', type: 'Mehndi', customerName: 'Shahid Iqbal', cnic: '35201-9082254-7', contact: '0321 4408127', venue: 'Royal Palm Golf Club, Lahore', brideName: 'Mehreen Shahid', groomName: 'Adeel Qureshi', guests: 400, offset: -84, scale: 1.3, costRatio: 0.72, paidCount: 13, advance: 0.35, payments: [[0.35, -130], [0.3, -88]], status: 'complete' },
  { id: 'e3', name: 'Zayan First Birthday', type: 'Birthday', customerName: 'Nadia Farooq', cnic: '35202-1190388-2', contact: '0333 7712450', venue: 'The Nishat Hotel, Lahore', brideName: '', groomName: '', guests: 90, offset: -52, scale: 0.5, costRatio: 0.68, paidCount: 13, advance: 0.4, payments: [[0.6, -60]], status: 'complete' },
  { id: 'e4', name: 'Habib Bank Annual Dinner', type: 'Corporate', customerName: 'Habib Bank Limited', cnic: '35201-6620045-1', contact: '042 35771200', venue: 'Avari Hotel, Lahore', brideName: '', groomName: '', guests: 320, offset: -21, scale: 1.6, costRatio: 0.75, paidCount: 13, advance: 0.3, payments: [[0.4, -50], [0.2, -22]], status: 'complete' },
  { id: 'e5', name: 'Areeba & Hamza Rukhsati', type: 'Rukhsati', customerName: 'Imran Siddiqui', cnic: '35202-7731094-5', contact: '0345 1190832', venue: 'Lahore Marquee, DHA Phase 5', brideName: 'Areeba Imran', groomName: 'Hamza Sheikh', guests: 450, offset: 4, scale: 1.8, costRatio: 0.7, paidCount: 9, advance: 0.35, payments: [[0.25, -12]], status: 'upcoming' },
  { id: 'e6', name: 'Noor & Usman Mehndi', type: 'Mehndi', customerName: 'Rashid Butt', cnic: '35201-3348821-9', contact: '0302 5547019', venue: 'Jashan Banquet, Gulberg', brideName: 'Noor Rashid', groomName: 'Usman Ghani', guests: 300, offset: 11, scale: 1.1, costRatio: 0.72, paidCount: 7, advance: 0.3, payments: [[0.2, -6]], status: 'upcoming' },
  { id: 'e7', name: 'TechVista Product Launch', type: 'Corporate', customerName: 'TechVista Pvt Ltd', cnic: '35202-5509176-4', contact: '0311 2290763', venue: 'Expo Centre, Lahore', brideName: '', groomName: '', guests: 600, offset: 19, scale: 2.1, costRatio: 0.76, paidCount: 4, advance: 0.25, payments: [], status: 'upcoming' },
  { id: 'e8', name: 'Ayesha & Talha Nikah', type: 'Nikah', customerName: 'Zubair Anwar', cnic: '35201-8815047-6', contact: '0322 6639041', venue: 'Faletti’s Hotel, Lahore', brideName: 'Ayesha Zubair', groomName: 'Talha Mirza', guests: 220, offset: 33, scale: 1, costRatio: 0.7, paidCount: 5, advance: 0.3, payments: [[0.15, -2]], status: 'upcoming' },
  { id: 'e9', name: 'Hamdan Birthday Bash', type: 'Birthday', customerName: 'Saima Khalid', cnic: '35202-2294710-8', contact: '0340 8815523', venue: 'Casa Fiesta, Johar Town', brideName: '', groomName: '', guests: 120, offset: 47, scale: 0.6, costRatio: 0.68, paidCount: 2, advance: 0.4, payments: [], status: 'upcoming' },
  { id: 'e10', name: 'Fatima & Ali Valima', type: 'Valima', customerName: 'Khalid Hussain', cnic: '35201-4402816-2', contact: '0333 9902174', venue: 'Pearl Continental, Lahore', brideName: 'Fatima Khalid', groomName: 'Ali Raza', guests: 500, offset: 72, scale: 2.2, costRatio: 0.72, paidCount: 0, advance: 0.2, payments: [], status: 'upcoming' },
]

function buildEvents(): EventRecord[] {
  const today = todayISO()
  return eventSpecs.map((spec) => {
    const items = buildItems(spec.id, spec.scale, spec.costRatio, spec.paidCount)
    const expectedPayment = items.reduce((total, item) => total + item.charged, 0)
    const payments: Payment[] = spec.payments.map(([fraction, dayOffset], index) => ({
      id: `${spec.id}-p${index}`,
      date: addDays(today, dayOffset),
      amount: round1k(expectedPayment * fraction),
      note: index === 0 ? 'Second installment' : 'Installment',
    }))
    return {
      id: spec.id,
      name: spec.name,
      customerName: spec.customerName,
      cnic: spec.cnic,
      type: spec.type,
      expectedPayment,
      venue: spec.venue,
      contact: spec.contact,
      brideName: spec.brideName,
      groomName: spec.groomName,
      advancePaid: round1k(expectedPayment * spec.advance),
      guests: spec.guests,
      date: addDays(today, spec.offset),
      status: spec.status,
      items,
      payments,
    }
  })
}

interface MerchSpec {
  id: string
  company: string
  address: string
  contact: string
  email: string
  offset: number
  status: MerchStatus
  lines: Record<string, number>
  usedRatio: number
  advanceRatio: number
}

const MERCH_PRICES: Record<string, number> = {
  Pens: 85,
  Diaries: 650,
  Keychains: 220,
  Bottles: 900,
  Mugs: 750,
  Clothing: 1800,
  Transport: 25000,
}

const merchSpecs: MerchSpec[] = [
  { id: 'm1', company: 'Packages Limited', address: '4-Shahrah-e-Roomi, Lahore', contact: '042 35811541', email: 'procurement@packages.example', offset: -30, status: 'delivered', lines: { Pens: 600, Diaries: 400, Bottles: 250, Transport: 1 }, usedRatio: 0.72, advanceRatio: 1 },
  { id: 'm2', company: 'Jazz Pakistan', address: 'Jazz Tower, Gulberg, Lahore', contact: '0300 1112233', email: 'events@jazz.example', offset: -9, status: 'delivered', lines: { Mugs: 300, Keychains: 500, Clothing: 150, Transport: 1 }, usedRatio: 0.7, advanceRatio: 0.85 },
  { id: 'm3', company: 'Habib Metro Bank', address: 'Main Boulevard, Gulberg, Lahore', contact: '042 35761120', email: 'branding@habibmetro.example', offset: 8, status: 'in-progress', lines: { Pens: 800, Diaries: 500, Mugs: 200, Transport: 1 }, usedRatio: 0.45, advanceRatio: 0.5 },
  { id: 'm4', company: 'Descon Engineering', address: 'Descon Headquarters, Lahore', contact: '042 35792301', email: 'admin@descon.example', offset: 16, status: 'in-progress', lines: { Clothing: 220, Bottles: 220, Keychains: 300, Transport: 1 }, usedRatio: 0.3, advanceRatio: 0.4 },
  { id: 'm5', company: 'Sapphire Retail', address: '1.5 KM Defence Road, Lahore', contact: '0321 7743309', email: 'marketing@sapphire.example', offset: 29, status: 'in-progress', lines: { Mugs: 350, Pens: 500, Diaries: 350, Bottles: 300, Transport: 1 }, usedRatio: 0.15, advanceRatio: 0.3 },
  { id: 'm6', company: 'Engro Foods', address: 'Engro Centre, Karachi', contact: '021 35290411', email: 'gifting@engro.example', offset: 46, status: 'in-progress', lines: { Clothing: 400, Keychains: 600, Bottles: 450, Transport: 1 }, usedRatio: 0, advanceRatio: 0.25 },
]

function buildMerch(): MerchOrder[] {
  const today = todayISO()
  return merchSpecs.map((spec) => {
    const items: MerchItem[] = Object.keys(MERCH_PRICES).map((name, index) => {
      const quantity = spec.lines[name] ?? 0
      const total = quantity * MERCH_PRICES[name]
      return {
        id: `${spec.id}-i${index}`,
        name,
        quantity,
        unitPrice: MERCH_PRICES[name],
        used: round1k(total * spec.usedRatio),
        advance: round1k(total * spec.advanceRatio),
      }
    })
    return {
      id: spec.id,
      company: spec.company,
      address: spec.address,
      contact: spec.contact,
      email: spec.email,
      deliveryDate: addDays(today, spec.offset),
      status: spec.status,
      items,
      receipts: [],
      usages: [],
    }
  })
}

export function createSeedEvents() {
  return buildEvents()
}

export function createSeedMerch() {
  return buildMerch()
}
