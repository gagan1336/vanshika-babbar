import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import crypto from 'node:crypto'
import { DatabaseSync } from 'node:sqlite'
import {
  SAMPLE_PRODUCTS,
  type CatalogProduct,
  type ProductAvailability,
} from './catalog-seed'
import {
  LEAD_STATUSES,
  PAYMENT_STATUSES,
  STORE_PAYMENT_STATUSES,
  STORE_REFUND_STATUSES,
  type LeadStatus,
  type PaymentStatus,
  type StorePaymentStatus,
  type StoreRefundStatus,
} from './brand-config'

export interface LeadRecord {
  id: number
  leadCode: string
  createdAt: string
  updatedAt: string
  name: string
  phone: string
  email: string
  location: 'Dubai' | 'Delhi'
  service: string
  preferredDate: string | null
  message: string
  source: string
  sourcePage: string
  productSlug: string | null
  productName: string | null
  designCode: string | null
  utmSource: string | null
  utmMedium: string | null
  utmCampaign: string | null
  utmContent: string | null
  utmTerm: string | null
  referrer: string | null
  status: LeadStatus
  internalNotes: string
  consultationOutcome: string
  verifiedSaleAmount: string | null
  verifiedPaymentStatus: PaymentStatus
}

export interface CreateLeadInput {
  name: string
  phone: string
  email: string
  location: 'Dubai' | 'Delhi'
  service: string
  preferredDate?: string | null
  message?: string
  source: string
  sourcePage: string
  productSlug?: string | null
  productName?: string | null
  designCode?: string | null
  utmSource?: string | null
  utmMedium?: string | null
  utmCampaign?: string | null
  utmContent?: string | null
  utmTerm?: string | null
  referrer?: string | null
}

export interface StoreOrderItem {
  slug: string
  name: string
  category: string
  size: string
  qty: number
  unitPrice: number | null
  lineTotal: number | null
  currency: 'AED' | 'INR' | 'USD'
  customNote?: string
}

export interface StoreOrderRecord {
  id: number
  orderCode: string
  createdAt: string
  updatedAt: string
  customerName: string
  customerPhone: string
  customerEmail: string
  location: 'Dubai' | 'Delhi'
  shippingAddress: string
  items: StoreOrderItem[]
  discountCode: string | null
  discountAmount: number
  subtotalAmount: number
  totalAmount: number
  currency: 'AED' | 'INR' | 'USD'
  paymentStatus: StorePaymentStatus
  refundStatus: StoreRefundStatus
  orderSource: string
  sourcePage: string
  utmSource: string | null
  utmMedium: string | null
  utmCampaign: string | null
  notes: string
  invoiceNumber: string | null
  invoiceIssuedAt: string | null
  leadCode: string | null
}

export interface RevenueByCurrency {
  AED: number
  INR: number
  USD: number
}

export interface RevenueAttributionSummary {
  storeRevenueCollected: RevenueByCurrency
  appointmentRevenueCollected: RevenueByCurrency
  totalWebsiteRevenue: RevenueByCurrency
  storeOrderCounts: {
    total: number
    paid: number
    awaitingPayment: number
    refundedOrCancelled: number
  }
  appointmentCounts: {
    total: number
    newCount: number
    confirmed: number
    completed: number
    converted: number
  }
}

let dbInstance: DatabaseSync | null = null

export function getDb(): DatabaseSync {
  if (dbInstance) return dbInstance

  let dataDir = process.env.VERCEL
    ? path.join(/*turbopackIgnore: true*/ os.tmpdir(), 'vanshika-babbar-data')
    : path.join(/*turbopackIgnore: true*/ process.cwd(), 'data')
  try {
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true })
    }
  } catch {
    dataDir = path.join(/*turbopackIgnore: true*/ os.tmpdir(), 'vanshika-babbar-data')
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true })
    }
  }

  const dbPath = path.join(/*turbopackIgnore: true*/ dataDir, 'vanshika-babbar.sqlite')
  const db = new DatabaseSync(dbPath)
  db.exec('PRAGMA journal_mode = WAL;')
  db.exec('PRAGMA busy_timeout = 5000;')

  db.exec(`
    CREATE TABLE IF NOT EXISTS leads (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      lead_code TEXT NOT NULL UNIQUE,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      name TEXT NOT NULL,
      phone TEXT NOT NULL,
      email TEXT NOT NULL,
      location TEXT NOT NULL,
      service TEXT NOT NULL,
      preferred_date TEXT,
      message TEXT NOT NULL DEFAULT '',
      source TEXT NOT NULL,
      source_page TEXT NOT NULL,
      product_slug TEXT,
      product_name TEXT,
      design_code TEXT,
      utm_source TEXT,
      utm_medium TEXT,
      utm_campaign TEXT,
      utm_content TEXT,
      utm_term TEXT,
      referrer TEXT,
      status TEXT NOT NULL DEFAULT 'New',
      internal_notes TEXT NOT NULL DEFAULT '',
      consultation_outcome TEXT NOT NULL DEFAULT '',
      verified_sale_amount TEXT,
      verified_payment_status TEXT NOT NULL DEFAULT 'Not Applicable'
    );

    CREATE INDEX IF NOT EXISTS idx_leads_created_at ON leads(created_at DESC);
    CREATE INDEX IF NOT EXISTS idx_leads_location ON leads(location);
    CREATE INDEX IF NOT EXISTS idx_leads_source ON leads(source);
    CREATE INDEX IF NOT EXISTS idx_leads_status ON leads(status);

    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      category TEXT NOT NULL,
      color TEXT NOT NULL DEFAULT 'Charcoal',
      collection_name TEXT NOT NULL DEFAULT 'House Signature',
      fabric_composition TEXT NOT NULL DEFAULT '100% Italian Worsted Wool',
      is_black_label INTEGER NOT NULL DEFAULT 0,
      availability TEXT NOT NULL DEFAULT 'Pending Client Confirmation',
      available_sizes_json TEXT NOT NULL DEFAULT '["38","40","42","44","46"]',
      customizable INTEGER NOT NULL DEFAULT 1,
      subtitle TEXT NOT NULL,
      description TEXT NOT NULL,
      fabric_note TEXT NOT NULL,
      delivery_note TEXT NOT NULL DEFAULT '',
      return_note TEXT NOT NULL DEFAULT '',
      price_display TEXT NOT NULL,
      price_amount INTEGER,
      currency TEXT NOT NULL DEFAULT 'AED',
      image_url TEXT NOT NULL,
      gallery_images_json TEXT NOT NULL DEFAULT '[]',
      is_sample INTEGER NOT NULL DEFAULT 1,
      is_featured INTEGER NOT NULL DEFAULT 0,
      sort_order INTEGER NOT NULL DEFAULT 0,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS store_orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_code TEXT NOT NULL UNIQUE,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      customer_name TEXT NOT NULL,
      customer_phone TEXT NOT NULL,
      customer_email TEXT NOT NULL,
      location TEXT NOT NULL,
      shipping_address TEXT NOT NULL DEFAULT '',
      items_json TEXT NOT NULL,
      discount_code TEXT,
      discount_amount INTEGER NOT NULL DEFAULT 0,
      subtotal_amount INTEGER NOT NULL DEFAULT 0,
      total_amount INTEGER NOT NULL DEFAULT 0,
      currency TEXT NOT NULL DEFAULT 'AED',
      payment_status TEXT NOT NULL DEFAULT 'Pending Confirmation Call',
      refund_status TEXT NOT NULL DEFAULT 'None',
      order_source TEXT NOT NULL DEFAULT 'direct_store',
      source_page TEXT NOT NULL DEFAULT '/collections',
      utm_source TEXT,
      utm_medium TEXT,
      utm_campaign TEXT,
      notes TEXT NOT NULL DEFAULT '',
      invoice_number TEXT,
      invoice_issued_at TEXT,
      lead_code TEXT
    );

    CREATE INDEX IF NOT EXISTS idx_store_orders_created ON store_orders(created_at DESC);
    CREATE INDEX IF NOT EXISTS idx_store_orders_payment ON store_orders(payment_status);
  `)

  const leadCols = db.prepare('PRAGMA table_info(leads)').all() as Array<{ name: string }>
  if (!leadCols.some((c) => c.name === 'design_code')) {
    db.exec('ALTER TABLE leads ADD COLUMN design_code TEXT;')
  }
  if (!leadCols.some((c) => c.name === 'consultation_outcome')) {
    db.exec("ALTER TABLE leads ADD COLUMN consultation_outcome TEXT NOT NULL DEFAULT '';")
  }

  const prodCols = db.prepare('PRAGMA table_info(products)').all() as Array<{ name: string }>
  const prodColNames = new Set(prodCols.map((c) => c.name))
  if (!prodColNames.has('color')) {
    db.exec("ALTER TABLE products ADD COLUMN color TEXT NOT NULL DEFAULT 'Charcoal';")
  }
  if (!prodColNames.has('collection_name')) {
    db.exec("ALTER TABLE products ADD COLUMN collection_name TEXT NOT NULL DEFAULT 'House Signature';")
  }
  if (!prodColNames.has('availability')) {
    db.exec("ALTER TABLE products ADD COLUMN availability TEXT NOT NULL DEFAULT 'Pending Client Confirmation';")
  }
  if (!prodColNames.has('available_sizes_json')) {
    db.exec("ALTER TABLE products ADD COLUMN available_sizes_json TEXT NOT NULL DEFAULT '[\"38\",\"40\",\"42\",\"44\",\"46\"]';")
  }
  if (!prodColNames.has('customizable')) {
    db.exec('ALTER TABLE products ADD COLUMN customizable INTEGER NOT NULL DEFAULT 1;')
  }
  if (!prodColNames.has('delivery_note')) {
    db.exec("ALTER TABLE products ADD COLUMN delivery_note TEXT NOT NULL DEFAULT '';")
  }
  if (!prodColNames.has('return_note')) {
    db.exec("ALTER TABLE products ADD COLUMN return_note TEXT NOT NULL DEFAULT '';")
  }
  if (!prodColNames.has('gallery_images_json')) {
    db.exec("ALTER TABLE products ADD COLUMN gallery_images_json TEXT NOT NULL DEFAULT '[]';")
  }
  if (!prodColNames.has('fabric_composition')) {
    db.exec("ALTER TABLE products ADD COLUMN fabric_composition TEXT NOT NULL DEFAULT '100% Italian Worsted Wool';")
  }
  if (!prodColNames.has('is_black_label')) {
    db.exec('ALTER TABLE products ADD COLUMN is_black_label INTEGER NOT NULL DEFAULT 0;')
  }

  const ordCols = db.prepare('PRAGMA table_info(store_orders)').all() as Array<{ name: string }>
  const ordColNames = new Set(ordCols.map((c) => c.name))
  if (!ordColNames.has('invoice_number')) {
    db.exec('ALTER TABLE store_orders ADD COLUMN invoice_number TEXT;')
  }
  if (!ordColNames.has('invoice_issued_at')) {
    db.exec('ALTER TABLE store_orders ADD COLUMN invoice_issued_at TEXT;')
  }
  if (!ordColNames.has('lead_code')) {
    db.exec('ALTER TABLE store_orders ADD COLUMN lead_code TEXT;')
  }

  const countRow = db.prepare('SELECT COUNT(*) as cnt FROM products').get() as { cnt: number }
  if (countRow.cnt === 0) {
    const now = new Date().toISOString()
    const insertProduct = db.prepare(`
      INSERT INTO products (
        slug, name, category, color, collection_name, fabric_composition, is_black_label,
        availability, available_sizes_json, customizable,
        subtitle, description, fabric_note, delivery_note, return_note,
        price_display, price_amount, currency, image_url, gallery_images_json,
        is_sample, is_featured, sort_order, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `)
    for (const item of SAMPLE_PRODUCTS) {
      insertProduct.run(
        item.slug,
        item.name,
        item.category,
        item.color,
        item.collectionName,
        item.fabricComposition,
        item.isBlackLabel ? 1 : 0,
        item.availability,
        JSON.stringify(item.availableSizes),
        item.customizable ? 1 : 0,
        item.subtitle,
        item.description,
        item.fabricNote,
        item.deliveryNote,
        item.returnNote,
        item.priceDisplay,
        item.priceAmount,
        item.currency,
        item.imageUrl,
        JSON.stringify(item.galleryImages),
        item.isSample ? 1 : 0,
        item.isFeatured ? 1 : 0,
        item.sortOrder,
        now
      )
    }
  } else {
    const now = new Date().toISOString()
    const insertMissing = db.prepare(`
      INSERT OR IGNORE INTO products (
        slug, name, category, color, collection_name, fabric_composition, is_black_label,
        availability, available_sizes_json, customizable,
        subtitle, description, fabric_note, delivery_note, return_note,
        price_display, price_amount, currency, image_url, gallery_images_json,
        is_sample, is_featured, sort_order, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `)
    const updateMeta = db.prepare(`
      UPDATE products
      SET category = ?, color = ?, collection_name = ?, fabric_composition = ?, is_black_label = ?,
          availability = ?, available_sizes_json = ?, customizable = ?,
          delivery_note = ?, return_note = ?, gallery_images_json = ?,
          price_display = CASE WHEN ? = 1 THEN 'Black Label · Private Pricing' ELSE price_display END,
          price_amount = CASE WHEN ? = 1 THEN NULL ELSE price_amount END
      WHERE slug = ?
    `)
    const syncDirectListing = db.prepare(`
      UPDATE products
      SET name = ?, category = ?, subtitle = ?, description = ?, fabric_note = ?,
          price_display = ?, price_amount = ?, currency = ?, image_url = ?,
          is_sample = ?, is_featured = ?, sort_order = ?, updated_at = ?
      WHERE slug = ?
    `)
    for (const item of SAMPLE_PRODUCTS) {
      const bl = item.isBlackLabel ? 1 : 0
      insertMissing.run(
        item.slug,
        item.name,
        item.category,
        item.color,
        item.collectionName,
        item.fabricComposition,
        bl,
        item.availability,
        JSON.stringify(item.availableSizes),
        item.customizable ? 1 : 0,
        item.subtitle,
        item.description,
        item.fabricNote,
        item.deliveryNote,
        item.returnNote,
        item.priceDisplay,
        item.priceAmount,
        item.currency,
        item.imageUrl,
        JSON.stringify(item.galleryImages),
        item.isSample ? 1 : 0,
        item.isFeatured ? 1 : 0,
        item.sortOrder,
        now
      )
      updateMeta.run(
        item.category,
        item.color,
        item.collectionName,
        item.fabricComposition,
        bl,
        item.availability,
        JSON.stringify(item.availableSizes),
        item.customizable ? 1 : 0,
        item.deliveryNote,
        item.returnNote,
        JSON.stringify(item.galleryImages),
        bl,
        bl,
        item.slug
      )
      if (!item.isSample) {
        syncDirectListing.run(
          item.name,
          item.category,
          item.subtitle,
          item.description,
          item.fabricNote,
          item.priceDisplay,
          item.priceAmount,
          item.currency,
          item.imageUrl,
          0,
          item.isFeatured ? 1 : 0,
          item.sortOrder,
          now,
          item.slug
        )
      }
    }
  }

  dbInstance = db
  return db
}

function generateLeadCode(): string {
  const now = new Date()
  const ym = `${now.getUTCFullYear()}${String(now.getUTCMonth() + 1).padStart(2, '0')}`
  const rand = crypto.randomBytes(2).toString('hex').toUpperCase()
  return `VB-${ym}-${rand}`
}

function generateStoreOrderCode(): string {
  const now = new Date()
  const ym = `${now.getUTCFullYear()}${String(now.getUTCMonth() + 1).padStart(2, '0')}`
  const rand = crypto.randomBytes(2).toString('hex').toUpperCase()
  return `REQ-COL-${ym}-${rand}`
}

export function generateInvoiceCode(): string {
  const now = new Date()
  const ym = `${now.getUTCFullYear()}${String(now.getUTCMonth() + 1).padStart(2, '0')}`
  const rand = crypto.randomBytes(2).toString('hex').toUpperCase()
  return `VB-INV-${ym}-${rand}`
}

export function normalizeStorePaymentStatus(raw: unknown): StorePaymentStatus {
  if (raw === 'Unpaid (Awaiting Payment Gateway)' || !raw) {
    return 'Pending Confirmation Call'
  }
  if (STORE_PAYMENT_STATUSES.includes(raw as StorePaymentStatus)) {
    return raw as StorePaymentStatus
  }
  return 'Pending Confirmation Call'
}

function normalizeLeadStatus(raw: unknown): LeadStatus {
  if (raw === 'Appointment Booked') return 'Appointment Confirmed'
  if (LEAD_STATUSES.includes(raw as LeadStatus)) return raw as LeadStatus
  return 'New'
}

function mapLeadRow(row: Record<string, unknown>): LeadRecord {
  return {
    id: Number(row.id),
    leadCode: String(row.lead_code),
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at),
    name: String(row.name),
    phone: String(row.phone),
    email: String(row.email),
    location: row.location === 'Delhi' ? 'Delhi' : 'Dubai',
    service: String(row.service),
    preferredDate: row.preferred_date ? String(row.preferred_date) : null,
    message: String(row.message ?? ''),
    source: String(row.source),
    sourcePage: String(row.source_page),
    productSlug: row.product_slug ? String(row.product_slug) : null,
    productName: row.product_name ? String(row.product_name) : null,
    designCode: row.design_code ? String(row.design_code) : null,
    utmSource: row.utm_source ? String(row.utm_source) : null,
    utmMedium: row.utm_medium ? String(row.utm_medium) : null,
    utmCampaign: row.utm_campaign ? String(row.utm_campaign) : null,
    utmContent: row.utm_content ? String(row.utm_content) : null,
    utmTerm: row.utm_term ? String(row.utm_term) : null,
    referrer: row.referrer ? String(row.referrer) : null,
    status: normalizeLeadStatus(row.status),
    internalNotes: String(row.internal_notes ?? ''),
    consultationOutcome: String(row.consultation_outcome ?? ''),
    verifiedSaleAmount: row.verified_sale_amount ? String(row.verified_sale_amount) : null,
    verifiedPaymentStatus: PAYMENT_STATUSES.includes(row.verified_payment_status as PaymentStatus)
      ? (row.verified_payment_status as PaymentStatus)
      : 'Not Applicable',
  }
}

export function createLead(input: CreateLeadInput): LeadRecord {
  const db = getDb()
  const now = new Date().toISOString()

  let leadCode = generateLeadCode()
  for (let i = 0; i < 4; i++) {
    const exists = db
      .prepare('SELECT id FROM leads WHERE lead_code = ?')
      .get(leadCode)
    if (!exists) break
    leadCode = generateLeadCode()
  }

  const stmt = db.prepare(`
    INSERT INTO leads (
      lead_code, created_at, updated_at, name, phone, email, location,
      service, preferred_date, message, source, source_page,
      product_slug, product_name, design_code, utm_source, utm_medium, utm_campaign,
      utm_content, utm_term, referrer, status, internal_notes, consultation_outcome,
      verified_sale_amount, verified_payment_status
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'New', '', '', NULL, 'Not Applicable')
  `)

  const result = stmt.run(
    leadCode,
    now,
    now,
    input.name,
    input.phone,
    input.email,
    input.location,
    input.service,
    input.preferredDate || null,
    input.message || '',
    input.source,
    input.sourcePage,
    input.productSlug || null,
    input.productName || null,
    input.designCode || null,
    input.utmSource || null,
    input.utmMedium || null,
    input.utmCampaign || null,
    input.utmContent || null,
    input.utmTerm || null,
    input.referrer || null
  )

  const inserted = db
    .prepare('SELECT * FROM leads WHERE id = ?')
    .get(Number(result.lastInsertRowid)) as Record<string, unknown>

  return mapLeadRow(inserted)
}

export interface LeadFilters {
  location?: string
  source?: string
  status?: string
  dateFrom?: string
  dateTo?: string
  search?: string
}

export function listLeads(filters: LeadFilters = {}): LeadRecord[] {
  const db = getDb()
  const conditions: string[] = []
  const params: (string | number)[] = []

  if (filters.location && filters.location !== 'All') {
    conditions.push('location = ?')
    params.push(filters.location)
  }
  if (filters.source && filters.source !== 'All') {
    conditions.push('source = ?')
    params.push(filters.source)
  }
  if (filters.status && filters.status !== 'All') {
    if (filters.status === 'Appointment Confirmed') {
      conditions.push("(status = 'Appointment Confirmed' OR status = 'Appointment Booked')")
    } else {
      conditions.push('status = ?')
      params.push(filters.status)
    }
  }
  if (filters.dateFrom) {
    conditions.push('substr(created_at, 1, 10) >= ?')
    params.push(filters.dateFrom)
  }
  if (filters.dateTo) {
    conditions.push('substr(created_at, 1, 10) <= ?')
    params.push(filters.dateTo)
  }
  if (filters.search) {
    const q = `%${filters.search.trim()}%`
    conditions.push(
      "(lead_code LIKE ? OR name LIKE ? OR email LIKE ? OR phone LIKE ? OR service LIKE ? OR COALESCE(product_name, '') LIKE ?)"
    )
    params.push(q, q, q, q, q, q)
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : ''
  const rows = db
    .prepare(`SELECT * FROM leads ${whereClause} ORDER BY created_at DESC`)
    .all(...params) as Record<string, unknown>[]

  return rows.map(mapLeadRow)
}

export function getLeadById(id: number): LeadRecord | null {
  const db = getDb()
  const row = db
    .prepare('SELECT * FROM leads WHERE id = ?')
    .get(id) as Record<string, unknown> | undefined
  return row ? mapLeadRow(row) : null
}

export function updateLead(
  id: number,
  updates: {
    status?: LeadStatus
    internalNotes?: string
    consultationOutcome?: string
    verifiedSaleAmount?: string | null
    verifiedPaymentStatus?: PaymentStatus
  },
  allowFinancialVerification: boolean
): LeadRecord | null {
  const db = getDb()
  const existing = db
    .prepare('SELECT * FROM leads WHERE id = ?')
    .get(id) as Record<string, unknown> | undefined
  if (!existing) return null

  const nextStatus =
    updates.status && LEAD_STATUSES.includes(updates.status)
      ? updates.status
      : normalizeLeadStatus(existing.status)

  const nextNotes =
    typeof updates.internalNotes === 'string'
      ? updates.internalNotes
      : String(existing.internal_notes ?? '')

  const nextOutcome =
    typeof updates.consultationOutcome === 'string'
      ? updates.consultationOutcome
      : String(existing.consultation_outcome ?? '')

  const nextSaleAmount = allowFinancialVerification
    ? updates.verifiedSaleAmount !== undefined
      ? updates.verifiedSaleAmount
      : (existing.verified_sale_amount as string | null)
    : (existing.verified_sale_amount as string | null)

  const nextPaymentStatus =
    allowFinancialVerification &&
    updates.verifiedPaymentStatus &&
    PAYMENT_STATUSES.includes(updates.verifiedPaymentStatus)
      ? updates.verifiedPaymentStatus
      : (existing.verified_payment_status as string)

  const now = new Date().toISOString()

  db.prepare(`
    UPDATE leads
    SET status = ?, internal_notes = ?, consultation_outcome = ?, verified_sale_amount = ?, verified_payment_status = ?, updated_at = ?
    WHERE id = ?
  `).run(nextStatus, nextNotes, nextOutcome, nextSaleAmount, nextPaymentStatus, now, id)

  const updated = db
    .prepare('SELECT * FROM leads WHERE id = ?')
    .get(id) as Record<string, unknown>

  return mapLeadRow(updated)
}

function safeParseArray(raw: unknown, fallback: string[]): string[] {
  if (typeof raw !== 'string') return fallback
  try {
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) && parsed.length > 0
      ? parsed.map((x) => String(x))
      : fallback
  } catch {
    return fallback
  }
}

function mapProductRow(row: Record<string, unknown>): CatalogProduct {
  const img = String(row.image_url)
  return {
    id: Number(row.id),
    slug: String(row.slug),
    name: String(row.name),
    category: row.category as CatalogProduct['category'],
    color: String(row.color || 'Charcoal'),
    collectionName: String(row.collection_name || 'House Signature'),
    fabricComposition: String(row.fabric_composition || row.fabric_note || '100% Italian Worsted Wool'),
    isBlackLabel: Boolean(row.is_black_label),
    availability: (row.availability as ProductAvailability) || 'Pending Client Confirmation',
    availableSizes: safeParseArray(row.available_sizes_json, ['38', '40', '42', '44', '46']),
    customizable: row.customizable !== undefined ? Boolean(row.customizable) : true,
    subtitle: String(row.subtitle),
    description: String(row.description),
    fabricNote: String(row.fabric_note),
    deliveryNote: String(row.delivery_note || ''),
    returnNote: String(row.return_note || ''),
    priceDisplay: String(row.price_display),
    priceAmount:
      row.price_amount !== null && row.price_amount !== undefined
        ? Number(row.price_amount)
        : null,
    currency: (row.currency as CatalogProduct['currency']) || 'AED',
    imageUrl: img,
    galleryImages: safeParseArray(row.gallery_images_json, [img]),
    isSample: Boolean(row.is_sample),
    isFeatured: Boolean(row.is_featured),
    sortOrder: Number(row.sort_order),
    updatedAt: String(row.updated_at),
  }
}

export function listProducts(category?: string): CatalogProduct[] {
  const db = getDb()
  const rows =
    category && category !== 'All'
      ? (db
          .prepare('SELECT * FROM products WHERE category = ? ORDER BY sort_order ASC')
          .all(category) as Record<string, unknown>[])
      : (db
          .prepare('SELECT * FROM products ORDER BY sort_order ASC')
          .all() as Record<string, unknown>[])

  return rows.map(mapProductRow)
}

export function getProductBySlug(slug: string): CatalogProduct | null {
  const db = getDb()
  const row = db
    .prepare('SELECT * FROM products WHERE slug = ?')
    .get(slug) as Record<string, unknown> | undefined
  return row ? mapProductRow(row) : null
}

export function updateProductPricing(
  slug: string,
  input: {
    priceDisplay: string
    priceAmount: number | null
    currency: 'AED' | 'INR' | 'USD'
    availability?: ProductAvailability
  }
): CatalogProduct | null {
  const db = getDb()
  const existing = db
    .prepare('SELECT * FROM products WHERE slug = ?')
    .get(slug) as Record<string, unknown> | undefined
  if (!existing) return null

  const nextAvailability = input.availability || String(existing.availability || 'Pending Client Confirmation')
  const now = new Date().toISOString()
  db.prepare(`
    UPDATE products
    SET price_display = ?, price_amount = ?, currency = ?, availability = ?, updated_at = ?
    WHERE slug = ?
  `).run(input.priceDisplay, input.priceAmount, input.currency, nextAvailability, now, slug)

  const updated = db
    .prepare('SELECT * FROM products WHERE slug = ?')
    .get(slug) as Record<string, unknown>

  return mapProductRow(updated)
}

function mapStoreOrderRow(row: Record<string, unknown>): StoreOrderRecord {
  let items: StoreOrderItem[] = []
  try {
    items = JSON.parse(String(row.items_json || '[]')) as StoreOrderItem[]
  } catch {
    items = []
  }

  return {
    id: Number(row.id),
    orderCode: String(row.order_code),
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at),
    customerName: String(row.customer_name),
    customerPhone: String(row.customer_phone),
    customerEmail: String(row.customer_email),
    location: row.location === 'Delhi' ? 'Delhi' : 'Dubai',
    shippingAddress: String(row.shipping_address || ''),
    items,
    discountCode: row.discount_code ? String(row.discount_code) : null,
    discountAmount: Number(row.discount_amount || 0),
    subtotalAmount: Number(row.subtotal_amount || 0),
    totalAmount: Number(row.total_amount || 0),
    currency: (row.currency as StoreOrderRecord['currency']) || 'AED',
    paymentStatus: normalizeStorePaymentStatus(row.payment_status),
    refundStatus: STORE_REFUND_STATUSES.includes(row.refund_status as StoreRefundStatus)
      ? (row.refund_status as StoreRefundStatus)
      : 'None',
    orderSource: String(row.order_source || 'direct_store'),
    sourcePage: String(row.source_page || '/collections'),
    utmSource: row.utm_source ? String(row.utm_source) : null,
    utmMedium: row.utm_medium ? String(row.utm_medium) : null,
    utmCampaign: row.utm_campaign ? String(row.utm_campaign) : null,
    notes: String(row.notes || ''),
    invoiceNumber: row.invoice_number ? String(row.invoice_number) : null,
    invoiceIssuedAt: row.invoice_issued_at ? String(row.invoice_issued_at) : null,
    leadCode: row.lead_code ? String(row.lead_code) : null,
  }
}

export function createStoreOrder(input: {
  customerName: string
  customerPhone: string
  customerEmail: string
  location: 'Dubai' | 'Delhi'
  shippingAddress?: string
  items: StoreOrderItem[]
  discountCode?: string | null
  discountAmount?: number
  subtotalAmount: number
  totalAmount: number
  currency: 'AED' | 'INR' | 'USD'
  orderSource?: string
  sourcePage?: string
  utmSource?: string | null
  utmMedium?: string | null
  utmCampaign?: string | null
  notes?: string
  leadCode?: string | null
}): StoreOrderRecord {
  const db = getDb()
  const now = new Date().toISOString()

  let orderCode = generateStoreOrderCode()
  for (let i = 0; i < 4; i++) {
    const exists = db
      .prepare('SELECT id FROM store_orders WHERE order_code = ?')
      .get(orderCode)
    if (!exists) break
    orderCode = generateStoreOrderCode()
  }

  const res = db
    .prepare(`
      INSERT INTO store_orders (
        order_code, created_at, updated_at, customer_name, customer_phone, customer_email,
        location, shipping_address, items_json, discount_code, discount_amount,
        subtotal_amount, total_amount, currency, payment_status, refund_status,
        order_source, source_page, utm_source, utm_medium, utm_campaign, notes, lead_code
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Pending Confirmation Call', 'None', ?, ?, ?, ?, ?, ?, ?)
    `)
    .run(
      orderCode,
      now,
      now,
      input.customerName,
      input.customerPhone,
      input.customerEmail,
      input.location,
      input.shippingAddress || '',
      JSON.stringify(input.items),
      input.discountCode || null,
      Math.max(0, Math.round(input.discountAmount || 0)),
      Math.max(0, Math.round(input.subtotalAmount)),
      Math.max(0, Math.round(input.totalAmount)),
      input.currency,
      input.orderSource || 'direct_store',
      input.sourcePage || '/collections',
      input.utmSource || null,
      input.utmMedium || null,
      input.utmCampaign || null,
      input.notes || '',
      input.leadCode || null
    )

  const inserted = db
    .prepare('SELECT * FROM store_orders WHERE id = ?')
    .get(Number(res.lastInsertRowid)) as Record<string, unknown>
  return mapStoreOrderRow(inserted)
}

export function getStoreOrderById(id: number): StoreOrderRecord | null {
  const db = getDb()
  const row = db
    .prepare('SELECT * FROM store_orders WHERE id = ?')
    .get(id) as Record<string, unknown> | undefined
  return row ? mapStoreOrderRow(row) : null
}

export function listStoreOrders(): StoreOrderRecord[] {
  const db = getDb()
  const rows = db
    .prepare('SELECT * FROM store_orders ORDER BY created_at DESC LIMIT 200')
    .all() as Record<string, unknown>[]
  return rows.map(mapStoreOrderRow)
}

export function updateStoreOrder(
  id: number,
  updates: {
    paymentStatus?: StorePaymentStatus
    refundStatus?: StoreRefundStatus
    notes?: string
    invoiceNumber?: string | null
    invoiceIssuedAt?: string | null
  }
): StoreOrderRecord | null {
  const db = getDb()
  const existing = db
    .prepare('SELECT * FROM store_orders WHERE id = ?')
    .get(id) as Record<string, unknown> | undefined
  if (!existing) return null

  const nextPayment =
    updates.paymentStatus && STORE_PAYMENT_STATUSES.includes(updates.paymentStatus)
      ? updates.paymentStatus
      : normalizeStorePaymentStatus(existing.payment_status)
  const nextRefund =
    updates.refundStatus && STORE_REFUND_STATUSES.includes(updates.refundStatus)
      ? updates.refundStatus
      : (existing.refund_status as string)
  const nextNotes =
    typeof updates.notes === 'string' ? updates.notes : String(existing.notes || '')
  const nextInvoiceNumber =
    updates.invoiceNumber !== undefined
      ? updates.invoiceNumber
      : existing.invoice_number
        ? String(existing.invoice_number)
        : null
  const nextInvoiceIssuedAt =
    updates.invoiceIssuedAt !== undefined
      ? updates.invoiceIssuedAt
      : existing.invoice_issued_at
        ? String(existing.invoice_issued_at)
        : null

  const now = new Date().toISOString()
  db.prepare(`
    UPDATE store_orders
    SET payment_status = ?, refund_status = ?, notes = ?, invoice_number = ?, invoice_issued_at = ?, updated_at = ?
    WHERE id = ?
  `).run(nextPayment, nextRefund, nextNotes, nextInvoiceNumber, nextInvoiceIssuedAt, now, id)

  const updated = db
    .prepare('SELECT * FROM store_orders WHERE id = ?')
    .get(id) as Record<string, unknown>
  return mapStoreOrderRow(updated)
}

export function storeOrderToSheetRow(ord: StoreOrderRecord): Record<string, string | number | null> {
  return {
    id: ord.id,
    requestId: ord.orderCode,
    leadCode: ord.leadCode || '',
    createdAt: ord.createdAt,
    updatedAt: ord.updatedAt,
    customerName: ord.customerName,
    customerPhone: ord.customerPhone,
    customerEmail: ord.customerEmail,
    location: ord.location,
    shippingAddress: ord.shippingAddress,
    itemsSummary: ord.items.map((it) => `${it.qty}x ${it.name} (${it.size})`).join(' | '),
    itemsJson: JSON.stringify(ord.items),
    discountCode: ord.discountCode || '',
    subtotalAmount: ord.subtotalAmount,
    totalAmount: ord.totalAmount,
    currency: ord.currency,
    paymentStatus: ord.paymentStatus,
    refundStatus: ord.refundStatus,
    invoiceNumber: ord.invoiceNumber || '',
    invoiceIssuedAt: ord.invoiceIssuedAt || '',
    orderSource: ord.orderSource,
    sourcePage: ord.sourcePage,
    utmSource: ord.utmSource || '',
    utmMedium: ord.utmMedium || '',
    utmCampaign: ord.utmCampaign || '',
    notes: ord.notes,
  }
}

export function sheetRowToStoreOrder(row: Record<string, unknown>, fallbackId: number): StoreOrderRecord {
  let items: StoreOrderItem[] = []
  try {
    items = JSON.parse(String(row.itemsJson || '[]')) as StoreOrderItem[]
  } catch {
    items = []
  }
  const currencyRaw = String(row.currency || 'AED')
  const currency: 'AED' | 'INR' | 'USD' =
    currencyRaw === 'INR' ? 'INR' : currencyRaw === 'USD' ? 'USD' : 'AED'
  return {
    id: Number(row.id) || fallbackId,
    orderCode: String(row.requestId || row.orderCode || `REQ-COL-${fallbackId}`),
    createdAt: String(row.createdAt || new Date().toISOString()),
    updatedAt: String(row.updatedAt || row.createdAt || new Date().toISOString()),
    customerName: String(row.customerName || ''),
    customerPhone: String(row.customerPhone || ''),
    customerEmail: String(row.customerEmail || ''),
    location: row.location === 'Delhi' ? 'Delhi' : 'Dubai',
    shippingAddress: String(row.shippingAddress || ''),
    items,
    discountCode: row.discountCode ? String(row.discountCode) : null,
    discountAmount: 0,
    subtotalAmount: Number(row.subtotalAmount || 0),
    totalAmount: Number(row.totalAmount || 0),
    currency,
    paymentStatus: normalizeStorePaymentStatus(row.paymentStatus),
    refundStatus: STORE_REFUND_STATUSES.includes(row.refundStatus as StoreRefundStatus)
      ? (row.refundStatus as StoreRefundStatus)
      : 'None',
    orderSource: String(row.orderSource || 'direct_store'),
    sourcePage: String(row.sourcePage || '/collections'),
    utmSource: row.utmSource ? String(row.utmSource) : null,
    utmMedium: row.utmMedium ? String(row.utmMedium) : null,
    utmCampaign: row.utmCampaign ? String(row.utmCampaign) : null,
    notes: String(row.notes || ''),
    invoiceNumber: row.invoiceNumber ? String(row.invoiceNumber) : null,
    invoiceIssuedAt: row.invoiceIssuedAt ? String(row.invoiceIssuedAt) : null,
    leadCode: row.leadCode ? String(row.leadCode) : null,
  }
}

export function leadToSheetRow(lead: LeadRecord): Record<string, string | number | null> {
  return {
    id: lead.id,
    leadCode: lead.leadCode,
    createdAt: lead.createdAt,
    updatedAt: lead.updatedAt,
    name: lead.name,
    phone: lead.phone,
    email: lead.email,
    location: lead.location,
    service: lead.service,
    preferredDate: lead.preferredDate || '',
    message: lead.message,
    source: lead.source,
    sourcePage: lead.sourcePage,
    productSlug: lead.productSlug || '',
    productName: lead.productName || '',
    designCode: lead.designCode || '',
    utmSource: lead.utmSource || '',
    utmMedium: lead.utmMedium || '',
    utmCampaign: lead.utmCampaign || '',
    utmContent: lead.utmContent || '',
    utmTerm: lead.utmTerm || '',
    referrer: lead.referrer || '',
    status: lead.status,
    internalNotes: lead.internalNotes,
    consultationOutcome: lead.consultationOutcome,
    verifiedSaleAmount: lead.verifiedSaleAmount || '',
    verifiedPaymentStatus: lead.verifiedPaymentStatus,
  }
}

export function sheetRowToLead(row: Record<string, unknown>, fallbackId: number): LeadRecord {
  return {
    id: Number(row.id) || fallbackId,
    leadCode: String(row.leadCode || `VB-${fallbackId}`),
    createdAt: String(row.createdAt || new Date().toISOString()),
    updatedAt: String(row.updatedAt || row.createdAt || new Date().toISOString()),
    name: String(row.name || ''),
    phone: String(row.phone || ''),
    email: String(row.email || ''),
    location: row.location === 'Delhi' ? 'Delhi' : 'Dubai',
    service: String(row.service || 'General Consultation'),
    preferredDate: row.preferredDate ? String(row.preferredDate) : null,
    message: String(row.message || ''),
    source: String(row.source || 'website_form'),
    sourcePage: String(row.sourcePage || '/'),
    productSlug: row.productSlug ? String(row.productSlug) : null,
    productName: row.productName ? String(row.productName) : null,
    designCode: row.designCode ? String(row.designCode) : null,
    utmSource: row.utmSource ? String(row.utmSource) : null,
    utmMedium: row.utmMedium ? String(row.utmMedium) : null,
    utmCampaign: row.utmCampaign ? String(row.utmCampaign) : null,
    utmContent: row.utmContent ? String(row.utmContent) : null,
    utmTerm: row.utmTerm ? String(row.utmTerm) : null,
    referrer: row.referrer ? String(row.referrer) : null,
    status: normalizeLeadStatus(row.status),
    internalNotes: String(row.internalNotes || ''),
    consultationOutcome: String(row.consultationOutcome || ''),
    verifiedSaleAmount: row.verifiedSaleAmount ? String(row.verifiedSaleAmount) : null,
    verifiedPaymentStatus: PAYMENT_STATUSES.includes(row.verifiedPaymentStatus as PaymentStatus)
      ? (row.verifiedPaymentStatus as PaymentStatus)
      : 'Not Applicable',
  }
}

function parseSaleAmount(raw: string | null): { currency: keyof RevenueByCurrency; amount: number } | null {
  if (!raw) return null
  const clean = raw.trim()
  const numericMatch = clean.replace(/,/g, '').match(/(\d+(?:\.\d+)?)/)
  if (!numericMatch) return null
  const amount = Math.round(Number(numericMatch[1]))
  if (!Number.isFinite(amount) || amount <= 0) return null

  const upper = clean.toUpperCase()
  if (upper.includes('INR') || upper.includes('₹') || upper.includes('RS')) {
    return { currency: 'INR', amount }
  }
  if (upper.includes('USD') || upper.includes('$')) {
    return { currency: 'USD', amount }
  }
  return { currency: 'AED', amount }
}

export function getRevenueAttributionSummary(): RevenueAttributionSummary {
  return computeRevenueAttributionSummary(listStoreOrders(), listLeads())
}

export function computeRevenueAttributionSummary(
  orders: StoreOrderRecord[],
  leads: LeadRecord[]
): RevenueAttributionSummary {

  const storeRevenueCollected: RevenueByCurrency = { AED: 0, INR: 0, USD: 0 }
  let paidOrders = 0
  let awaitingOrders = 0
  let refundedOrCancelledOrders = 0

  for (const ord of orders) {
    if (ord.refundStatus === 'Cancelled' || ord.refundStatus === 'Refunded' || ord.paymentStatus === 'Refunded') {
      refundedOrCancelledOrders++
      continue
    }
    if (ord.paymentStatus === 'Paid' && ord.refundStatus === 'None') {
      paidOrders++
      storeRevenueCollected[ord.currency] += ord.totalAmount
    } else {
      awaitingOrders++
    }
  }

  const appointmentRevenueCollected: RevenueByCurrency = { AED: 0, INR: 0, USD: 0 }
  let totalAppts = 0
  let newCount = 0
  let confirmedCount = 0
  let completedCount = 0
  let convertedCount = 0

  for (const lead of leads) {
    totalAppts++
    if (lead.status === 'New') newCount++
    if (lead.status === 'Appointment Confirmed') confirmedCount++
    if (lead.status === 'Consultation Completed') completedCount++
    if (lead.status === 'Converted') convertedCount++

    // Strict revenue rule: NEVER count raw enquiries or unpaid leads as revenue
    if (
      lead.status === 'Converted' &&
      (lead.verifiedPaymentStatus === 'Paid in Full' ||
        lead.verifiedPaymentStatus === 'Deposit Received')
    ) {
      const parsed = parseSaleAmount(lead.verifiedSaleAmount)
      if (parsed) {
        appointmentRevenueCollected[parsed.currency] += parsed.amount
      }
    }
  }

  return {
    storeRevenueCollected,
    appointmentRevenueCollected,
    totalWebsiteRevenue: {
      AED: storeRevenueCollected.AED + appointmentRevenueCollected.AED,
      INR: storeRevenueCollected.INR + appointmentRevenueCollected.INR,
      USD: storeRevenueCollected.USD + appointmentRevenueCollected.USD,
    },
    storeOrderCounts: {
      total: orders.length,
      paid: paidOrders,
      awaitingPayment: awaitingOrders,
      refundedOrCancelled: refundedOrCancelledOrders,
    },
    appointmentCounts: {
      total: totalAppts,
      newCount,
      confirmed: confirmedCount,
      completed: completedCount,
      converted: convertedCount,
    },
  }
}

export function sanitizeCsvCell(value: string | null | undefined): string {
  const str = String(value ?? '')
  const safe = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str
  return `"${safe.replace(/"/g, '""')}"`
}
