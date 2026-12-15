import { getDb } from './db'
import { SEED_RACK_LOOKS } from './rack-seed'
import type {
  RackComponentItem,
  RackHotspot,
  RackLook,
  RackOccasion,
  RackPairOption,
} from './rack-types'
import type { SuitDesignState } from './atelier-types'

let rackInitialized = false

function ensureRackSchema() {
  if (rackInitialized) return
  const db = getDb()

  db.exec(`
    CREATE TABLE IF NOT EXISTS rack_looks (
      id TEXT PRIMARY KEY,
      number TEXT NOT NULL DEFAULT '01',
      slug TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      tagline TEXT NOT NULL,
      fabric_summary TEXT NOT NULL,
      occasions_json TEXT NOT NULL,
      image_url TEXT NOT NULL,
      asset_status TEXT NOT NULL,
      depth_layer TEXT NOT NULL DEFAULT 'mid',
      vanshika_note TEXT NOT NULL,
      hotspots_json TEXT NOT NULL,
      components_json TEXT NOT NULL,
      pair_options_json TEXT NOT NULL,
      customise_design_json TEXT NOT NULL,
      in_stock INTEGER NOT NULL DEFAULT 1,
      featured INTEGER NOT NULL DEFAULT 1,
      active INTEGER NOT NULL DEFAULT 1,
      sort_order INTEGER NOT NULL DEFAULT 0,
      seo_title TEXT NOT NULL,
      seo_description TEXT NOT NULL
    );
  `)

  const cols = db.prepare('PRAGMA table_info(rack_looks)').all() as Array<{ name: string }>
  if (!cols.some((c) => c.name === 'number')) {
    db.exec("ALTER TABLE rack_looks ADD COLUMN number TEXT NOT NULL DEFAULT '01';")
  }

  // Seed or refresh sample looks if unseeded, mismatched, or using older look/tie/image set
  const existingRows = db
    .prepare('SELECT id, slug, image_url, components_json FROM rack_looks')
    .all() as { id: string; slug: string; image_url: string; components_json: string }[]
  const firstRow = existingRows.find((r) => r.id === 'look-01')
  const needsReseed =
    !firstRow ||
    firstRow.image_url !== SEED_RACK_LOOKS[0].imageUrl ||
    firstRow.slug !== SEED_RACK_LOOKS[0].slug ||
    existingRows.length !== SEED_RACK_LOOKS.length ||
    existingRows.some(
      (r) =>
        r.components_json.includes('/images/models/') ||
        r.components_json.includes('"Accessory"') ||
        r.components_json.includes('Silk Tie')
    )

  if (needsReseed) {
    db.exec('DELETE FROM rack_looks;')
    const stmt = db.prepare(`
      INSERT INTO rack_looks (
        id, number, slug, name, tagline, fabric_summary, occasions_json, image_url, asset_status,
        depth_layer, vanshika_note, hotspots_json, components_json, pair_options_json,
        customise_design_json, in_stock, featured, active, sort_order, seo_title, seo_description
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `)
    for (const look of SEED_RACK_LOOKS) {
      stmt.run(
        look.id,
        look.number,
        look.slug,
        look.name,
        look.tagline,
        look.fabricSummary,
        JSON.stringify(look.occasions),
        look.imageUrl,
        look.assetStatus,
        look.depthLayer,
        look.vanshikaNote,
        JSON.stringify(look.hotspots),
        JSON.stringify(look.components),
        JSON.stringify(look.pairOptions),
        JSON.stringify(look.customiseDesign),
        look.inStock ? 1 : 0,
        look.featured ? 1 : 0,
        look.active ? 1 : 0,
        look.sortOrder,
        look.seoTitle,
        look.seoDescription
      )
    }
  }

  rackInitialized = true
}

function mapRackRow(r: Record<string, unknown>): RackLook {
  return {
    id: String(r.id),
    number: String(r.number || String(Number(r.sort_order || 1)).padStart(2, '0')),
    slug: String(r.slug),
    name: String(r.name),
    tagline: String(r.tagline),
    fabricSummary: String(r.fabric_summary),
    occasions: JSON.parse(String(r.occasions_json)) as RackOccasion[],
    imageUrl: String(r.image_url),
    assetStatus: String(r.asset_status),
    depthLayer: (r.depth_layer as RackLook['depthLayer']) || 'mid',
    vanshikaNote: String(r.vanshika_note),
    hotspots: JSON.parse(String(r.hotspots_json)) as RackHotspot[],
    components: JSON.parse(String(r.components_json)) as RackComponentItem[],
    pairOptions: JSON.parse(String(r.pair_options_json)) as RackPairOption[],
    customiseDesign: JSON.parse(String(r.customise_design_json)) as SuitDesignState,
    inStock: Boolean(r.in_stock),
    featured: Boolean(r.featured),
    active: Boolean(r.active),
    sortOrder: Number(r.sort_order),
    seoTitle: String(r.seo_title),
    seoDescription: String(r.seo_description),
  }
}

export function listRackLooks(includeInactive = false): RackLook[] {
  ensureRackSchema()
  const db = getDb()
  const sql = includeInactive
    ? 'SELECT * FROM rack_looks ORDER BY sort_order ASC'
    : 'SELECT * FROM rack_looks WHERE active = 1 ORDER BY sort_order ASC'
  const rows = db.prepare(sql).all() as Record<string, unknown>[]
  return rows.map(mapRackRow)
}

export function getRackLookBySlug(slug: string): RackLook | null {
  ensureRackSchema()
  const db = getDb()
  const row = db
    .prepare('SELECT * FROM rack_looks WHERE slug = ?')
    .get(slug) as Record<string, unknown> | undefined
  return row ? mapRackRow(row) : null
}

export function updateRackLook(
  id: string,
  updates: {
    name?: string
    tagline?: string
    vanshikaNote?: string
    sortOrder?: number
    featured?: boolean
    active?: boolean
    inStock?: boolean
  }
): RackLook | null {
  ensureRackSchema()
  const db = getDb()
  const existing = db
    .prepare('SELECT * FROM rack_looks WHERE id = ?')
    .get(id) as Record<string, unknown> | undefined
  if (!existing) return null

  db.prepare(`
    UPDATE rack_looks
    SET name = ?, tagline = ?, vanshika_note = ?, sort_order = ?, featured = ?, active = ?, in_stock = ?
    WHERE id = ?
  `).run(
    updates.name ?? String(existing.name),
    updates.tagline ?? String(existing.tagline),
    updates.vanshikaNote ?? String(existing.vanshika_note),
    updates.sortOrder ?? Number(existing.sort_order),
    updates.featured !== undefined ? (updates.featured ? 1 : 0) : Number(existing.featured),
    updates.active !== undefined ? (updates.active ? 1 : 0) : Number(existing.active),
    updates.inStock !== undefined ? (updates.inStock ? 1 : 0) : Number(existing.in_stock),
    id
  )

  const row = db
    .prepare('SELECT * FROM rack_looks WHERE id = ?')
    .get(id) as Record<string, unknown>
  return mapRackRow(row)
}
