import crypto from 'node:crypto'
import { getDb } from './db'
import {
  ATELIER_REQUEST_STATUSES,
  PAYMENT_STATUSES,
  type AtelierRequestStatus,
  type PaymentStatus,
} from './brand-config'
import { generateSuitSnapshotSvg } from './atelier-snapshot'
import {
  SEED_FABRICS,
  SEED_GARMENTS,
  SEED_OPTIONS,
  SEED_SIGNATURE_LOOKS,
} from './atelier-seed'
import type {
  AtelierFabric,
  AtelierGarment,
  AtelierOption,
  AtelierOrderRecord,
  CurrencyCode,
  GarmentCode,
  OptionStepKey,
  SavedDesignRecord,
  SignatureLook,
  SuitDesignState,
} from './atelier-types'

let atelierInitialized = false

function ensureAtelierSchema() {
  if (atelierInitialized) return
  const db = getDb()

  db.exec(`
    CREATE TABLE IF NOT EXISTS atelier_garments (
      code TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      subtitle TEXT NOT NULL,
      base_inr INTEGER NOT NULL,
      base_aed INTEGER NOT NULL,
      delivery_days TEXT NOT NULL,
      needs_confirmation INTEGER NOT NULL DEFAULT 0,
      active INTEGER NOT NULL DEFAULT 1,
      sort_order INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS atelier_fabrics (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      mill TEXT NOT NULL,
      mill_origin TEXT NOT NULL,
      material TEXT NOT NULL,
      season TEXT NOT NULL,
      color_family TEXT NOT NULL,
      pattern TEXT NOT NULL,
      gsm INTEGER NOT NULL,
      composition TEXT NOT NULL,
      story TEXT NOT NULL,
      price_inr INTEGER NOT NULL,
      price_aed INTEGER NOT NULL,
      swatch_hex TEXT NOT NULL,
      secondary_hex TEXT NOT NULL,
      in_stock INTEGER NOT NULL DEFAULT 1,
      active INTEGER NOT NULL DEFAULT 1,
      asset_status TEXT NOT NULL,
      sort_order INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS atelier_options (
      id TEXT NOT NULL,
      step_key TEXT NOT NULL,
      group_key TEXT NOT NULL,
      label TEXT NOT NULL,
      description TEXT NOT NULL,
      price_inr INTEGER NOT NULL,
      price_aed INTEGER NOT NULL,
      swatch_hex TEXT,
      active INTEGER NOT NULL DEFAULT 1,
      sort_order INTEGER NOT NULL DEFAULT 0,
      PRIMARY KEY (step_key, group_key, id)
    );

    CREATE TABLE IF NOT EXISTS atelier_signature_looks (
      slug TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      subtitle TEXT NOT NULL,
      occasion TEXT NOT NULL,
      styling_tip TEXT NOT NULL,
      design_json TEXT NOT NULL,
      active INTEGER NOT NULL DEFAULT 1,
      sort_order INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS saved_designs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      design_code TEXT NOT NULL UNIQUE,
      title TEXT NOT NULL,
      design_json TEXT NOT NULL,
      price_inr INTEGER NOT NULL,
      price_aed INTEGER NOT NULL,
      snapshot_svg TEXT NOT NULL DEFAULT '',
      client_name TEXT,
      client_email TEXT,
      client_phone TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_saved_designs_code ON saved_designs(design_code);

    CREATE TABLE IF NOT EXISTS atelier_orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_code TEXT NOT NULL UNIQUE,
      design_code TEXT,
      lead_code TEXT,
      design_json TEXT NOT NULL,
      snapshot_svg TEXT NOT NULL DEFAULT '',
      order_type TEXT NOT NULL,
      fit_method TEXT NOT NULL,
      location TEXT NOT NULL,
      client_name TEXT NOT NULL,
      client_phone TEXT NOT NULL,
      client_email TEXT NOT NULL,
      notes TEXT NOT NULL DEFAULT '',
      total_inr INTEGER NOT NULL,
      total_aed INTEGER NOT NULL,
      currency TEXT NOT NULL DEFAULT 'INR',
      status TEXT NOT NULL DEFAULT 'Pending Confirmation Call',
      verified_payment_status TEXT NOT NULL DEFAULT 'Unpaid',
      invoice_number TEXT,
      invoice_issued_at TEXT,
      updated_at TEXT,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS atelier_events (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      event_name TEXT NOT NULL,
      design_code TEXT,
      location TEXT,
      utm_source TEXT,
      utm_campaign TEXT,
      created_at TEXT NOT NULL
    );
  `)

  const aoCols = db.prepare('PRAGMA table_info(atelier_orders)').all() as Array<{ name: string }>
  const aoNames = new Set(aoCols.map((c) => c.name))
  if (!aoNames.has('lead_code')) db.exec('ALTER TABLE atelier_orders ADD COLUMN lead_code TEXT;')
  if (!aoNames.has('invoice_number')) db.exec('ALTER TABLE atelier_orders ADD COLUMN invoice_number TEXT;')
  if (!aoNames.has('invoice_issued_at')) db.exec('ALTER TABLE atelier_orders ADD COLUMN invoice_issued_at TEXT;')
  if (!aoNames.has('updated_at')) db.exec('ALTER TABLE atelier_orders ADD COLUMN updated_at TEXT;')

  const gStmt = db.prepare(`
    INSERT OR IGNORE INTO atelier_garments (code, name, subtitle, base_inr, base_aed, delivery_days, needs_confirmation, active, sort_order)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `)
  for (const g of SEED_GARMENTS) {
    gStmt.run(
      g.code,
      g.name,
      g.subtitle,
      g.baseInr,
      g.baseAed,
      g.deliveryDays,
      g.needsConfirmation ? 1 : 0,
      g.active ? 1 : 0,
      g.sortOrder
    )
  }

  const fCount = db.prepare('SELECT COUNT(*) as cnt FROM atelier_fabrics').get() as { cnt: number }
  if (fCount.cnt === 0) {
    const stmt = db.prepare(`
      INSERT INTO atelier_fabrics (
        id, name, mill, mill_origin, material, season, color_family, pattern,
        gsm, composition, story, price_inr, price_aed, swatch_hex, secondary_hex,
        in_stock, active, asset_status, sort_order
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `)
    for (const f of SEED_FABRICS) {
      stmt.run(
        f.id,
        f.name,
        f.mill,
        f.millOrigin,
        f.material,
        f.season,
        f.colorFamily,
        f.pattern,
        f.gsm,
        f.composition,
        f.story,
        f.priceInr,
        f.priceAed,
        f.swatchHex,
        f.secondaryHex,
        f.inStock ? 1 : 0,
        f.active ? 1 : 0,
        f.assetStatus,
        f.sortOrder
      )
    }
  }

  const stmt = db.prepare(`
    INSERT INTO atelier_options (id, step_key, group_key, label, description, price_inr, price_aed, swatch_hex, active, sort_order)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(step_key, group_key, id) DO UPDATE SET
      label = excluded.label,
      description = excluded.description,
      swatch_hex = COALESCE(excluded.swatch_hex, atelier_options.swatch_hex),
      active = excluded.active,
      sort_order = excluded.sort_order
  `)
  for (const o of SEED_OPTIONS) {
    stmt.run(
      o.id,
      o.stepKey,
      o.groupKey,
      o.label,
      o.description,
      o.priceInr,
      o.priceAed,
      o.swatchHex || null,
      o.active ? 1 : 0,
      o.sortOrder
    )
  }

  db.exec(`
    DELETE FROM atelier_options
    WHERE (step_key = 'jacketDetails' AND group_key = 'sleeveButtons' AND id NOT IN ('classic', 'functional'))
       OR (step_key = 'lining' AND group_key = 'interlining')
       OR (step_key = 'lining' AND group_key = 'style' AND id NOT IN ('full', 'half', 'no-lining'));
  `)

  const sCount = db
    .prepare('SELECT COUNT(*) as cnt FROM atelier_signature_looks')
    .get() as { cnt: number }
  if (sCount.cnt === 0) {
    const sStmt = db.prepare(`
      INSERT INTO atelier_signature_looks (slug, title, subtitle, occasion, styling_tip, design_json, active, sort_order)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `)
    for (const s of SEED_SIGNATURE_LOOKS) {
      sStmt.run(
        s.slug,
        s.title,
        s.subtitle,
        s.occasion,
        s.stylingTip,
        JSON.stringify(s.design),
        s.active ? 1 : 0,
        s.sortOrder
      )
    }
  } else {
    const uStmt = db.prepare(`
      UPDATE atelier_signature_looks SET styling_tip = ?, design_json = ? WHERE slug = ?
    `)
    for (const s of SEED_SIGNATURE_LOOKS) {
      uStmt.run(s.stylingTip, JSON.stringify(s.design), s.slug)
    }
  }

  atelierInitialized = true
}

export function listAtelierGarments(includeInactive = false): AtelierGarment[] {
  ensureAtelierSchema()
  const db = getDb()
  const sql = includeInactive
    ? 'SELECT * FROM atelier_garments ORDER BY sort_order ASC'
    : 'SELECT * FROM atelier_garments WHERE active = 1 ORDER BY sort_order ASC'
  const rows = db.prepare(sql).all() as Record<string, unknown>[]
  return rows.map((r) => ({
    code: r.code as GarmentCode,
    name: String(r.name),
    subtitle: String(r.subtitle),
    baseInr: Number(r.base_inr),
    baseAed: Number(r.base_aed),
    deliveryDays: String(r.delivery_days),
    needsConfirmation: Boolean(r.needs_confirmation),
    active: Boolean(r.active),
    sortOrder: Number(r.sort_order),
  }))
}

export function listAtelierFabrics(includeInactive = false): AtelierFabric[] {
  ensureAtelierSchema()
  const db = getDb()
  const sql = includeInactive
    ? 'SELECT * FROM atelier_fabrics ORDER BY sort_order ASC'
    : 'SELECT * FROM atelier_fabrics WHERE active = 1 ORDER BY sort_order ASC'
  const rows = db.prepare(sql).all() as Record<string, unknown>[]
  return rows.map((r) => ({
    id: String(r.id),
    name: String(r.name),
    mill: String(r.mill),
    millOrigin: String(r.mill_origin),
    material: r.material as AtelierFabric['material'],
    season: r.season as AtelierFabric['season'],
    colorFamily: String(r.color_family),
    pattern: r.pattern as AtelierFabric['pattern'],
    gsm: Number(r.gsm),
    composition: String(r.composition),
    story: String(r.story),
    priceInr: Number(r.price_inr),
    priceAed: Number(r.price_aed),
    swatchHex: String(r.swatch_hex),
    secondaryHex: String(r.secondary_hex),
    inStock: Boolean(r.in_stock),
    active: Boolean(r.active),
    assetStatus: String(r.asset_status),
    sortOrder: Number(r.sort_order),
  }))
}

export function listAtelierOptions(includeInactive = false): AtelierOption[] {
  ensureAtelierSchema()
  const db = getDb()
  const sql = includeInactive
    ? 'SELECT * FROM atelier_options ORDER BY step_key, group_key, sort_order ASC'
    : 'SELECT * FROM atelier_options WHERE active = 1 ORDER BY step_key, group_key, sort_order ASC'
  const rows = db.prepare(sql).all() as Record<string, unknown>[]
  return rows.map((r) => ({
    id: String(r.id),
    stepKey: r.step_key as OptionStepKey,
    groupKey: String(r.group_key),
    label: String(r.label),
    description: String(r.description),
    priceInr: Number(r.price_inr),
    priceAed: Number(r.price_aed),
    swatchHex: r.swatch_hex ? String(r.swatch_hex) : null,
    active: Boolean(r.active),
    sortOrder: Number(r.sort_order),
  }))
}

export function listSignatureLooks(includeInactive = false): SignatureLook[] {
  ensureAtelierSchema()
  const db = getDb()
  const sql = includeInactive
    ? 'SELECT * FROM atelier_signature_looks ORDER BY sort_order ASC'
    : 'SELECT * FROM atelier_signature_looks WHERE active = 1 ORDER BY sort_order ASC'
  const rows = db.prepare(sql).all() as Record<string, unknown>[]
  return rows.map((r) => ({
    slug: String(r.slug),
    title: String(r.title),
    subtitle: String(r.subtitle),
    occasion: String(r.occasion),
    stylingTip: String(r.styling_tip),
    design: JSON.parse(String(r.design_json)) as SuitDesignState,
    active: Boolean(r.active),
    sortOrder: Number(r.sort_order),
  }))
}

export function updateAtelierGarment(
  code: string,
  updates: { baseInr: number; baseAed: number; active: boolean }
) {
  ensureAtelierSchema()
  const db = getDb()
  db.prepare(
    'UPDATE atelier_garments SET base_inr = ?, base_aed = ?, active = ? WHERE code = ?'
  ).run(updates.baseInr, updates.baseAed, updates.active ? 1 : 0, code)
}

export function updateAtelierFabric(
  id: string,
  updates: {
    mill?: string
    priceInr: number
    priceAed: number
    inStock: boolean
    active: boolean
  }
) {
  ensureAtelierSchema()
  const db = getDb()
  if (updates.mill !== undefined) {
    db.prepare(
      'UPDATE atelier_fabrics SET mill = ?, price_inr = ?, price_aed = ?, in_stock = ?, active = ? WHERE id = ?'
    ).run(
      updates.mill,
      updates.priceInr,
      updates.priceAed,
      updates.inStock ? 1 : 0,
      updates.active ? 1 : 0,
      id
    )
  } else {
    db.prepare(
      'UPDATE atelier_fabrics SET price_inr = ?, price_aed = ?, in_stock = ?, active = ? WHERE id = ?'
    ).run(
      updates.priceInr,
      updates.priceAed,
      updates.inStock ? 1 : 0,
      updates.active ? 1 : 0,
      id
    )
  }
}

export function updateAtelierOption(
  stepKey: string,
  groupKey: string,
  id: string,
  updates: { priceInr: number; priceAed: number; active: boolean }
) {
  ensureAtelierSchema()
  const db = getDb()
  db.prepare(
    'UPDATE atelier_options SET price_inr = ?, price_aed = ?, active = ? WHERE step_key = ? AND group_key = ? AND id = ?'
  ).run(
    updates.priceInr,
    updates.priceAed,
    updates.active ? 1 : 0,
    stepKey,
    groupKey,
    id
  )
}

export function toggleSignatureLook(slug: string, active: boolean) {
  ensureAtelierSchema()
  const db = getDb()
  db.prepare('UPDATE atelier_signature_looks SET active = ? WHERE slug = ?').run(
    active ? 1 : 0,
    slug
  )
}

function generateShortDesignCode(): string {
  return `AT-${crypto.randomBytes(3).toString('hex').toUpperCase()}`
}

export function saveAtelierDesign(input: {
  title: string
  design: SuitDesignState
  priceInr: number
  priceAed: number
  snapshotSvg: string
  clientName?: string | null
  clientEmail?: string | null
  clientPhone?: string | null
}): SavedDesignRecord {
  ensureAtelierSchema()
  const db = getDb()
  const now = new Date().toISOString()

  let designCode = generateShortDesignCode()
  for (let i = 0; i < 4; i++) {
    const exists = db
      .prepare('SELECT id FROM saved_designs WHERE design_code = ?')
      .get(designCode)
    if (!exists) break
    designCode = generateShortDesignCode()
  }

  const res = db
    .prepare(`
      INSERT INTO saved_designs (
        design_code, title, design_json, price_inr, price_aed,
        snapshot_svg, client_name, client_email, client_phone, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `)
    .run(
      designCode,
      input.title,
      JSON.stringify(input.design),
      input.priceInr,
      input.priceAed,
      input.snapshotSvg,
      input.clientName || null,
      input.clientEmail || null,
      input.clientPhone || null,
      now,
      now
    )

  const row = db
    .prepare('SELECT * FROM saved_designs WHERE id = ?')
    .get(Number(res.lastInsertRowid)) as Record<string, unknown>

  return mapSavedDesign(row)
}

export function getSavedDesignByCode(code: string): SavedDesignRecord | null {
  ensureAtelierSchema()
  const db = getDb()
  const row = db
    .prepare('SELECT * FROM saved_designs WHERE design_code = ?')
    .get(code.toUpperCase()) as Record<string, unknown> | undefined
  return row ? mapSavedDesign(row) : null
}

export function listSavedDesigns(): SavedDesignRecord[] {
  ensureAtelierSchema()
  const db = getDb()
  const rows = db
    .prepare('SELECT * FROM saved_designs ORDER BY created_at DESC LIMIT 100')
    .all() as Record<string, unknown>[]
  return rows.map(mapSavedDesign)
}

function mapSavedDesign(row: Record<string, unknown>): SavedDesignRecord {
  return {
    id: Number(row.id),
    designCode: String(row.design_code),
    title: String(row.title),
    design: JSON.parse(String(row.design_json)) as SuitDesignState,
    priceInr: Number(row.price_inr),
    priceAed: Number(row.price_aed),
    snapshotSvg: String(row.snapshot_svg || ''),
    clientName: row.client_name ? String(row.client_name) : null,
    clientEmail: row.client_email ? String(row.client_email) : null,
    clientPhone: row.client_phone ? String(row.client_phone) : null,
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at),
  }
}

function generateCustomRequestCode(): string {
  const now = new Date()
  const ym = `${now.getUTCFullYear()}${String(now.getUTCMonth() + 1).padStart(2, '0')}`
  const rand = crypto.randomBytes(2).toString('hex').toUpperCase()
  return `REQ-CUS-${ym}-${rand}`
}

export function createAtelierOrder(input: {
  designCode?: string | null
  leadCode?: string | null
  design: SuitDesignState
  snapshotSvg: string
  orderType: 'cart_order' | 'quote_request' | 'fitting_booking'
  fitMethod: string
  location: 'Dubai' | 'Delhi'
  clientName: string
  clientPhone: string
  clientEmail: string
  notes?: string
  totalInr: number
  totalAed: number
  currency: CurrencyCode
}): AtelierOrderRecord {
  ensureAtelierSchema()
  const db = getDb()
  const now = new Date().toISOString()
  let orderCode = generateCustomRequestCode()
  for (let i = 0; i < 4; i++) {
    const exists = db.prepare('SELECT id FROM atelier_orders WHERE order_code = ?').get(orderCode)
    if (!exists) break
    orderCode = generateCustomRequestCode()
  }

  const res = db
    .prepare(`
      INSERT INTO atelier_orders (
        order_code, design_code, lead_code, design_json, snapshot_svg, order_type, fit_method,
        location, client_name, client_phone, client_email, notes,
        total_inr, total_aed, currency, status, verified_payment_status, updated_at, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Pending Confirmation Call', 'Unpaid', ?, ?)
    `)
    .run(
      orderCode,
      input.designCode || null,
      input.leadCode || null,
      JSON.stringify(input.design),
      input.snapshotSvg,
      input.orderType,
      input.fitMethod,
      input.location,
      input.clientName,
      input.clientPhone,
      input.clientEmail,
      input.notes || '',
      input.totalInr,
      input.totalAed,
      input.currency,
      now,
      now
    )

  const row = db
    .prepare('SELECT * FROM atelier_orders WHERE id = ?')
    .get(Number(res.lastInsertRowid)) as Record<string, unknown>

  return mapOrderRow(row)
}

export function getAtelierOrderById(id: number): AtelierOrderRecord | null {
  ensureAtelierSchema()
  const db = getDb()
  const row = db
    .prepare('SELECT * FROM atelier_orders WHERE id = ?')
    .get(id) as Record<string, unknown> | undefined
  return row ? mapOrderRow(row) : null
}

export function listAtelierOrders(): AtelierOrderRecord[] {
  ensureAtelierSchema()
  const db = getDb()
  const rows = db
    .prepare('SELECT * FROM atelier_orders ORDER BY created_at DESC LIMIT 100')
    .all() as Record<string, unknown>[]
  return rows.map(mapOrderRow)
}

export function updateAtelierOrder(
  id: number,
  updates: {
    status?: AtelierRequestStatus
    verifiedPaymentStatus?: PaymentStatus
    invoiceNumber?: string | null
    invoiceIssuedAt?: string | null
    notes?: string
  }
): AtelierOrderRecord | null {
  ensureAtelierSchema()
  const db = getDb()
  const existing = db
    .prepare('SELECT * FROM atelier_orders WHERE id = ?')
    .get(id) as Record<string, unknown> | undefined
  if (!existing) return null

  const nextStatus =
    updates.status && ATELIER_REQUEST_STATUSES.includes(updates.status)
      ? updates.status
      : normalizeAtelierStatus(existing.status)
  const nextPay =
    updates.verifiedPaymentStatus && PAYMENT_STATUSES.includes(updates.verifiedPaymentStatus)
      ? updates.verifiedPaymentStatus
      : String(existing.verified_payment_status || 'Unpaid')
  const nextInvoice =
    updates.invoiceNumber !== undefined
      ? updates.invoiceNumber
      : existing.invoice_number
        ? String(existing.invoice_number)
        : null
  const nextIssued =
    updates.invoiceIssuedAt !== undefined
      ? updates.invoiceIssuedAt
      : existing.invoice_issued_at
        ? String(existing.invoice_issued_at)
        : null
  const nextNotes =
    typeof updates.notes === 'string' ? updates.notes : String(existing.notes || '')
  const now = new Date().toISOString()

  db.prepare(`
    UPDATE atelier_orders
    SET status = ?, verified_payment_status = ?, invoice_number = ?, invoice_issued_at = ?, notes = ?, updated_at = ?
    WHERE id = ?
  `).run(nextStatus, nextPay, nextInvoice, nextIssued, nextNotes, now, id)

  const row = db
    .prepare('SELECT * FROM atelier_orders WHERE id = ?')
    .get(id) as Record<string, unknown>
  return mapOrderRow(row)
}

function normalizeAtelierStatus(raw: unknown): AtelierRequestStatus {
  if (!raw || raw === 'Pending Verification') return 'Pending Confirmation Call'
  if (ATELIER_REQUEST_STATUSES.includes(raw as AtelierRequestStatus)) {
    return raw as AtelierRequestStatus
  }
  return 'Pending Confirmation Call'
}

function mapOrderRow(row: Record<string, unknown>): AtelierOrderRecord {
  return {
    id: Number(row.id),
    orderCode: String(row.order_code),
    designCode: row.design_code ? String(row.design_code) : null,
    leadCode: row.lead_code ? String(row.lead_code) : null,
    design: JSON.parse(String(row.design_json)) as SuitDesignState,
    snapshotSvg: String(row.snapshot_svg || ''),
    orderType: row.order_type as AtelierOrderRecord['orderType'],
    fitMethod: String(row.fit_method),
    location: row.location === 'Delhi' ? 'Delhi' : 'Dubai',
    clientName: String(row.client_name),
    clientPhone: String(row.client_phone),
    clientEmail: String(row.client_email),
    notes: String(row.notes || ''),
    totalInr: Number(row.total_inr),
    totalAed: Number(row.total_aed),
    currency: row.currency === 'AED' ? 'AED' : 'INR',
    status: normalizeAtelierStatus(row.status),
    verifiedPaymentStatus: String(row.verified_payment_status || 'Unpaid'),
    invoiceNumber: row.invoice_number ? String(row.invoice_number) : null,
    invoiceIssuedAt: row.invoice_issued_at ? String(row.invoice_issued_at) : null,
    updatedAt: row.updated_at ? String(row.updated_at) : String(row.created_at),
    createdAt: String(row.created_at),
  }
}

export function savedDesignToSheetRow(saved: SavedDesignRecord): Record<string, string | number | null> {
  return {
    id: saved.id,
    designCode: saved.designCode,
    createdAt: saved.createdAt,
    updatedAt: saved.updatedAt,
    title: saved.title,
    priceInr: saved.priceInr,
    priceAed: saved.priceAed,
    clientName: saved.clientName || '',
    clientEmail: saved.clientEmail || '',
    clientPhone: saved.clientPhone || '',
    designJson: JSON.stringify(saved.design),
  }
}

export function sheetRowToSavedDesign(row: Record<string, unknown>, fallbackId = 1): SavedDesignRecord | null {
  try {
    const design = JSON.parse(String(row.designJson || '{}')) as SuitDesignState
    const fabrics = listAtelierFabrics(false)
    const fab = fabrics.find((f) => f.id === design.fabricId)
    return {
      id: Number(row.id) || fallbackId,
      designCode: String(row.designCode || ''),
      title: String(row.title || 'Custom Suit Specification'),
      design,
      priceInr: Number(row.priceInr || 0),
      priceAed: Number(row.priceAed || 0),
      snapshotSvg: generateSuitSnapshotSvg(design, fab),
      clientName: row.clientName ? String(row.clientName) : null,
      clientEmail: row.clientEmail ? String(row.clientEmail) : null,
      clientPhone: row.clientPhone ? String(row.clientPhone) : null,
      createdAt: String(row.createdAt || new Date().toISOString()),
      updatedAt: String(row.updatedAt || new Date().toISOString()),
    }
  } catch {
    return null
  }
}

export function atelierOrderToSheetRow(ord: AtelierOrderRecord): Record<string, string | number | null> {
  return {
    id: ord.id,
    requestId: ord.orderCode,
    designCode: ord.designCode || '',
    leadCode: ord.leadCode || '',
    createdAt: ord.createdAt,
    updatedAt: ord.updatedAt || ord.createdAt,
    orderType: ord.orderType,
    fitMethod: ord.fitMethod,
    location: ord.location,
    customerName: ord.clientName,
    customerPhone: ord.clientPhone,
    customerEmail: ord.clientEmail,
    summary: `${ord.design.garment} | ${ord.design.fabricId} | ${ord.design.style.breasted} ${ord.design.style.lapelType}`,
    designJson: JSON.stringify(ord.design),
    totalInr: ord.totalInr,
    totalAed: ord.totalAed,
    currency: ord.currency,
    status: ord.status,
    verifiedPaymentStatus: ord.verifiedPaymentStatus,
    invoiceNumber: ord.invoiceNumber || '',
    invoiceIssuedAt: ord.invoiceIssuedAt || '',
    notes: ord.notes,
  }
}

export function sheetRowToAtelierOrder(row: Record<string, unknown>, fallbackId: number): AtelierOrderRecord | null {
  try {
    const design = JSON.parse(String(row.designJson || '{}')) as SuitDesignState
    const fabrics = listAtelierFabrics(false)
    const fab = fabrics.find((f) => f.id === design.fabricId)
    const orderTypeRaw = String(row.orderType || 'cart_order')
    const orderType: AtelierOrderRecord['orderType'] =
      orderTypeRaw === 'quote_request' || orderTypeRaw === 'fitting_booking'
        ? orderTypeRaw
        : 'cart_order'
    return {
      id: Number(row.id) || fallbackId,
      orderCode: String(row.requestId || row.orderCode || `REQ-CUS-${fallbackId}`),
      designCode: row.designCode ? String(row.designCode) : null,
      leadCode: row.leadCode ? String(row.leadCode) : null,
      design,
      snapshotSvg: generateSuitSnapshotSvg(design, fab),
      orderType,
      fitMethod: String(row.fitMethod || design.fitMethod || 'book-fitting'),
      location: row.location === 'Delhi' ? 'Delhi' : 'Dubai',
      clientName: String(row.customerName || row.clientName || ''),
      clientPhone: String(row.customerPhone || row.clientPhone || ''),
      clientEmail: String(row.customerEmail || row.clientEmail || ''),
      notes: String(row.notes || ''),
      totalInr: Number(row.totalInr || 0),
      totalAed: Number(row.totalAed || 0),
      currency: row.currency === 'AED' ? 'AED' : 'INR',
      status: normalizeAtelierStatus(row.status),
      verifiedPaymentStatus: String(row.verifiedPaymentStatus || 'Unpaid'),
      invoiceNumber: row.invoiceNumber ? String(row.invoiceNumber) : null,
      invoiceIssuedAt: row.invoiceIssuedAt ? String(row.invoiceIssuedAt) : null,
      updatedAt: String(row.updatedAt || row.createdAt || new Date().toISOString()),
      createdAt: String(row.createdAt || new Date().toISOString()),
    }
  } catch {
    return null
  }
}

export function recordAtelierEvent(input: {
  eventName: string
  designCode?: string | null
  location?: string | null
  utmSource?: string | null
  utmCampaign?: string | null
}) {
  ensureAtelierSchema()
  const db = getDb()
  db.prepare(`
    INSERT INTO atelier_events (event_name, design_code, location, utm_source, utm_campaign, created_at)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(
    input.eventName,
    input.designCode || null,
    input.location || null,
    input.utmSource || null,
    input.utmCampaign || null,
    new Date().toISOString()
  )
}

export function getAtelierEventCounts(): Record<string, number> {
  ensureAtelierSchema()
  const db = getDb()
  const rows = db
    .prepare('SELECT event_name, COUNT(*) as cnt FROM atelier_events GROUP BY event_name')
    .all() as Array<{ event_name: string; cnt: number }>
  const out: Record<string, number> = {}
  for (const r of rows) {
    out[r.event_name] = Number(r.cnt)
  }
  return out
}
