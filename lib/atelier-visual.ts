import type { AtelierFabric, AtelierOption, SuitDesignState } from './atelier-types'
import type {
  ButtonMaterial,
  ButtonStance,
  ClothSpec,
  CompositeCut,
  CompositeSpec,
  CuffLinkKind,
  JacketPocketStyle,
  LapelType,
  LapelWidth,
  ShirtCollarStyle,
  ShirtCuffStyle,
  ShirtPocketStyle,
  ShirtWeave,
  TrouserCuffStyle,
  TrouserPleatStyle,
} from './atelier-compositor'
import { materialFromFabric, weaveFromPattern } from './atelier-compositor'

/**
 * Pure (SSR-safe) mapping from `SuitDesignState` to the canvas compositor spec.
 * No browser APIs are touched here, so it can run during render.
 */

interface CutTraits {
  garment: SuitDesignState['garment'][]
  breasted: 'single' | 'double'
  lapel: SuitDesignState['style']['lapelType']
  buttons: SuitDesignState['style']['buttons'][]
  arcIndex: number
}

/** The five tailored suit silhouettes that exist as photographic shading plates (plus 'shirt' derived from 'sb'). */
export const CUT_TRAITS: Record<Exclude<CompositeCut, 'shirt'>, CutTraits> = {
  db: { garment: ['2-piece'], breasted: 'double', lapel: 'peak', buttons: ['6x2-db', '4x2-db'], arcIndex: 0 },
  sb: { garment: ['2-piece'], breasted: 'single', lapel: 'notch', buttons: ['2-btn', '3-btn'], arcIndex: 1 },
  '3pc': { garment: ['3-piece'], breasted: 'single', lapel: 'peak', buttons: ['2-btn', '3-btn'], arcIndex: 2 },
  blz: { garment: ['blazer'], breasted: 'single', lapel: 'notch', buttons: ['2-btn', '3-btn'], arcIndex: 3 },
  tux: { garment: ['tuxedo'], breasted: 'single', lapel: 'shawl', buttons: ['1-btn'], arcIndex: 4 },
}

/**
 * Exhaustive mapping matrix from `(garment × breasted × lapel × buttons)` -> 5 aligned photographic plates (`CompositeCut`):
 *
 *  Garment                | Breasted | Lapel             | Buttons           | Selected Plate | Notes
 *  -----------------------|----------|-------------------|-------------------|----------------|-----------------------------------------
 *  2-piece                | single   | notch/peak/shawl  | 1-btn/2-btn/3-btn | 'sb'           | Single-breasted suit body + lapel overlay
 *  2-piece                | double   | peak/shawl        | 4x2-db / 6x2-db   | 'db'           | Double-breasted overlap plate
 *  3-piece                | single   | notch/peak/shawl  | 1-btn/2-btn/3-btn | '3pc'          | Includes tailored waistcoat layer
 *  3-piece                | double   | peak/shawl        | 4x2-db / 6x2-db   | '3pc' (or 'db')| '3pc' dominates on garment (+5); wait: keep waistcoat plate '3pc'
 *  blazer                 | single   | notch/peak/shawl  | 1-btn/2-btn/3-btn | 'blz'          | Jacket plate; contrast trousers optional
 *  blazer                 | double   | peak/shawl        | 4x2-db / 6x2-db   | 'db'           | Double overlap dominates when breasted='double'
 *  tuxedo                 | single   | shawl/peak        | 1-btn/2-btn/3-btn | 'tux'          | Satin-faced evening dinner jacket plate
 *  tuxedo                 | double   | peak/shawl        | 4x2-db / 6x2-db   | 'tux'          | Garment 'tuxedo' keeps evening silhouette
 *  shirt                  | any      | any               | any               | 'shirt'        | Custom dress shirt body derived from 'sb' + tucked trousers
 *  trousers / waistcoat   | any      | any               | any               | 'sb'           | Standalone garments preview on neutral 'sb' frame
 *  womens-suit            | any      | any               | any               | 'sb'/'db'      | Previewed on neutral 'sb'/'db' studio silhouette
 *
 * Beyond selecting the base silhouette plate, `style.lapelType`, `style.lapelWidth`,
 * `style.buttons`, `jacketDetails.pockets`, `trousers.pleats`, `trousers.cuffs`,
 * `shirtCollar`, `shirtPocket`, and `shirtCuff` are procedurally drawn onto the 524x1360 buffer.
 */
export function resolveCut(design: SuitDesignState): CompositeCut {
  if (design.garment === 'shirt') return 'shirt'
  if (design.garment === 'tuxedo') return 'tux'
  if (design.garment === '3-piece') return '3pc'
  if (design.style.breasted === 'double' && (design.garment === '2-piece' || design.garment === 'blazer' || design.garment === 'womens-suit')) {
    return 'db'
  }
  if (design.garment === 'blazer') return 'blz'
  return 'sb'
}

export interface TrouserSwatchInput {
  id: string
  hex: string
}

export interface VisualContext {
  fabrics: Pick<AtelierFabric, 'id' | 'pattern' | 'material' | 'swatchHex' | 'secondaryHex'>[]
  options: Pick<AtelierOption, 'id' | 'groupKey' | 'swatchHex'>[]
  trouserSwatches: TrouserSwatchInput[]
}

const SHIRT_WEAVE: Record<string, ShirtWeave> = {
  none: 'poplin',
  'white-poplin': 'poplin',
  'ivory-poplin': 'poplin',
  'sky-twill': 'twill',
  'ice-herringbone': 'herringbone',
  'cream-silk': 'silk',
  'sand-oxford': 'twill',
  'charcoal-poplin': 'poplin',
  'midnight-navy': 'twill',
}
const TROUSER_MATERIAL: Record<string, ClothSpec['material']> = {
  ivory: 'linen',
  sand: 'wool',
  espresso: 'wool',
  charcoal: 'flannel',
  pinstripe: 'flannel',
  navy: 'wool',
}

function optionHex(
  options: VisualContext['options'],
  groupKey: string,
  id: string,
  fallback: string
): string {
  const o = options.find((x) => x.groupKey === groupKey && x.id === id)
  return o?.swatchHex || fallback
}

function lighten(hex: string, k: number): string {
  const n = parseInt(hex.replace('#', '').padEnd(6, '0'), 16)
  const ch = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((c) => Math.round(c + (255 - c) * k))
  return `#${ch.map((c) => c.toString(16).padStart(2, '0')).join('')}`
}

const FALLBACK_FABRIC = { primary: '#6E635B', secondary: '#B59663' }

export function buildCompositeSpec(design: SuitDesignState, ctx: VisualContext): CompositeSpec {
  const cut = resolveCut(design)
  const fab = ctx.fabrics.find((f) => f.id === design.fabricId)
  const jacket: ClothSpec = {
    weave: weaveFromPattern(fab?.pattern ?? 'Solid'),
    material: materialFromFabric(design.fabricId, fab?.material ?? 'Wool'),
    primary: fab?.swatchHex || FALLBACK_FABRIC.primary,
    secondary: fab?.secondaryHex || FALLBACK_FABRIC.secondary,
  }

  const contrastId = design.trousers.contrastCloth
  const swatch =
    contrastId && contrastId !== 'match'
      ? ctx.trouserSwatches.find((s) => s.id === contrastId)
      : undefined
  const trousers: ClothSpec | null = swatch
    ? {
        weave: swatch.id === 'pinstripe' ? 'pinstripe' : 'solid',
        material: TROUSER_MATERIAL[swatch.id] ?? 'wool',
        primary: swatch.hex,
        secondary: swatch.id === 'pinstripe' ? '#D6D0C6' : lighten(swatch.hex, 0.45),
      }
    : null

  const shirtId = design.completeTheLook.shirt

  const sq = design.completeTheLook.pocketSquare
  let pocketSquare: CompositeSpec['pocketSquare'] = null
  if (cut !== 'shirt') {
    if (sq === 'ivory-linen') {
      pocketSquare = { hex: optionHex(ctx.options, 'pocketSquare', sq, '#F3EDE2'), border: null }
    } else if (sq === 'gold-bordered-silk') {
      pocketSquare = { hex: '#43271B', border: optionHex(ctx.options, 'pocketSquare', sq, '#C5A060') }
    } else if (sq === 'oxblood-silk') {
      pocketSquare = { hex: optionHex(ctx.options, 'pocketSquare', sq, '#6B222C'), border: '#9a4a55' }
    }
  }

  return {
    cut,
    jacket,
    trousers,
    shirt: {
      hex: optionHex(ctx.options, 'shirt', shirtId, '#FAF8F5'),
      weave: SHIRT_WEAVE[shirtId] ?? 'poplin',
    },
    shirtCollar: (design.completeTheLook.shirtCollar ?? 'spread') as ShirtCollarStyle,
    shirtPocket: (design.completeTheLook.shirtPocket ?? 'none') as ShirtPocketStyle,
    shirtCuff: (design.completeTheLook.shirtCuff ?? 'barrel') as ShirtCuffStyle,
    tie: null,
    closedCollar: false,
    lapelType: (design.style.lapelType ?? 'notch') as LapelType,
    lapelWidth: (design.style.lapelWidth ?? 'classic') as LapelWidth,
    pockets: (design.jacketDetails.pockets ?? 'flap') as JacketPocketStyle,
    trouserPleats: (design.trousers.pleats ?? 'single-pleat') as TrouserPleatStyle,
    trouserCuff: (design.trousers.cuffs ?? 'plain-hem') as TrouserCuffStyle,
    cuffLinks: (design.buttons.cuffLinks ?? 'none') as CuffLinkKind,
    pocketSquare,
    buttons: design.buttons.material as ButtonMaterial,
    buttonStance: design.style.buttons as ButtonStance,
  }
}
