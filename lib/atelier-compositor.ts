/**
 * Atelier model compositor — unified single-body, Z-ordered canvas pipeline.
 *
 * One master human (head / neck & chest skin / hands) is preserved without tinting.
 * Every garment is rendered procedurally from aligned 524x1360 grayscale shading maps
 * (folds, creases, lapel highlights) multiplied with procedural cloth weaves + procedural
 * tailoring details (trouser pleats/turn-up cuffs, hip pockets, lapels, buttons, hardware):
 *
 *   Z0  trousers        (extends under the jacket skirt; pleats & 4.5cm turn-up cuffs in cloth)
 *   Z1  neck & chest    (natural skin visible above closed collar V or inside open collar)
 *   Z2  shirt + cuffs   (open or closed collar)
 *   Z3  necktie / bow
 *   Z4  jacket shell    (+ waistcoat on 3pc; procedural lapels & healed/redrawn hip pockets)
 *   Z5  hardware        (buttons per stance, slanted pocket square, French/barrel cufflinks)
 *   Z6  head + hands    (master anatomy, always pixel-identical on top)
 *
 * Assets live in /public/images/atelier-tryon/compose/.
 * This module is browser-only: call it from effects / event handlers, never during SSR.
 */

export type CompositeCut = 'db' | 'sb' | '3pc' | 'blz' | 'tux' | 'shirt'

export type ButtonStance = '1-btn' | '2-btn' | '3-btn' | '4x2-db' | '6x2-db'
export type LapelType = 'notch' | 'peak' | 'shawl'
export type LapelWidth = 'narrow' | 'classic' | 'wide'
export type JacketPocketStyle = 'flap' | 'jetted' | 'patch' | 'ticket'
export type TrouserPleatStyle = 'flat-front' | 'single-pleat' | 'double-pleat'
export type TrouserCuffStyle = 'plain-hem' | 'turn-up-4cm'
export type ShirtCollarStyle = 'spread' | 'cutaway' | 'mandarin' | 'button-down'
export type ShirtPocketStyle = 'none' | 'rounded' | 'flap'
export type ShirtCuffStyle = 'barrel' | 'french'

export type WeaveKind =
  | 'solid'
  | 'pinstripe'
  | 'chalkstripe'
  | 'herringbone'
  | 'houndstooth'
  | 'prince-of-wales'
  | 'windowpane'
  | 'birdseye'
  | 'sharkskin'

export type MaterialKind =
  | 'wool'
  | 'wool-silk'
  | 'flannel'
  | 'linen'
  | 'cashmere'
  | 'velvet'
  | 'barathea'

export interface ClothSpec {
  weave: WeaveKind
  material: MaterialKind
  primary: string
  secondary: string
}

export type ShirtWeave = 'poplin' | 'twill' | 'herringbone' | 'silk'
export type TieWeave = 'grenadine' | 'knit' | 'jacquard' | 'matte' | 'club' | 'grosgrain'
export type ButtonMaterial = 'horn-dark' | 'corozo-brown' | 'mother-of-pearl' | 'brushed-brass'
export type CuffLinkKind = 'none' | 'gold-bars' | 'onyx-oval' | 'pearl-cushion'

export interface CompositeSpec {
  cut: CompositeCut
  jacket: ClothSpec
  /** null = trousers cut from the jacket bolt */
  trousers: ClothSpec | null
  shirt: { hex: string; weave: ShirtWeave }
  shirtCollar?: ShirtCollarStyle
  shirtPocket?: ShirtPocketStyle
  shirtCuff?: ShirtCuffStyle
  tie: { hex: string; weave: TieWeave; bow: boolean } | null
  closedCollar: boolean
  lapelType: LapelType
  lapelWidth: LapelWidth
  pockets: JacketPocketStyle
  trouserPleats: TrouserPleatStyle
  trouserCuff: TrouserCuffStyle
  cuffLinks: CuffLinkKind
  pocketSquare: { hex: string; border: string | null } | null
  buttons: ButtonMaterial
  buttonStance?: ButtonStance
}

export const COMPOSE_W = 524
export const COMPOSE_H = 1360
const BASE = '/images/atelier-tryon/compose/'

/* ------------------------------------------------------------------ */
/* asset loading                                                       */
/* ------------------------------------------------------------------ */

const imgCache = new Map<string, Promise<HTMLImageElement>>()
const dataCache = new Map<string, Promise<ImageData>>()

function loadImg(file: string): Promise<HTMLImageElement> {
  let p = imgCache.get(file)
  if (!p) {
    p = new Promise<HTMLImageElement>((resolve, reject) => {
      const im = new Image()
      im.decoding = 'async'
      im.onload = () => resolve(im)
      im.onerror = () => reject(new Error(`atelier compositor: failed to load ${file}`))
      im.src = BASE + file
    })
    imgCache.set(file, p)
  }
  return p
}

function loadData(file: string): Promise<ImageData> {
  let p = dataCache.get(file)
  if (!p) {
    p = loadImg(file).then((im) => {
      const c = document.createElement('canvas')
      c.width = im.naturalWidth
      c.height = im.naturalHeight
      const ctx = c.getContext('2d', { willReadFrequently: true })
      if (!ctx) throw new Error('atelier compositor: 2D context unavailable')
      ctx.drawImage(im, 0, 0)
      return ctx.getImageData(0, 0, c.width, c.height)
    })
    dataCache.set(file, p)
  }
  return p
}

/** Vertical offsets of the cropped master layers (see compose/manifest.json). */
const CROP_Y = {
  head: 0,
  'skin-chest': 244,
  hands: 796,
  'tie-long': 292,
  'tie-bow': 282,
} as const

/* ------------------------------------------------------------------ */
/* colour & geometry helpers                                           */
/* ------------------------------------------------------------------ */

type RGB = [number, number, number]

function hexToRgb(hex: string): RGB {
  const h = hex.replace('#', '')
  const f = h.length === 3 ? h.split('').map((c) => c + c).join('') : h
  const n = parseInt(f, 16)
  if (Number.isNaN(n)) return [128, 128, 128]
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}
const mixRgb = (a: RGB, b: RGB, t: number): RGB => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
  a[2] + (b[2] - a[2]) * t,
]
const clamp = (v: number, lo: number, hi: number) => (v < lo ? lo : v > hi ? hi : v)
const smoothstep = (a: number, b: number, x: number) => {
  const t = clamp((x - a) / (b - a), 0, 1)
  return t * t * (3 - 2 * t)
}

function hash2(x: number, y: number): number {
  let h = (x * 374761393 + y * 668265263) | 0
  h = (h ^ (h >>> 13)) * 1274126177
  h = h ^ (h >>> 16)
  return ((h >>> 0) % 65536) / 65536
}
function vnoise(x: number, y: number): number {
  const xi = Math.floor(x)
  const yi = Math.floor(y)
  const xf = x - xi
  const yf = y - yi
  const u = xf * xf * (3 - 2 * xf)
  const v = yf * yf * (3 - 2 * yf)
  const a = hash2(xi, yi)
  const b = hash2(xi + 1, yi)
  const c = hash2(xi, yi + 1)
  const d = hash2(xi + 1, yi + 1)
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v
}

function pointInPoly(px: number, py: number, poly: Array<[number, number]>): boolean {
  let inside = false
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const xi = poly[i][0]
    const yi = poly[i][1]
    const xj = poly[j][0]
    const yj = poly[j][1]
    if (yi > py !== yj > py && px < ((xj - xi) * (py - yi)) / (yj - yi) + xi) {
      inside = !inside
    }
  }
  return inside
}

function distToSeg(px: number, py: number, ax: number, ay: number, bx: number, by: number): number {
  const vx = bx - ax
  const vy = by - ay
  const wx = px - ax
  const wy = py - ay
  const len2 = vx * vx + vy * vy
  const t = len2 > 0 ? clamp((wx * vx + wy * vy) / len2, 0, 1) : 0
  const dx = px - (ax + t * vx)
  const dy = py - (ay + t * vy)
  return Math.hypot(dx, dy)
}

function distToPolyEdge(px: number, py: number, poly: Array<[number, number]>): number {
  let best = 1e9
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const d = distToSeg(px, py, poly[j][0], poly[j][1], poly[i][0], poly[i][1])
    if (d < best) best = d
  }
  return best
}

/* ------------------------------------------------------------------ */
/* procedural cloth                                                    */
/* ------------------------------------------------------------------ */

interface MaterialLook {
  spec: number
  specTint: number
  grain: number
  gamma: number
}
const MATERIAL: Record<MaterialKind, MaterialLook> = {
  wool: { spec: 0.045, specTint: 0.2, grain: 0.05, gamma: 1.0 },
  flannel: { spec: 0.02, specTint: 0.1, grain: 0.085, gamma: 1.0 },
  'wool-silk': { spec: 0.11, specTint: 0.42, grain: 0.04, gamma: 1.04 },
  linen: { spec: 0.015, specTint: 0.1, grain: 0.08, gamma: 0.96 },
  cashmere: { spec: 0.04, specTint: 0.25, grain: 0.05, gamma: 0.96 },
  barathea: { spec: 0.085, specTint: 0.28, grain: 0.045, gamma: 1.08 },
  velvet: { spec: 0.2, specTint: 0.65, grain: 0.055, gamma: 1.32 },
}

export function weaveFromPattern(pattern: string): WeaveKind {
  const p = pattern.toLowerCase()
  if (p.includes('pinstripe')) return 'pinstripe'
  if (p.includes('chalk')) return 'chalkstripe'
  if (p.includes('herringbone')) return 'herringbone'
  if (p.includes('houndstooth')) return 'houndstooth'
  if (p.includes('prince') || p.includes('check')) return 'prince-of-wales'
  if (p.includes('windowpane')) return 'windowpane'
  if (p.includes('birdseye')) return 'birdseye'
  if (p.includes('sharkskin')) return 'sharkskin'
  return 'solid'
}

export function materialFromFabric(id: string, material: string): MaterialKind {
  const m = material.toLowerCase()
  if (id.includes('barathea')) return 'barathea'
  if (m.includes('velvet')) return 'velvet'
  if (m.includes('linen')) return 'linen'
  if (m.includes('cashmere')) return 'cashmere'
  if (m.includes('silk')) return 'wool-silk'
  if (m.includes('flannel')) return 'flannel'
  return 'wool'
}

interface Cloth {
  shade: (x: number, y: number, sh: number, out: RGB) => void
}

function makeCloth(spec: ClothSpec): Cloth {
  const P = hexToRgb(spec.primary)
  const S = hexToRgb(spec.secondary)
  const look = MATERIAL[spec.material]
  const lum = (P[0] * 0.299 + P[1] * 0.587 + P[2] * 0.114) / 255
  const lighter = mixRgb(P, [255, 255, 255], 0.22)
  const darker = mixRgb(P, [0, 0, 0], 0.22)
  const maxSh = lum > 0.72 ? 1.15 : spec.material === 'velvet' ? 1.46 : 1.82

  let t = 0
  let tone = 0
  const weave = (x: number, y: number, sh: number) => {
    t = 0
    tone = 0
    const xw = x + (sh - 1) * 5
    const yw = y + (sh - 1) * 3
    switch (spec.weave) {
      case 'pinstripe': {
        const u = ((xw % 10) + 10) % 10
        t = 0.72 * (1 - smoothstep(0.35, 1.15, Math.abs(u - 5)))
        break
      }
      case 'chalkstripe': {
        const u = ((xw % 15) + 15) % 15
        const edge = 1 - smoothstep(0.7, 1.9, Math.abs(u - 7.5))
        const dry = 0.55 + 0.45 * vnoise(x * 0.9, y * 0.18)
        t = 0.74 * edge * dry
        break
      }
      case 'herringbone': {
        const u = (((x / 6) % 2) + 2) % 2
        const zig = u < 1 ? u : 2 - u
        const v = yw + zig * 6
        const band = Math.floor(v / 3.2) & 1
        tone = band ? 0.07 : -0.07
        t = band ? 0.25 : 0
        break
      }
      case 'houndstooth': {
        const xi = Math.floor(x / 1.5)
        const yi = Math.floor(y / 1.5)
        const wp = (xi & 7) < 4
        const wf = (yi & 7) < 4
        const warp = ((xi + yi) & 3) < 2
        const dark = warp ? wp : wf
        t = dark ? 0.0 : 0.8
        break
      }
      case 'prince-of-wales': {
        const xi = Math.floor(x / 1.25)
        const yi = Math.floor(y / 1.25)
        const wp = (xi & 7) < 4
        const wf = (yi & 7) < 4
        const warp = ((xi + yi) & 3) < 2
        const dark = warp ? wp : wf
        tone = dark ? -0.1 : 0.12
        const ux = ((xw % 46) + 46) % 46
        const uy = ((yw % 46) + 46) % 46
        const lx = 1 - smoothstep(0.5, 1.3, Math.min(ux, Math.abs(ux - 6)))
        const ly = 1 - smoothstep(0.5, 1.3, Math.min(uy, Math.abs(uy - 6)))
        t = 0.62 * Math.max(lx, ly)
        break
      }
      case 'windowpane': {
        const ux = ((xw % 36) + 36) % 36
        const uy = ((yw % 36) + 36) % 36
        const lx = 1 - smoothstep(0.35, 1.15, Math.min(ux, 36 - ux))
        const ly = 1 - smoothstep(0.35, 1.15, Math.min(uy, 36 - uy))
        t = 0.6 * Math.max(lx, ly)
        tone = (vnoise(x * 0.5, y * 0.5) - 0.5) * 0.06
        break
      }
      case 'birdseye': {
        const a = (Math.floor(x) & 3) === 2 && (Math.floor(y) & 3) === 0
        const b = (Math.floor(x) & 3) === 0 && (Math.floor(y) & 3) === 2
        t = a || b ? 0.66 : 0
        tone = (vnoise(x * 0.7, y * 0.7) - 0.5) * 0.05
        break
      }
      case 'sharkskin': {
        const step = ((Math.floor(x) + Math.floor(y) * 2) & 3) === 0
        const alt = ((Math.floor(x) - Math.floor(y)) & 1) === 0
        t = step ? 0.42 : alt ? 0.18 : 0.0
        tone = (vnoise(x * 0.6, y * 0.6) - 0.5) * 0.04
        break
      }
      default:
        break
    }
  }

  const grainAmp = look.grain
  return {
    shade(x, y, sh, out) {
      weave(x, y, sh)
      let r = P[0]
      let g = P[1]
      let b = P[2]
      if (tone !== 0) {
        const m = tone > 0 ? lighter : darker
        const k = Math.abs(tone) * 3.2
        r += (m[0] - r) * k
        g += (m[1] - g) * k
        b += (m[2] - b) * k
      }
      if (t > 0) {
        const tt = t
        r += (S[0] - r) * tt
        g += (S[1] - g) * tt
        b += (S[2] - b) * tt
      }
      let n: number
      if (spec.material === 'linen') {
        const slubH = vnoise(x * 0.08, y * 1.6)
        const slubV = vnoise(x * 1.4, y * 0.07)
        n = (slubH - 0.5) * 0.9 + (slubV - 0.5) * 0.7 + (hash2(x, y) - 0.5) * 0.5
      } else if (spec.material === 'velvet') {
        n = (vnoise(x * 0.55, y * 0.55) - 0.5) * 0.9 + (hash2(x, y) - 0.5) * 0.6
      } else if (spec.material === 'barathea') {
        n = (((x + y) & 1) === 0 ? 0.35 : -0.35) + (hash2(x, y) - 0.5) * 0.5
      } else if (spec.material === 'flannel') {
        n = (vnoise(x * 0.7, y * 0.7) - 0.5) * 1.1 + (hash2(x, y) - 0.5) * 0.7
      } else {
        const tw = Math.sin((x + y) * 1.35) * 0.35
        n = tw + (hash2(x, y) - 0.5) * 0.7
      }
      const grain = 1 + n * grainAmp
      const clampedSh = Math.min(sh < 0.05 ? 0.05 : sh, maxSh)
      const sg = Math.pow(clampedSh, look.gamma)
      const hi = sh > 1.12 ? Math.min(sh - 1.12, spec.material === 'velvet' ? 0.42 : 0.75) : 0
      const spec_ = look.spec * 255 * (hi * hi * 1.6 + hi * 0.45)
      const tint = look.specTint
      const lift = lum < 0.18 ? (0.18 - lum) * 50 * (clampedSh - 0.9) : 0
      out[0] = r * grain * sg + spec_ * (1 - tint + (S[0] / 255) * tint) + lift
      out[1] = g * grain * sg + spec_ * (1 - tint + (S[1] / 255) * tint) + lift
      out[2] = b * grain * sg + spec_ * (1 - tint + (S[2] / 255) * tint) + lift
    },
  }
}

/* ------------------------------------------------------------------ */
/* Z0: Trouser procedural tailoring (pleats + 4.5cm turn-up cuffs)     */
/* ------------------------------------------------------------------ */

function shadeTrouserModifiers(
  x: number,
  y: number,
  sh: number,
  pleats: TrouserPleatStyle,
  cuff: TrouserCuffStyle
): number {
  let s = sh

  // 1. Waist/thigh pleats + pressed leg crease (visible in open jacket front & down upper thighs)
  if (y >= 690 && y <= 1120) {
    const isLeft = x < 262
    const t = clamp((y - 700) / 260, 0, 1)
    // Leg crease centerline moves slightly outward from waist (~212/312) to knee (~192/332)
    const cx1 = isLeft ? 214 - t * 20 : 310 + t * 20
    const fade1 = 1 - smoothstep(280, 420, y - 700)

    if (pleats === 'single-pleat' || pleats === 'double-pleat') {
      const d1 = Math.abs(x - cx1)
      const trough1 = Math.exp(-(d1 * d1) / 3.2) * 0.2 * fade1
      const ridge1 = Math.exp(-((d1 - 3.0) * (d1 - 3.0)) / 2.2) * 0.11 * fade1
      s *= 1 - trough1 + ridge1
    }

    if (pleats === 'double-pleat' && y <= 875) {
      const t2 = clamp((y - 700) / 170, 0, 1)
      const cx2 = isLeft ? 198 - t2 * 14 : 326 + t2 * 14
      const fade2 = 1 - smoothstep(95, 175, y - 700)
      const d2 = Math.abs(x - cx2)
      const trough2 = Math.exp(-(d2 * d2) / 2.8) * 0.18 * fade2
      const ridge2 = Math.exp(-((d2 - 2.8) * (d2 - 2.8)) / 2.0) * 0.09 * fade2
      s *= 1 - trough2 + ridge2
    }
  }

  // 2. 4.5 cm Turn-Up Cuff band at leg bottoms (y = 1317..1359)
  if (cuff === 'turn-up-4cm' && y >= 1317) {
    const isLeft = x < 262
    const legCenter = isLeft ? 174 : 341
    const legHalfW = 44
    const nx = clamp((x - legCenter) / legHalfW, -1, 1)
    // Gentle tailored drape bow (~1.8px dip in center crease of leg)
    const foldY = 1322 + (1 - nx * nx) * 1.8
    const dy = y - foldY

    if (dy >= -3.0 && dy < 0.8) {
      // Crisp deep shadow seam just above the turn-up top edge
      const k = 1 - Math.abs(dy + 1.0) / 2.6
      s *= 1 - 0.42 * clamp(k, 0, 1)
    } else if (dy >= 0.8 && dy < 4.2) {
      // Raised top bevel catch-light along cuff edge
      s *= 1.22
    } else if (dy >= 4.2) {
      // Folded double-cloth cuff surface + subtle outer seam notch
      const outerEdgeShadow = Math.abs(nx) > 0.88 ? 0.9 : 1.07
      s *= outerEdgeShadow
    }
  }

  return s
}

/* ------------------------------------------------------------------ */
/* Z4: Jacket procedural pockets & lapel shaping                       */
/* ------------------------------------------------------------------ */

function computeHipPocketZones() {
  return {
    left: { x0: 129, x1: 185, yTop: 651 },
    right: { x0: 338, x1: 394, yTop: 651 },
  }
}

function buildJacketShadingMap(
  pack: ImageData,
  cut: CompositeCut,
  lapelType: LapelType,
  lapelWidth: LapelWidth,
  pockets: JacketPocketStyle,
  buttonStance?: ButtonStance
): Float32Array {
  return getCachedJacketShadingMap(pack, cut, lapelType, lapelWidth, pockets, buttonStance)
}

const jacketShCache = new Map<string, Float32Array>()

function getCachedJacketShadingMap(
  pack: ImageData,
  cut: CompositeCut,
  lapelType: LapelType,
  lapelWidth: LapelWidth,
  pockets: JacketPocketStyle,
  buttonStance?: ButtonStance
): Float32Array {
  const dbKey = cut === 'db' && buttonStance === '4x2-db' ? 'db4' : 'std'
  const cKey = `${cut}|${lapelType}|${lapelWidth}|${pockets}|${dbKey}`
  const hit = jacketShCache.get(cKey)
  if (hit) {
    jacketShCache.delete(cKey)
    jacketShCache.set(cKey, hit)
    return hit
  }
  const map = computeJacketShadingMap(pack, cut, lapelType, lapelWidth, pockets, buttonStance)
  jacketShCache.set(cKey, map)
  while (jacketShCache.size > 30) {
    const oldest = jacketShCache.keys().next().value as string
    jacketShCache.delete(oldest)
  }
  return map
}

function computeJacketShadingMap(
  pack: ImageData,
  cut: CompositeCut,
  lapelType: LapelType,
  lapelWidth: LapelWidth,
  pockets: JacketPocketStyle,
  buttonStance?: ButtonStance
): Float32Array {
  const w = pack.width
  const h = pack.height
  const d = pack.data
  const shMap = new Float32Array(w * h)
  for (let i = 0; i < w * h; i++) {
    shMap[i] = d[i * 4] / 100
  }

  const alphaAt = (x: number, y: number) =>
    x >= 0 && x < w && y >= 0 && y < h ? d[(y * w + x) * 4 + 2] / 255 : 0

  // 1. Heal original button shadows on DB when 4x2-db drops top row buttons
  if (cut === 'db' && buttonStance === '4x2-db') {
    for (const [bx, by] of [[176, 492], [345, 492]] as const) {
      for (let y = by - 14; y <= by + 14; y++) {
        if (y < 0 || y >= h) continue
        const refL = shMap[y * w + clamp(bx - 16, 0, w - 1)]
        const refR = shMap[y * w + clamp(bx + 16, 0, w - 1)]
        for (let x = bx - 14; x <= bx + 14; x++) {
          if (x < 0 || x >= w || alphaAt(x, y) < 0.2) continue
          const dist = Math.hypot(x - bx, y - by)
          if (dist < 14) {
            const blend = 1 - smoothstep(5, 14, dist)
            const t = (x - (bx - 16)) / 32
            const smoothSh = refL + (refR - refL) * t
            shMap[y * w + x] = shMap[y * w + x] * (1 - blend) + smoothSh * blend
          }
        }
      }
    }
  }

  // 2. Neutralize original hip pocket shadows cleanly before rendering the chosen pocket style
  const pz = computeHipPocketZones()
  for (const side of [pz.left, pz.right]) {
    const xL = side.x0 - 8
    const xR = side.x1 + 8
    for (let y = 640; y <= 786; y++) {
      if (y >= h) continue
      const rowL = shMap[y * w + clamp(xL - 3, 0, w - 1)]
      const rowR = shMap[y * w + clamp(xR + 3, 0, w - 1)]
      for (let x = xL; x <= xR; x++) {
        if (alphaAt(x, y) < 0.25) continue
        const u = (x - (xL - 3)) / (xR - xL + 6)
        const baseSh = rowL + (rowR - rowL) * u
        // Vertical attenuation inside pocket footprint (strongest across flap/welt/patch perimeter)
        const edgeFadeX = Math.min(smoothstep(xL, xL + 6, x), smoothstep(xR, xR - 6, x))
        const edgeFadeY = Math.min(smoothstep(640, 648, y), smoothstep(786, 774, y))
        const k = 0.84 * edgeFadeX * edgeFadeY
        shMap[y * w + x] = shMap[y * w + x] * (1 - k) + baseSh * k
      }
    }
  }

  // Render procedural hip pockets (flap | jetted | patch | ticket) in shMap so cloth & pattern wrap naturally!
  const applyPocketSide = (x0: number, x1: number, drawTicket: boolean) => {
    const y0 = 652
    if (pockets === 'jetted') {
      for (let x = x0 + 2; x <= x1 - 2; x++) {
        for (let y = y0 - 2; y <= y0 + 8; y++) {
          if (alphaAt(x, y) < 0.25) continue
          const dy = y - y0
          if (dy >= -1 && dy <= 0.8) shMap[y * w + x] *= 0.96
          else if (dy > 0.8 && dy <= 3.2) shMap[y * w + x] *= 0.62 // crisp dark besom slit
          else if (dy > 3.2 && dy <= 5.5) shMap[y * w + x] *= 1.09 // raised lower welt lip
          else if (dy > 5.5 && dy <= 7.2) shMap[y * w + x] *= 0.91
        }
      }
    } else if (pockets === 'flap' || pockets === 'ticket') {
      const fy0 = pockets === 'ticket' ? 656 : y0
      const fy1 = fy0 + 31
      for (let x = x0; x <= x1; x++) {
        for (let y = fy0 - 2; y <= fy1 + 5; y++) {
          if (alphaAt(x, y) < 0.25) continue
          // Round bottom corners r=4px
          const dl = x - x0
          const dr = x1 - x
          const cornerInset = Math.min(dl, dr) < 4 && y > fy1 - 4 ? 4 - Math.sqrt(Math.max(0, 16 - (4 - Math.min(dl, dr)) ** 2)) : 0
          const effBot = fy1 - cornerInset
          if (y >= fy0 - 1.5 && y < fy0 + 1.2) {
            shMap[y * w + x] *= 0.7 // top pocket seam crease
          } else if (y >= fy0 + 1.2 && y <= effBot) {
            // Tailored flap bevel highlight & side stitch
            const isSideRim = dl <= 1.2 || dr <= 1.2
            shMap[y * w + x] *= isSideRim ? 0.82 : y < fy0 + 4 ? 1.07 : 1.02
          } else if (y > effBot && y <= effBot + 3.5) {
            // Soft cast shadow underneath flap onto body cloth
            const k = 1 - (y - effBot) / 3.5
            shMap[y * w + x] *= 1 - 0.26 * k
          }
        }
      }
      if (drawTicket) {
        const tx0 = x0 + 6
        const tx1 = x1 - 2
        const ty0 = 623
        const ty1 = 644
        for (let x = tx0; x <= tx1; x++) {
          for (let y = ty0 - 2; y <= ty1 + 4; y++) {
            if (alphaAt(x, y) < 0.25) continue
            const dl = x - tx0
            const dr = tx1 - x
            const cornerInset = Math.min(dl, dr) < 3 && y > ty1 - 3 ? 3 - Math.sqrt(Math.max(0, 9 - (3 - Math.min(dl, dr)) ** 2)) : 0
            const effBot = ty1 - cornerInset
            if (y >= ty0 - 1 && y < ty0 + 1) shMap[y * w + x] *= 0.72
            else if (y >= ty0 + 1 && y <= effBot) shMap[y * w + x] *= dl <= 1 || dr <= 1 ? 0.84 : 1.04
            else if (y > effBot && y <= effBot + 3) shMap[y * w + x] *= 1 - 0.22 * (1 - (y - effBot) / 3)
          }
        }
      }
    } else if (pockets === 'patch') {
      const py0 = 650
      const py1 = 766
      const rad = 14
      for (let x = x0 - 2; x <= x1 + 2; x++) {
        for (let y = py0 - 2; y <= py1 + 4; y++) {
          if (alphaAt(x, y) < 0.25) continue
          // Rounded U-shaped patch silhouette
          const dxCorner = Math.max(0, (x0 + rad) - x, x - (x1 - rad))
          const dyCorner = Math.max(0, y - (py1 - rad))
          const distCorner = Math.hypot(dxCorner, dyCorner)
          const insidePatch =
            x >= x0 &&
            x <= x1 &&
            y >= py0 &&
            y <= py1 &&
            (y <= py1 - rad || (x >= x0 + rad && x <= x1 - rad) || distCorner <= rad)

          if (insidePatch) {
            const distEdge = Math.min(
              x - x0,
              x1 - x,
              y <= py1 - rad ? 99 : rad - distCorner
            )
            if (y <= py0 + 2) {
              shMap[y * w + x] *= 0.74 // top patch hem opening shadow
            } else if (distEdge <= 1.6) {
              shMap[y * w + x] *= 0.82 // double-needle outer edge border
            } else {
              shMap[y * w + x] *= 1.035 // slightly proud patch surface
            }
          } else {
            // Subtle outer shadow just outside patch perimeter
            const outsideCornerDist = distCorner - rad
            if (y >= py0 && y <= py1 + 3 && x >= x0 - 3 && x <= x1 + 3) {
              const nearX = Math.min(Math.abs(x - x0), Math.abs(x - x1))
              const dOut = y > py1 - rad ? outsideCornerDist : nearX
              if (dOut > 0 && dOut <= 2.8) {
                shMap[y * w + x] *= 1 - 0.16 * (1 - dOut / 2.8)
              }
            }
          }
        }
      }
    }
  }
  applyPocketSide(pz.left.x0, pz.left.x1, false)
  applyPocketSide(pz.right.x0, pz.right.x1, pockets === 'ticket')

  // 3. Procedural Lapel Type (notch | peak | shawl) + Width (narrow | classic | wide)
  // Compute symmetric/DB lapel polygons cleanly inside the chest bounds, never overlapping shirt/tie or lower buttons.
  const widthDelta = lapelWidth === 'narrow' ? -7 : lapelWidth === 'wide' ? 8 : 0
  const halfBase = cut === 'tux' ? 35 : cut === 'db' ? 40 : 33
  const wLap = clamp(halfBase + widthDelta, 20, 52)
  const gorgeBotY = cut === 'db' ? 530 : cut === '3pc' ? 548 : 570
  const isTuxShawl = lapelType === 'shawl'

  const buildLapelPoly = (side: -1 | 1): Array<[number, number]> => {
    const cxNeck = 263.5 + side * 48
    const cxGorgeBot =
      cut === 'db'
        ? side === -1
          ? 244
          : 274
        : cut === '3pc'
          ? 263.5 + side * 34
          : 263.5 + side * 2
    const cxMidInner =
      cut === 'db'
        ? side === -1
          ? 245
          : 278
        : 263.5 + side * 29

    if (lapelType === 'shawl') {
      // Continuous smooth S-curve shawl collar (zero notch cutout!)
      const p1: [number, number] = [cxNeck, 266]
      const p2: [number, number] = [cxNeck + side * (wLap * 0.42), 278]
      const p3: [number, number] = [cxMidInner + side * (wLap + 2), 365]
      const p4: [number, number] = [cxMidInner + side * (wLap * 0.85), 445]
      const p5: [number, number] = [cxGorgeBot + side * 6, gorgeBotY]
      const p6: [number, number] = [cxGorgeBot, gorgeBotY]
      const p7: [number, number] = [cxMidInner, 420]
      return [p1, p2, p3, p4, p5, p6, p7]
    }
    if (lapelType === 'peak') {
      // Sharp upward sweeping peak points toward the shoulders
      const peakOutX = cxMidInner + side * (wLap + 9)
      const peakY = 342
      const notchInX = cxNeck + side * 8
      return [
        [cxNeck, 266],
        [cxNeck + side * 19, 286],
        [notchInX, 355],
        [peakOutX, peakY],
        [cxMidInner + side * (wLap * 0.65), 452],
        [cxGorgeBot + side * 4, gorgeBotY],
        [cxGorgeBot, gorgeBotY],
        [cxMidInner, 420],
      ]
    }
    // Crisp stepped Notch lapel
    const outX = cxMidInner + side * wLap
    return [
      [cxNeck, 266],
      [cxNeck + side * Math.round(wLap * 0.56), 288],
      [cxMidInner + side * Math.round(wLap * 0.42), 356],
      [outX, 366],
      [cxMidInner + side * (wLap * 0.62), 456],
      [cxGorgeBot + side * 4, gorgeBotY],
      [cxGorgeBot, gorgeBotY],
      [cxMidInner, 420],
    ]
  }

  const leftLapel = buildLapelPoly(-1)
  const rightLapel = buildLapelPoly(1)

  // Heal original chest lapel seam lines with smooth radial + vertical feathering so no horizontal step appears
  for (let y = 268; y <= gorgeBotY; y++) {
    const refLX = 148
    const refRX = 378
    const featherY = 1 - smoothstep(Math.max(380, gorgeBotY - 58), gorgeBotY, y)
    const neckLiftFade = smoothstep(272, 296, y)
    for (let x = 152; x <= 374; x++) {
      if (alphaAt(x, y) < 0.25) continue
      const isLeft = x < 263.5
      const bandCenter = isLeft ? 216 : 310
      const horizDist = Math.abs(x - bandCenter)
      if (horizDist >= 46) continue
      const inPoly = isLeft ? pointInPoly(x, y, leftLapel) : pointInPoly(x, y, rightLapel)
      const smoothRef = isLeft ? shMap[y * w + refLX] : shMap[y * w + refRX]
      if (inPoly) {
        // Tailored lapel cloth facing: smooth neck collar roll + slight forward lift (silk sheen on Shawl/Tuxedo)
        const edgeDist = isLeft
          ? distToPolyEdge(x, y, leftLapel)
          : distToPolyEdge(x, y, rightLapel)
        const raw = shMap[y * w + x]
        const tuxTarget = Math.max(raw, 1.12)
        const baseRoll =
          cut === 'tux' || isTuxShawl
            ? raw * (1 - neckLiftFade) + tuxTarget * neckLiftFade
            : raw * 0.45 + smoothRef * 0.58
        if (edgeDist < 1.6) {
          shMap[y * w + x] = baseRoll * (1 - 0.22 * neckLiftFade) // crisp lapel outer fold shadow edge below collar stand
        } else if (edgeDist < 3.4) {
          shMap[y * w + x] = baseRoll * (1 + 0.07 * neckLiftFade) // pick-stitched edge roll lift
        } else {
          const liftFactor = isTuxShawl ? Math.min(1.42, baseRoll * 1.09) : baseRoll * 1.04
          shMap[y * w + x] = raw * (1 - neckLiftFade) + liftFactor * neckLiftFade
        }
      } else {
        // Feathered chest heal eliminates any hard rectangle box edge at y = gorgeBotY or x = 165/362
        const featherX = 1 - smoothstep(24, 46, horizDist)
        const healW = 0.62 * featherX * featherY
        shMap[y * w + x] = smoothRef * healW + shMap[y * w + x] * (1 - healW)
      }
    }
  }

  return shMap
}

/* shirts & ties --------------------------------------------------------- */

function shirtShader(hex: string, weave: ShirtWeave) {
  const P = hexToRgb(hex)
  const lum = (P[0] * 0.299 + P[1] * 0.587 + P[2] * 0.114) / 255
  return (x: number, y: number, sh: number, out: RGB) => {
    let n = 0
    if (weave === 'twill') n = Math.sin((x - y) * 1.9) * 0.018 + (hash2(x, y) - 0.5) * 0.02
    else if (weave === 'herringbone') {
      const u = (((x / 3) % 2) + 2) % 2
      const zig = u < 1 ? u : 2 - u
      n = (Math.floor((y + zig * 3) / 2) & 1 ? 0.03 : -0.03) + (hash2(x, y) - 0.5) * 0.015
    } else if (weave === 'silk') n = (hash2(x, y) - 0.5) * 0.01
    else n = (hash2(x, y) - 0.5) * 0.02
    const k = clamp((sh / 0.95) * (1 + n), 0, 1.6)
    const sheen = weave === 'silk' ? Math.max(0, sh - 0.97) * 85 : Math.max(0, sh - 1.0) * 28
    const lift = lum < 0.3 ? (0.3 - lum) * 18 * (sh - 0.7) : 0
    out[0] = P[0] * k + sheen + lift
    out[1] = P[1] * k + sheen + lift
    out[2] = P[2] * k + sheen + lift
  }
}

function tieShader(hex: string, weave: TieWeave) {
  const P = hexToRgb(hex)
  const Lg = mixRgb(P, [255, 255, 255], 0.28)
  const lum = (P[0] * 0.299 + P[1] * 0.587 + P[2] * 0.114) / 255
  return (x: number, y: number, sh: number, out: RGB) => {
    let n = 0
    let mixk = 0
    switch (weave) {
      case 'grenadine':
        n = Math.sin((x + y) * 1.7) * 0.07 + (hash2(x, y) - 0.5) * 0.1
        break
      case 'knit':
        n = Math.sin(x * 2.1) * 0.12 + (hash2(x, Math.floor(y / 2)) - 0.5) * 0.08
        break
      case 'jacquard': {
        const u = ((x % 7) + 7) % 7
        const v = ((y % 7) + 7) % 7
        const d = Math.abs(u - 3.5) + Math.abs(v - 3.5)
        mixk = d < 2.4 ? 0.55 : 0
        n = (hash2(x, y) - 0.5) * 0.05
        break
      }
      case 'club':
        n = Math.sin((x - y) * 1.2) * 0.04 + (hash2(x, y) - 0.5) * 0.04
        break
      case 'grosgrain':
        n = Math.sin(y * 2.6) * 0.13 + (hash2(x, y) - 0.5) * 0.05
        break
      default:
        n = (hash2(x, y) - 0.5) * 0.05
    }
    const r = P[0] + (Lg[0] - P[0]) * mixk
    const g = P[1] + (Lg[1] - P[1]) * mixk
    const b = P[2] + (Lg[2] - P[2]) * mixk
    const k = clamp(sh * (1 + n), 0, 2.3)
    const sheen = Math.max(0, sh - 1.15) * (weave === 'grosgrain' ? 70 : 55)
    const lift = lum < 0.15 ? (0.15 - lum) * 90 * (sh - 0.7) : 0
    out[0] = r * k + sheen + lift
    out[1] = g * k + sheen + lift
    out[2] = b * k + sheen + lift
  }
}

/* ------------------------------------------------------------------ */
/* per-cut hardware anchors (model space, measured on aligned plates)  */
/* ------------------------------------------------------------------ */

function resolveButtons(cut: CompositeCut, stance?: ButtonStance): Array<[number, number, number]> {
  if (cut === 'db') {
    const four: Array<[number, number, number]> = [
      [218, 583, 8.2],
      [306, 583, 8.2],
      [205, 673, 8.2],
      [306, 672, 8.2],
    ]
    if (stance === '4x2-db') return four
    return [[176, 492, 8.2], [345, 492, 8.2], ...four]
  }
  if (cut === '3pc') {
    const coatBtns: Array<[number, number, number]> =
      stance === '1-btn'
        ? [[229, 583, 7.6]]
        : stance === '3-btn'
          ? [
              [233, 524, 7.2],
              [229, 583, 7.6],
              [221, 667, 7.6],
            ]
          : [
              [229, 583, 7.6],
              [221, 667, 7.6],
            ]
    return [
      ...coatBtns,
      [267, 490, 5.8],
      [264, 534, 5.8],
      [263, 580, 5.8],
      [264, 625, 5.8],
    ]
  }
  if (cut === 'tux') {
    if (stance === '2-btn') return [[267, 598, 7.8], [254, 672, 7.8]]
    return [[267, 598, 7.8]]
  }
  if (stance === '1-btn') return [[265, 584, 8.2]]
  if (stance === '3-btn') {
    // Keep all three SB buttons strictly over opaque closed coat edge (never floating in shirt V-opening)
    return [
      [266, 578, 7.8],
      [259, 625, 8.0],
      [251, 671, 8.2],
    ]
  }
  return [
    [265, 584, 8.2],
    [251, 671, 8.2],
  ]
}

const CUFF_LINKS_BY_CUT: Record<CompositeCut, Array<[number, number]>> = {
  sb: [[93, 796], [425, 796]],
  blz: [[93, 796], [425, 796]],
  tux: [[93, 796], [425, 796]],
  db: [[93, 797], [425, 801]],
  '3pc': [[93, 797], [425, 801]],
  shirt: [[93, 796], [425, 796]],
}

const POCKET_SQUARE = { cx: 360, baseY: 443, halfW: 15, height: 10.5, angle: -0.2 }

/* ------------------------------------------------------------------ */
/* compositing                                                         */
/* ------------------------------------------------------------------ */

interface Buf {
  r: Float32Array
  g: Float32Array
  b: Float32Array
  a: Float32Array
}
function newBuf(): Buf {
  const n = COMPOSE_W * COMPOSE_H
  return { r: new Float32Array(n), g: new Float32Array(n), b: new Float32Array(n), a: new Float32Array(n) }
}

/** Paint a packed shading layer (R = shade*100, B = alpha) using optional Float32Array shade override & y bounds. */
function paintPacked(
  buf: Buf,
  pack: ImageData,
  yOff: number,
  shader: (x: number, y: number, sh: number, out: RGB) => void,
  overrideSh?: Float32Array,
  yStart = 0,
  yEnd = pack.height
) {
  const w = pack.width
  const h = Math.min(pack.height, yEnd)
  const d = pack.data
  const out: RGB = [0, 0, 0]
  for (let y = Math.max(0, yStart); y < h; y++) {
    const gy = y + yOff
    if (gy < 0 || gy >= COMPOSE_H) continue
    for (let x = 0; x < w; x++) {
      const i = y * w + x
      const a = d[i * 4 + 2] / 255
      if (a < 0.004) continue
      const sh = overrideSh ? overrideSh[i] : d[i * 4] / 100
      shader(x, gy, sh, out)
      const gi = gy * COMPOSE_W + x
      const ia = 1 - a
      buf.r[gi] = clamp(out[0], 0, 255) * a + buf.r[gi] * ia
      buf.g[gi] = clamp(out[1], 0, 255) * a + buf.g[gi] * ia
      buf.b[gi] = clamp(out[2], 0, 255) * a + buf.b[gi] * ia
      buf.a[gi] = a + buf.a[gi] * ia
    }
  }
}

/** Composite a straight-alpha RGBA master layer (skin / head / hands) untouched. */
function paintRgba(buf: Buf, img: ImageData, yOff: number) {
  const w = img.width
  const h = img.height
  const d = img.data
  for (let y = 0; y < h; y++) {
    const gy = y + yOff
    if (gy < 0 || gy >= COMPOSE_H) continue
    for (let x = 0; x < w; x++) {
      const i4 = (y * w + x) * 4
      const a = d[i4 + 3] / 255
      if (a < 0.004) continue
      const gi = gy * COMPOSE_W + x
      const ia = 1 - a
      buf.r[gi] = d[i4] * a + buf.r[gi] * ia
      buf.g[gi] = d[i4 + 1] * a + buf.g[gi] * ia
      buf.b[gi] = d[i4 + 2] * a + buf.b[gi] * ia
      buf.a[gi] = a + buf.a[gi] * ia
    }
  }
}

function bufToImageData(buf: Buf): ImageData {
  const img = new ImageData(COMPOSE_W, COMPOSE_H)
  const d = img.data
  const n = COMPOSE_W * COMPOSE_H
  for (let i = 0; i < n; i++) {
    const a = buf.a[i]
    const o = i * 4
    if (a < 0.004) {
      d[o + 3] = 0
      continue
    }
    d[o] = buf.r[i] / a
    d[o + 1] = buf.g[i] / a
    d[o + 2] = buf.b[i] / a
    d[o + 3] = a * 255
  }
  return img
}

function drawButton(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, mat: ButtonMaterial) {
  ctx.save()
  ctx.fillStyle = 'rgba(10,6,4,0.28)'
  ctx.beginPath()
  ctx.ellipse(x + 0.7, y + 1.4, r * 1.02, r * 0.92, 0, 0, Math.PI * 2)
  ctx.fill()
  const stops: Record<ButtonMaterial, [string, string, string, string]> = {
    'horn-dark': ['#6a584a', '#2d241e', '#15100c', '#080605'],
    'corozo-brown': ['#a77d55', '#6c4a2f', '#3f2a19', '#24160d'],
    'mother-of-pearl': ['#ffffff', '#ebe4d6', '#c9c0b0', '#9d9484'],
    'brushed-brass': ['#f0d38c', '#b8914d', '#7c5e2c', '#4e3a18'],
  }
  const s = stops[mat]
  const g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r)
  g.addColorStop(0, s[0])
  g.addColorStop(0.45, s[1])
  g.addColorStop(0.85, s[2])
  g.addColorStop(1, s[3])
  ctx.fillStyle = g
  ctx.beginPath()
  ctx.arc(x, y, r, 0, Math.PI * 2)
  ctx.fill()
  ctx.strokeStyle = 'rgba(0,0,0,0.28)'
  ctx.lineWidth = 0.7
  ctx.beginPath()
  ctx.arc(x, y, r * 0.66, 0, Math.PI * 2)
  ctx.stroke()
  ctx.fillStyle = 'rgba(0,0,0,0.65)'
  const o = r * 0.24
  for (const [dx, dy] of [[-o, -o], [o, -o], [-o, o], [o, o]] as const) {
    ctx.beginPath()
    ctx.arc(x + dx, y + dy, r * 0.11, 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.strokeStyle = 'rgba(30,22,16,0.55)'
  ctx.lineWidth = 0.55
  ctx.beginPath()
  ctx.moveTo(x - o, y - o)
  ctx.lineTo(x + o, y + o)
  ctx.moveTo(x + o, y - o)
  ctx.lineTo(x - o, y + o)
  ctx.stroke()
  ctx.fillStyle = 'rgba(255,255,255,0.35)'
  ctx.beginPath()
  ctx.ellipse(x - r * 0.38, y - r * 0.45, r * 0.28, r * 0.16, -0.6, 0, Math.PI * 2)
  ctx.fill()
  ctx.restore()
}

function drawCuffLink(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  kind: CuffLinkKind,
  cuffStyle: ShirtCuffStyle = 'barrel'
) {
  ctx.save()
  if (kind === 'none') {
    if (cuffStyle === 'french') {
      // Double-turned French cuff seam fold + silk knot detail
      ctx.strokeStyle = 'rgba(28, 22, 18, 0.28)'
      ctx.lineWidth = 1.1
      ctx.beginPath()
      ctx.moveTo(x - 16, y - 5)
      ctx.lineTo(x + 16, y - 4)
      ctx.stroke()
      ctx.fillStyle = 'rgba(255, 255, 255, 0.42)'
      ctx.fillRect(x - 15, y - 3.6, 30, 1.4)
      ctx.fillStyle = '#3d2419'
      ctx.beginPath()
      ctx.ellipse(x, y + 1, 3.6, 3.0, 0.2, 0, Math.PI * 2)
      ctx.fill()
      ctx.strokeStyle = '#c5a060'
      ctx.lineWidth = 0.75
      ctx.stroke()
      ctx.restore()
      return
    }
    // Subtle small mother-of-pearl barrel shirt cuff button near outer cuff border
    const bx = x < 262 ? x - 3 : x + 3
    ctx.fillStyle = 'rgba(18,14,10,0.2)'
    ctx.beginPath()
    ctx.arc(bx + 0.4, y + 0.7, 2.5, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = '#e7e1d7'
    ctx.beginPath()
    ctx.arc(bx, y, 2.3, 0, Math.PI * 2)
    ctx.fill()
    ctx.strokeStyle = 'rgba(110,98,86,0.45)'
    ctx.lineWidth = 0.5
    ctx.stroke()
    ctx.restore()
    return
  }
  ctx.fillStyle = 'rgba(20,14,10,0.30)'
  if (kind === 'gold-bars') {
    ctx.fillRect(x - 5.5, y - 1.2, 11, 4.5)
    const g = ctx.createLinearGradient(0, y - 3, 0, y + 3)
    g.addColorStop(0, '#f6dea0')
    g.addColorStop(0.5, '#c5a060')
    g.addColorStop(1, '#8a6a30')
    ctx.fillStyle = g
    ctx.beginPath()
    ctx.roundRect(x - 5.5, y - 2.6, 11, 4.6, 1.5)
    ctx.fill()
    ctx.fillStyle = 'rgba(255,255,255,0.5)'
    ctx.fillRect(x - 4, y - 2, 8, 0.85)
  } else if (kind === 'onyx-oval') {
    ctx.beginPath()
    ctx.ellipse(x + 0.6, y + 1.4, 5.4, 4.1, 0, 0, Math.PI * 2)
    ctx.fill()
    const g = ctx.createRadialGradient(x - 1.6, y - 1.6, 0.5, x, y, 5.6)
    g.addColorStop(0, '#6c6a6e')
    g.addColorStop(0.4, '#1d1b1c')
    g.addColorStop(1, '#050505')
    ctx.fillStyle = g
    ctx.beginPath()
    ctx.ellipse(x, y, 5.2, 3.9, 0, 0, Math.PI * 2)
    ctx.fill()
    ctx.strokeStyle = '#c5a060'
    ctx.lineWidth = 0.85
    ctx.stroke()
  } else {
    ctx.beginPath()
    ctx.roundRect(x - 4.4, y - 2.9, 9.2, 7.2, 2.5)
    ctx.fill()
    const g = ctx.createRadialGradient(x - 1.5, y - 1.8, 0.5, x, y, 5.5)
    g.addColorStop(0, '#ffffff')
    g.addColorStop(0.5, '#ded7ce')
    g.addColorStop(1, '#a9a095')
    ctx.fillStyle = g
    ctx.beginPath()
    ctx.roundRect(x - 4.6, y - 3.6, 9.2, 7.2, 2.6)
    ctx.fill()
    ctx.strokeStyle = 'rgba(200,170,110,0.9)'
    ctx.lineWidth = 0.75
    ctx.stroke()
  }
  ctx.restore()
}

function drawPocketSquare(ctx: CanvasRenderingContext2D, hex: string, border: string | null) {
  const { cx, baseY, halfW, height, angle } = POCKET_SQUARE
  const L = -halfW
  const R = halfW
  const top = -height
  const bottom = 0

  ctx.save()
  ctx.translate(cx, baseY)
  ctx.rotate(angle)

  ctx.fillStyle = 'rgba(12, 8, 5, 0.28)'
  ctx.fillRect(L - 0.5, -1.5, R - L + 1, 3.2)

  const g = ctx.createLinearGradient(L, top, R, bottom)
  const base = hexToRgb(hex)
  const hi = mixRgb(base, [255, 255, 255], 0.26)
  const lo = mixRgb(base, [0, 0, 0], 0.2)
  g.addColorStop(0, `rgb(${hi[0] | 0},${hi[1] | 0},${hi[2] | 0})`)
  g.addColorStop(0.58, hex)
  g.addColorStop(1, `rgb(${lo[0] | 0},${lo[1] | 0},${lo[2] | 0})`)

  ctx.fillStyle = g
  ctx.beginPath()
  ctx.moveTo(L, bottom)
  ctx.lineTo(L + 0.6, top + 1.5)
  ctx.quadraticCurveTo(L + 0.6, top, L + 2.4, top)
  ctx.lineTo(R - 2.4, top)
  ctx.quadraticCurveTo(R - 0.6, top, R - 0.6, top + 1.5)
  ctx.lineTo(R, bottom)
  ctx.closePath()
  ctx.fill()

  if (border) {
    ctx.strokeStyle = border
    ctx.lineWidth = 1.25
    ctx.beginPath()
    ctx.moveTo(L + 1.1, bottom - 0.5)
    ctx.lineTo(L + 1.3, top + 1.6)
    ctx.quadraticCurveTo(L + 1.3, top + 0.7, L + 2.7, top + 0.7)
    ctx.lineTo(R - 2.7, top + 0.7)
    ctx.quadraticCurveTo(R - 1.3, top + 0.7, R - 1.3, top + 1.6)
    ctx.lineTo(R - 1.1, bottom - 0.5)
    ctx.stroke()
  }

  ctx.strokeStyle = 'rgba(0,0,0,0.14)'
  ctx.lineWidth = 0.65
  ctx.beginPath()
  ctx.moveTo(-4.5, top + 1.2)
  ctx.lineTo(-3.8, bottom)
  ctx.moveTo(5.2, top + 1.2)
  ctx.lineTo(4.4, bottom)
  ctx.stroke()

  ctx.strokeStyle = 'rgba(10, 6, 4, 0.35)'
  ctx.lineWidth = 0.9
  ctx.beginPath()
  ctx.moveTo(L - 1.5, bottom + 0.2)
  ctx.lineTo(R + 1.5, bottom + 0.2)
  ctx.stroke()

  ctx.restore()
}

/* ------------------------------------------------------------------ */
/* public API                                                          */
/* ------------------------------------------------------------------ */

/** Paint tailored chest pocket, center shirt placket, buttons, and collar style strictly at Z2.5 (beneath coat Z4). */
function paintStandaloneShirt(
  buf: Buf,
  cutSbPack: ImageData,
  shirtOpenPack: ImageData,
  shader: (x: number, y: number, sh: number, out: RGB) => void
) {
  const w = cutSbPack.width
  const h = cutSbPack.height
  const d = cutSbPack.data
  const sd = shirtOpenPack.data
  const out: RGB = [0, 0, 0]

  for (let y = 268; y <= 835; y++) {
    if (y >= h) continue
    // Find left & right inner torso boundaries on row y so we fill central open V seamlessly
    let leftEdgeX = -1
    let leftEdgeSh = 0.94
    let rightEdgeX = -1
    let rightEdgeSh = 0.94

    if (y >= 310 && y <= 627) {
      for (let x = 263; x >= 145; x--) {
        const i4 = (y * w + x) * 4
        if (d[i4 + 2] > 180) {
          leftEdgeX = x
          leftEdgeSh = clamp(d[i4] / 100, 0.78, 1.08)
          break
        }
      }
      for (let x = 263; x <= 380; x++) {
        const i4 = (y * w + x) * 4
        if (d[i4 + 2] > 180) {
          rightEdgeX = x
          rightEdgeSh = clamp(d[i4] / 100, 0.78, 1.08)
          break
        }
      }
    }

    for (let x = 0; x < w; x++) {
      const i = y * w + x
      const s4 = i * 4
      const sa = sd[s4 + 2] / 255

      // Use original shirt-open collar + wrists at top (y < 330) and cuffs (y >= 780)
      if (sa > 0.01 && (y <= 345 || y >= 780)) {
        const ssh = sd[s4] / 100
        shader(x, y, ssh, out)
        const ia = 1 - sa
        const gi = y * COMPOSE_W + x
        buf.r[gi] = clamp(out[0], 0, 255) * sa + buf.r[gi] * ia
        buf.g[gi] = clamp(out[1], 0, 255) * sa + buf.g[gi] * ia
        buf.b[gi] = clamp(out[2], 0, 255) * sa + buf.b[gi] * ia
        buf.a[gi] = sa + buf.a[gi] * ia
        continue
      }

      // Skirt below tucked waist (y > 654): keep sleeves only (`x < 123 || x > 401`), tuck torso cleanly behind waistband
      if (y > 654 && x >= 122 && x <= 402) {
        continue
      }

      const ca = d[s4 + 2] / 255
      let effA = ca
      let sh = d[s4] / 100

      // Fill open jacket V-gap across chest & upper waist (`y = 328..654`) cleanly
      if (
        ca < 0.95 &&
        y >= 328 &&
        y <= 654 &&
        leftEdgeX > 0 &&
        rightEdgeX > leftEdgeX &&
        x >= leftEdgeX &&
        x <= rightEdgeX
      ) {
        const t = (x - leftEdgeX) / Math.max(1, rightEdgeX - leftEdgeX)
        const baseSh = leftEdgeSh * (1 - t) + rightEdgeSh * t
        const midPull = 1 - 0.035 * Math.exp(-Math.pow((x - 263) / 28, 2))
        effA = Math.max(ca, 1)
        sh = baseSh * midPull
      } else if (ca > 0.01 && y >= 274 && y <= 505 && x >= 158 && x <= 368) {
        // Heal jacket lapel ridge lines so dress shirt chest drapes cleanly
        const midFade = 1 - smoothstep(40, 105, Math.abs(x - 263))
        const cleanSh = clamp(0.95 + (sh - 0.95) * 0.25, 0.84, 1.05)
        sh = sh * (1 - midFade * 0.85) + cleanSh * (midFade * 0.85)
      }

      if (effA < 0.004) continue
      // Tuck blouse shadow right above beltline (`y = 646..654`)
      if (y >= 646 && y <= 654 && x >= 122 && x <= 402) {
        sh *= 0.84
      }

      shader(x, y, sh, out)
      const gi = y * COMPOSE_W + x
      const ia = 1 - effA
      buf.r[gi] = clamp(out[0], 0, 255) * effA + buf.r[gi] * ia
      buf.g[gi] = clamp(out[1], 0, 255) * effA + buf.g[gi] * ia
      buf.b[gi] = clamp(out[2], 0, 255) * effA + buf.b[gi] * ia
      buf.a[gi] = effA + buf.a[gi] * ia
    }
  }
}

function drawShirtDetails(ctx: CanvasRenderingContext2D, spec: CompositeSpec) {
  const baseRgb = hexToRgb(spec.shirt.hex)
  const hiRgb = mixRgb(baseRgb, [255, 255, 255], 0.22)
  const loRgb = mixRgb(baseRgb, [15, 10, 8], 0.28)
  const fillCol = `rgb(${baseRgb[0] | 0},${baseRgb[1] | 0},${baseRgb[2] | 0})`
  const hiCol = `rgb(${hiRgb[0] | 0},${hiRgb[1] | 0},${hiRgb[2] | 0})`
  const edgeCol = `rgba(${loRgb[0] | 0},${loRgb[1] | 0},${loRgb[2] | 0},0.48)`

  const collar = spec.shirtCollar || 'spread'
  ctx.save()

  // Collar styles drawn at Z2.5 strictly underneath coat lapels (Z4) & master head (Z6)
  if (collar === 'mandarin') {
    // Fill shoulder/collarbone yoke seamlessly between open shirt shoulders (`y=282..330`) so clearing fold wings never exposes background gap
    const yokeGrad = ctx.createLinearGradient(196, 282, 330, 326)
    yokeGrad.addColorStop(0, fillCol)
    yokeGrad.addColorStop(0.5, hiCol)
    yokeGrad.addColorStop(1, fillCol)
    ctx.fillStyle = yokeGrad
    ctx.beginPath()
    ctx.moveTo(192, 304)
    ctx.quadraticCurveTo(220, 282, 263, 284)
    ctx.quadraticCurveTo(306, 282, 334, 304)
    ctx.lineTo(334, 332)
    ctx.lineTo(192, 332)
    ctx.closePath()
    ctx.fill()

    // Sleek upright Nehru/Mandarin collar band around neck base
    ctx.fillStyle = fillCol
    ctx.beginPath()
    ctx.moveTo(222, 274)
    ctx.quadraticCurveTo(263, 290, 304, 274)
    ctx.lineTo(307, 299)
    ctx.quadraticCurveTo(263, 314, 219, 299)
    ctx.closePath()
    ctx.fill()
    ctx.strokeStyle = edgeCol
    ctx.lineWidth = 1.15
    ctx.stroke()

    // Inner collar stand top rim shadow & front placket overlap
    ctx.fillStyle = '#efeae0'
    ctx.beginPath()
    ctx.arc(263, 298, 2.4, 0, Math.PI * 2)
    ctx.fill()
    ctx.strokeStyle = 'rgba(40,30,22,0.4)'
    ctx.lineWidth = 0.6
    ctx.stroke()
  } else if (collar === 'cutaway') {
    // Wide Italian cutaway collar sweeping toward shoulder seams
    for (const side of [-1, 1] as const) {
      ctx.fillStyle = fillCol
      ctx.beginPath()
      ctx.moveTo(263 + side * 12, 286)
      ctx.lineTo(263 + side * 34, 274)
      ctx.lineTo(263 + side * 66, 304)
      ctx.lineTo(263 + side * 46, 318)
      ctx.closePath()
      ctx.fill()
      ctx.strokeStyle = edgeCol
      ctx.lineWidth = 1.0
      ctx.stroke()
    }
  } else if (collar === 'button-down') {
    // Classic American Oxford button-down collar points + buttons
    for (const side of [-1, 1] as const) {
      const tipX = 263 + side * 31
      const tipY = 334
      ctx.fillStyle = fillCol
      ctx.beginPath()
      ctx.moveTo(263 + side * 12, 287)
      ctx.lineTo(263 + side * 36, 274)
      ctx.lineTo(263 + side * 43, 319)
      ctx.lineTo(tipX, tipY)
      ctx.closePath()
      ctx.fill()
      ctx.strokeStyle = edgeCol
      ctx.lineWidth = 0.95
      ctx.stroke()

      // Small collar point pearl button
      const bx = tipX + side * 2
      const by = tipY - 5
      ctx.fillStyle = '#f3eee4'
      ctx.beginPath()
      ctx.arc(bx, by, 2.0, 0, Math.PI * 2)
      ctx.fill()
      ctx.strokeStyle = 'rgba(40,30,22,0.45)'
      ctx.lineWidth = 0.5
      ctx.stroke()
    }
  } else {
    // Spread collar subtle crisp stitch framing
    for (const side of [-1, 1] as const) {
      ctx.strokeStyle = edgeCol
      ctx.lineWidth = 0.9
      ctx.beginPath()
      ctx.moveTo(263 + side * 14, 291)
      ctx.lineTo(263 + side * 44, 323)
      ctx.lineTo(263 + side * 52, 297)
      ctx.stroke()
    }
  }

  // Standalone Shirt placket, buttons, belt & chest pocket
  if (spec.cut === 'shirt') {
    // Sleek dark burnished leather trouser belt + brushed buckle at waist (`y=651..666`)
    const beltGrad = ctx.createLinearGradient(0, 651, 0, 666)
    beltGrad.addColorStop(0, '#3e291e')
    beltGrad.addColorStop(0.45, '#251710')
    beltGrad.addColorStop(1, '#140c08')
    ctx.fillStyle = beltGrad
    ctx.fillRect(124, 651, 275, 14.5)
    ctx.fillStyle = 'rgba(0,0,0,0.28)'
    ctx.fillRect(124, 665, 275, 2.5)
    // Minimal brushed champagne leather belt buckle frame
    ctx.strokeStyle = '#c5a060'
    ctx.lineWidth = 1.6
    ctx.strokeRect(253, 652.2, 18, 12)
    ctx.fillStyle = '#332016'
    ctx.fillRect(267, 653, 8, 10.5)

    // Vertical center stitched shirt placket (`y = 338..651`)
    ctx.fillStyle = fillCol
    ctx.fillRect(257, 338, 12, 313)
    ctx.strokeStyle = edgeCol
    ctx.lineWidth = 0.85
    ctx.beginPath()
    ctx.moveTo(257, 338)
    ctx.lineTo(257, 651)
    ctx.moveTo(269, 338)
    ctx.lineTo(269, 651)
    ctx.stroke()

    // Vertical pearl shirt buttons along center placket
    for (const by of [342, 400, 460, 520, 580, 634]) {
      ctx.fillStyle = 'rgba(18,12,10,0.22)'
      ctx.beginPath()
      ctx.arc(263.4, by + 0.8, 2.7, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = '#f4efe6'
      ctx.beginPath()
      ctx.arc(263, by, 2.5, 0, Math.PI * 2)
      ctx.fill()
      ctx.strokeStyle = 'rgba(50,40,32,0.4)'
      ctx.lineWidth = 0.55
      ctx.stroke()
    }

    // Left Chest Shirt Pocket (on wearer's left chest -> viewer right x=298..340)
    const pMode = spec.shirtPocket || 'none'
    if (pMode !== 'none') {
      const px0 = 300
      const py0 = 392
      const pw = 42
      const ph = 50
      ctx.fillStyle = 'rgba(0,0,0,0.06)'
      ctx.beginPath()
      ctx.moveTo(px0, py0)
      ctx.lineTo(px0 + pw, py0)
      ctx.lineTo(px0 + pw, py0 + ph - 7)
      ctx.lineTo(px0 + pw * 0.5, py0 + ph + 3)
      ctx.lineTo(px0, py0 + ph - 7)
      ctx.closePath()
      ctx.fill()

      ctx.strokeStyle = edgeCol
      ctx.lineWidth = 1.05
      ctx.stroke()

      // Top hem double-row pocket bar
      ctx.fillStyle = hiCol
      ctx.fillRect(px0 + 1, py0 + 1, pw - 2, 4.5)

      if (pMode === 'flap') {
        // Structured chest pocket flap + button
        ctx.fillStyle = fillCol
        ctx.beginPath()
        ctx.moveTo(px0 - 1, py0 - 1)
        ctx.lineTo(px0 + pw + 1, py0 - 1)
        ctx.lineTo(px0 + pw + 1, py0 + 14)
        ctx.lineTo(px0 + pw * 0.5, py0 + 21)
        ctx.lineTo(px0 - 1, py0 + 14)
        ctx.closePath()
        ctx.fill()
        ctx.strokeStyle = edgeCol
        ctx.lineWidth = 1.1
        ctx.stroke()

        ctx.fillStyle = '#f4efe6'
        ctx.beginPath()
        ctx.arc(px0 + pw * 0.5, py0 + 13.5, 2.2, 0, Math.PI * 2)
        ctx.fill()
        ctx.strokeStyle = 'rgba(50,40,32,0.45)'
        ctx.lineWidth = 0.5
        ctx.stroke()
      }
    }
  }

  ctx.restore()
}

const ALL_ASSETS = (spec: CompositeSpec): string[] => {
  const baseCut = spec.cut === 'shirt' ? 'sb' : spec.cut
  return [
    `trousers-${baseCut}.png`,
    `cut-${baseCut}.png`,
    spec.closedCollar ? 'shirt-closed.png' : 'shirt-open.png',
    'skin-chest.png',
    'head.png',
    'hands.png',
    ...(spec.tie ? [spec.tie.bow ? 'tie-bow.png' : 'tie-long.png'] : []),
  ]
}

export function compositeKey(spec: CompositeSpec): string {
  const c = (x: ClothSpec | null) =>
    x ? `${x.weave}.${x.material}.${x.primary}.${x.secondary}` : 'match'
  return [
    spec.cut,
    c(spec.jacket),
    c(spec.trousers),
    spec.shirt.hex + spec.shirt.weave,
    spec.shirtCollar ?? 'spread',
    spec.shirtPocket ?? 'none',
    spec.shirtCuff ?? 'barrel',
    spec.tie ? `${spec.tie.hex}.${spec.tie.weave}.${spec.tie.bow ? 'b' : 'l'}` : 'notie',
    spec.closedCollar ? 'cc' : 'oc',
    spec.lapelType,
    spec.lapelWidth,
    spec.pockets,
    spec.trouserPleats,
    spec.trouserCuff,
    spec.cuffLinks,
    spec.pocketSquare ? `${spec.pocketSquare.hex}.${spec.pocketSquare.border ?? ''}` : 'nosq',
    spec.buttons,
    spec.buttonStance ?? '',
  ].join('|')
}

/** Warm the asset cache so the first scan transition never waits on the network. */
export function preloadCompositorAssets(cuts: CompositeCut[] = ['sb', 'db', '3pc', 'blz', 'tux']) {
  const files = new Set<string>([
    'head.png',
    'hands.png',
    'skin-chest.png',
    'shirt-open.png',
    'shirt-closed.png',
    'tie-long.png',
    'tie-bow.png',
  ])
  cuts.forEach((c) => {
    files.add(`cut-${c}.png`)
    files.add(`trousers-${c}.png`)
  })
  files.forEach((f) => void loadData(f).catch(() => undefined))
}

/* LRU caches keyed by full compositeKey(spec) */
const canvasCache = new Map<string, Promise<HTMLCanvasElement>>()
const CANVAS_CACHE_LIMIT = 40

export function renderComposite(spec: CompositeSpec): Promise<HTMLCanvasElement> {
  const key = compositeKey(spec)
  const hit = canvasCache.get(key)
  if (hit) {
    canvasCache.delete(key)
    canvasCache.set(key, hit)
    return hit
  }
  const p = renderCompositeUncached(spec)
  p.catch(() => canvasCache.delete(key))
  canvasCache.set(key, p)
  while (canvasCache.size > CANVAS_CACHE_LIMIT) {
    const oldest = canvasCache.keys().next().value as string
    canvasCache.delete(oldest)
  }
  return p
}

async function renderCompositeUncached(spec: CompositeSpec): Promise<HTMLCanvasElement> {
  const baseCut = spec.cut === 'shirt' ? 'sb' : spec.cut
  const need = ALL_ASSETS(spec)
  const [data, handsIm, headIm] = await Promise.all([
    Promise.all(need.map((f) => loadData(f))),
    loadImg('hands.png'),
    loadImg('head.png'),
  ])
  const D = new Map<string, ImageData>(need.map((f, i) => [f, data[i]]))
  const buf = newBuf()

  // Z0 trousers (match jacket bolt unless a contrast cloth is chosen) with procedural pleats & 4.5cm cuffs
  const trouserCloth = makeCloth(spec.trousers ?? spec.jacket)
  const trousersPack = D.get(`trousers-${baseCut}.png`)!
  if (spec.cut === 'shirt') {
    // In standalone Shirt mode, trousers are exposed from beltline (`y=652`) down without a jacket:
    // taper hip silhouette cleanly inside arm gap & normalize jacket shadow zone (`y=652..868`) to match lower leg luminance
    const out: RGB = [0, 0, 0]
    const w = trousersPack.width
    const td = trousersPack.data
    for (let y = 652; y < COMPOSE_H; y++) {
      let hipL = 113
      let hipR = 410
      let shadowLiftBlend = 0
      if (y < 866) {
        const u = clamp((y - 652) / (866 - 652), 0, 1)
        const s = u * u * (3 - 2 * u)
        hipL = 124 - s * 11
        hipR = 399 + s * 11
        shadowLiftBlend = 1 - smoothstep(0.65, 1.0, u)
      }
      for (let x = 0; x < w; x++) {
        if (x < hipL - 1 || x > hipR + 1) continue
        const s4 = (y * w + x) * 4
        const rawA = td[s4 + 2] / 255
        if (rawA < 0.004) continue
        const edgeL = smoothstep(hipL - 1, hipL + 1.2, x)
        const edgeR = 1 - smoothstep(hipR - 1.2, hipR + 1, x)
        const a = rawA * Math.min(edgeL, edgeR)
        if (a < 0.004) continue

        let baseSh = td[s4] / 100
        if (shadowLiftBlend > 0) {
          // Lift darkened pre-baked under-jacket region (`sh ~ 0.67`) to natural leg illumination from `y = 872`
          const refSh = clamp(td[(872 * w + x) * 4] / 100, 0.85, 1.18)
          const flyShadow = 1 - 0.14 * Math.exp(-Math.pow((x - 262) / 6.5, 2)) * (1 - smoothstep(690, 815, y))
          const liftedSh = refSh * flyShadow
          baseSh = baseSh * (1 - shadowLiftBlend) + liftedSh * shadowLiftBlend
        }
        const modSh = shadeTrouserModifiers(x, y, baseSh, spec.trouserPleats, spec.trouserCuff)
        trouserCloth.shade(x, y, modSh, out)
        const gi = y * COMPOSE_W + x
        const ia = 1 - a
        buf.r[gi] = clamp(out[0], 0, 255) * a + buf.r[gi] * ia
        buf.g[gi] = clamp(out[1], 0, 255) * a + buf.g[gi] * ia
        buf.b[gi] = clamp(out[2], 0, 255) * a + buf.b[gi] * ia
        buf.a[gi] = a + buf.a[gi] * ia
      }
    }
  } else {
    paintPacked(
      buf,
      trousersPack,
      0,
      (x, y, sh, o) => {
        const modSh = shadeTrouserModifiers(x, y, sh, spec.trouserPleats, spec.trouserCuff)
        trouserCloth.shade(x, y, modSh, o)
      },
      undefined,
      635,
      COMPOSE_H
    )
  }

  // Z1 neck & chest skin — painted beneath collar so open collars frame natural anatomy
  paintRgba(buf, D.get('skin-chest.png')!, CROP_Y['skin-chest'])

  // Z2 shirt + cuffs (or standalone tailored dress shirt)
  const shirt = shirtShader(spec.shirt.hex, spec.shirt.weave)
  const rawShirtOpen = D.get(spec.closedCollar ? 'shirt-closed.png' : 'shirt-open.png')!
  let shirtOpenPack = rawShirtOpen
  if (spec.shirtCollar === 'mandarin') {
    const cloned = new Uint8ClampedArray(rawShirtOpen.data)
    const w = rawShirtOpen.width
    for (let y = 265; y <= 334; y++) {
      for (let x = 0; x < w; x++) {
        if (x < 224 || x > 302) {
          cloned[(y * w + x) * 4 + 2] = 0
        }
      }
    }
    shirtOpenPack = new ImageData(cloned, w, rawShirtOpen.height)
  }
  const cutPack = D.get(`cut-${baseCut}.png`)!
  if (spec.cut === 'shirt') {
    paintStandaloneShirt(buf, cutPack, shirtOpenPack, shirt)
  } else {
    paintPacked(buf, shirtOpenPack, 0, shirt, undefined, 244, 835)
  }

  // Z3 necktie / bowtie (omitted in normal /design mode; preserved only if explicit tie passed)
  if (spec.tie) {
    const tf = spec.tie.bow ? 'tie-bow.png' : 'tie-long.png'
    const rawTie = D.get(tf)!
    let tiePack = rawTie
    if (baseCut === '3pc' && !spec.tie.bow) {
      const cloned = new Uint8ClampedArray(rawTie.data)
      const w = rawTie.width
      const h = rawTie.height
      const yMinLocal = Math.max(0, 405 - CROP_Y['tie-long'])
      for (let y = yMinLocal; y < h; y++) {
        for (let x = 3; x < w - 3; x++) {
          const i4 = (y * w + x) * 4
          let maxA = rawTie.data[i4 + 2]
          let maxR = rawTie.data[i4]
          for (let dx = -3; dx <= 3; dx++) {
            const ni = (y * w + x + dx) * 4
            const na = rawTie.data[ni + 2]
            if (na > maxA) {
              maxA = na
              maxR = rawTie.data[ni]
            }
          }
          if (maxA > 60) {
            cloned[i4 + 2] = 255
            if (cloned[i4] < 45) cloned[i4] = Math.max(58, maxR)
          }
        }
      }
      tiePack = new ImageData(cloned, w, h)
    }
    paintPacked(
      buf,
      tiePack,
      spec.tie.bow ? CROP_Y['tie-bow'] : CROP_Y['tie-long'],
      tieShader(spec.tie.hex, spec.tie.weave)
    )
  }

  // Draw Z0..Z3 + Z2.5 vector shirt details (collar, standalone placket & chest pocket) BEFORE jacket coat Z4!
  const canvas = document.createElement('canvas')
  canvas.width = COMPOSE_W
  canvas.height = COMPOSE_H
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('atelier compositor: 2D context unavailable')
  ctx.putImageData(bufToImageData(buf), 0, 0)

  drawShirtDetails(ctx, spec)

  // Z4 jacket shell (+ waistcoat on 3pc) — skipped when commissioning a standalone Custom Shirt
  if (spec.cut !== 'shirt') {
    const coatBuf = newBuf()
    const jacketShMap = buildJacketShadingMap(
      cutPack,
      baseCut,
      spec.lapelType,
      spec.lapelWidth,
      spec.pockets,
      spec.buttonStance
    )
    const jacketCloth = makeCloth(spec.jacket)
    paintPacked(coatBuf, cutPack, 0, (x, y, sh, o) => jacketCloth.shade(x, y, sh, o), jacketShMap, 250, 875)

    const coatCanvas = document.createElement('canvas')
    coatCanvas.width = COMPOSE_W
    coatCanvas.height = COMPOSE_H
    const coatCtx = coatCanvas.getContext('2d')
    if (coatCtx) {
      coatCtx.putImageData(bufToImageData(coatBuf), 0, 0)
      ctx.drawImage(coatCanvas, 0, 0)
    }

    // Z5 suit hardware
    if (spec.pocketSquare) drawPocketSquare(ctx, spec.pocketSquare.hex, spec.pocketSquare.border)
    for (const [x, y, r] of resolveButtons(baseCut, spec.buttonStance)) drawButton(ctx, x, y, r, spec.buttons)
  }

  for (const [x, y] of CUFF_LINKS_BY_CUT[spec.cut]) {
    drawCuffLink(ctx, x, y, spec.cuffLinks, spec.shirtCuff ?? 'barrel')
  }

  // Z6 master hands + head on top – never tinted, never shifted
  ctx.drawImage(handsIm, 0, CROP_Y.hands)
  ctx.drawImage(headIm, 0, CROP_Y.head)
  return canvas
}

/* LRU blob-URL cache keyed by full compositeKey(spec) */
const urlCache = new Map<string, Promise<string>>()
const URL_CACHE_LIMIT = 40

export function composeModelUrl(spec: CompositeSpec): Promise<string> {
  const key = compositeKey(spec)
  const hit = urlCache.get(key)
  if (hit) {
    urlCache.delete(key)
    urlCache.set(key, hit)
    return hit
  }
  const p = renderComposite(spec).then(
    (canvas) =>
      new Promise<string>((resolve, reject) => {
        canvas.toBlob((blob) => {
          if (!blob) {
            reject(new Error('atelier compositor: toBlob failed'))
            return
          }
          resolve(URL.createObjectURL(blob))
        }, 'image/png')
      })
  )
  p.catch(() => urlCache.delete(key))
  urlCache.set(key, p)
  while (urlCache.size > URL_CACHE_LIMIT) {
    const oldest = urlCache.keys().next().value as string
    const old = urlCache.get(oldest)
    urlCache.delete(oldest)
    old?.then((u) => setTimeout(() => URL.revokeObjectURL(u), 4000)).catch(() => undefined)
  }
  return p
}

/** 1×1 transparent GIF – identical on server and client, so SSR/hydration never mismatch. */
export const BLANK_MODEL_SRC =
  'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7'
