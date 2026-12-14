import type {
  AtelierFabric,
  AtelierGarment,
  AtelierOption,
  PriceBreakdown,
  PriceLineItem,
  SuitDesignState,
} from './atelier-types'

export interface ValidationResult {
  design: SuitDesignState
  notices: string[]
}

/**
 * Enforces tailoring compatibility rules on both client and server
 * (e.g., shawl collar availability, tuxedo pocket rules, double-breasted button stance).
 */
export function validateAndNormalizeDesign(
  input: SuitDesignState,
  garments: AtelierGarment[],
  fabrics: AtelierFabric[]
): ValidationResult {
  const notices: string[] = []
  const design: SuitDesignState = structuredClone(input)

  const garmentExists = garments.some((g) => g.code === design.garment && g.active)
  if (!garmentExists && garments.length > 0) {
    design.garment = garments[0].code
    notices.push('Selected garment unavailable; reset to default garment.')
  }

  const fabricExists = fabrics.some((f) => f.id === design.fabricId && f.active)
  if (!fabricExists && fabrics.length > 0) {
    design.fabricId = fabrics[0].id
    notices.push('Selected cloth unavailable; reset to primary house cloth.')
  }

  const isTuxedo = design.garment === 'tuxedo'
  const isTrousersOnly = design.garment === 'trousers'
  const isWaistcoatOnly = design.garment === 'waistcoat'
  const isShirtOnly = design.garment === 'shirt'

  // Ties & bowties removed from custom studio; coerce legacy tie to open collar unless needed otherwise
  if (design.completeTheLook.tie && design.completeTheLook.tie !== 'none') {
    design.completeTheLook.tie = 'none'
  }
  if (!design.completeTheLook.shirtCollar) {
    design.completeTheLook.shirtCollar = 'spread'
  }
  if (!design.completeTheLook.shirtPocket) {
    design.completeTheLook.shirtPocket = 'none'
  }
  if (!design.completeTheLook.shirtCuff) {
    design.completeTheLook.shirtCuff = 'barrel'
  }

  if (!isTrousersOnly && !isWaistcoatOnly && !isShirtOnly) {
    // Double-breasted rules
    if (design.style.breasted === 'double') {
      if (
        design.style.buttons !== '4x2-db' &&
        design.style.buttons !== '6x2-db'
      ) {
        design.style.buttons = '6x2-db'
      }
      if (design.style.lapelType === 'notch') {
        design.style.lapelType = 'peak'
        notices.push('Double-breasted jackets automatically use a Peak lapel for balance.')
      }
      if (design.style.lapelType === 'shawl' && !isTuxedo) {
        design.style.lapelType = 'peak'
        notices.push('Shawl collars on double-breasted styles are reserved for Tuxedo commissions.')
      }
    } else {
      if (
        design.style.buttons === '4x2-db' ||
        design.style.buttons === '6x2-db'
      ) {
        design.style.buttons = '2-btn'
      }
      // Shawl collar is only offered on Tuxedo or 1-button single-breasted evening jackets
      if (design.style.lapelType === 'shawl' && !isTuxedo && design.style.buttons !== '1-btn') {
        design.style.buttons = '1-btn'
        notices.push('Shawl collar requires a 1-button evening stance; adjusted automatically.')
      }
    }

    // Tuxedo strict evening rules
    if (isTuxedo) {
      if (design.style.lapelType === 'notch') {
        design.style.lapelType = 'shawl'
        notices.push('Evening Tuxedos pair exclusively with Shawl or Peak lapels.')
      }
      if (design.jacketDetails.pockets === 'patch') {
        design.jacketDetails.pockets = 'jetted'
        notices.push('Patch pockets are not offered on formal Tuxedos; updated to Jetted pockets.')
      }
      if (design.lining.elbowPatches !== 'none') {
        design.lining.elbowPatches = 'none'
        notices.push('Contrast elbow patches are removed for formal Tuxedo commissions.')
      }
    }
  }

  // Normalize Sleeve Cuffs to ('classic' | 'functional') and Internal Lining to ('full' | 'half' | 'no-lining')
  if (
    design.jacketDetails.sleeveButtons !== 'classic' &&
    design.jacketDetails.sleeveButtons !== 'functional'
  ) {
    design.jacketDetails.sleeveButtons =
      design.jacketDetails.sleeveButtons === 'working-4' ||
      design.jacketDetails.sleeveButtons === 'working-5' ||
      design.jacketDetails.sleeveButtons === 'kissing-4'
        ? 'functional'
        : 'classic'
  }
  const legacyLining = design.lining as {
    style?: string
    interlining?: string
  }
  if (
    legacyLining.style !== 'full' &&
    legacyLining.style !== 'half' &&
    legacyLining.style !== 'no-lining'
  ) {
    design.lining.style =
      legacyLining.interlining === 'half' || legacyLining.interlining === 'no-lining'
        ? legacyLining.interlining
        : 'full'
  }
  if ('interlining' in legacyLining) {
    delete legacyLining.interlining
  }
  design.measurements = {
    unit: design.measurements?.unit === 'in' ? 'in' : 'cm',
    jacketLength: design.measurements?.jacketLength || '',
    chest: design.measurements?.chest || '',
    shoulder: design.measurements?.shoulder || '',
    waist: design.measurements?.waist || '',
    hip: design.measurements?.hip || '',
    sleeveLength: design.measurements?.sleeveLength || '',
    trouserWaist: design.measurements?.trouserWaist || '',
    trouserHip: design.measurements?.trouserHip || '',
    trouserOutseam: design.measurements?.trouserOutseam || '',
    trouserInseam: design.measurements?.trouserInseam || '',
    trouserBottomRound: design.measurements?.trouserBottomRound || '',
    seat: design.measurements?.seat || '',
    neck: design.measurements?.neck || '',
    garmentUploadNote: design.measurements?.garmentUploadNote || '',
    photoReferenceNote: design.measurements?.photoReferenceNote || '',
  }

  return { design, notices }
}

export function computeDesignPricing(
  design: SuitDesignState,
  garments: AtelierGarment[],
  fabrics: AtelierFabric[],
  options: AtelierOption[]
): PriceBreakdown {
  const garment =
    garments.find((g) => g.code === design.garment) || garments[0]
  const fabric =
    fabrics.find((f) => f.id === design.fabricId) || fabrics[0]

  const baseInr = garment ? garment.baseInr : 0
  const baseAed = garment ? garment.baseAed : 0

  const isShirtOnly = design.garment === 'shirt'
  // Trousers / Waistcoat only use proportional fabric delta; standalone Custom Shirt does not charge suit wool fabric
  const fabricScale =
    isShirtOnly ? 0 : design.garment === 'trousers' || design.garment === 'waistcoat' ? 0.35 : 1
  const fabricInr = fabric ? Math.round(fabric.priceInr * fabricScale) : 0
  const fabricAed = fabric ? Math.round(fabric.priceAed * fabricScale) : 0

  const lineItems: PriceLineItem[] = []
  if (garment) {
    lineItems.push({
      label: garment.name,
      detail: garment.subtitle,
      inr: baseInr,
      aed: baseAed,
    })
  }
  if (fabric && fabricScale > 0) {
    lineItems.push({
      label: fabric.name,
      detail: `${fabric.mill} · ${fabric.gsm} gsm`,
      inr: fabricInr,
      aed: fabricAed,
    })
  }

  const findOpt = (stepKey: string, groupKey: string, id: string) =>
    options.find(
      (o) => o.stepKey === stepKey && o.groupKey === groupKey && o.id === id
    )

  const hasJacket =
    design.garment !== 'trousers' && design.garment !== 'waistcoat' && !isShirtOnly
  const hasTrousers =
    design.garment !== 'blazer' && design.garment !== 'waistcoat' && !isShirtOnly
  const hasWaistcoat =
    design.garment === '3-piece' || design.garment === 'waistcoat'

  const optionPairs: Array<[string, string, string, boolean]> = [
    ['style', 'breasted', design.style.breasted, hasJacket],
    ['style', 'lapelType', design.style.lapelType, hasJacket],
    ['jacketDetails', 'pockets', design.jacketDetails.pockets, hasJacket],
    ['jacketDetails', 'sleeveButtons', design.jacketDetails.sleeveButtons, hasJacket],
    ['trousers', 'pleats', design.trousers.pleats, hasTrousers],
    ['trousers', 'waistband', design.trousers.waistband, hasTrousers],
    ['waistcoat', 'buttons', design.waistcoat.buttons, hasWaistcoat],
    ['waistcoat', 'neckline', design.waistcoat.neckline, hasWaistcoat],
    ['waistcoat', 'backMaterial', design.waistcoat.backMaterial, hasWaistcoat],
    ['lining', 'style', design.lining.style, hasJacket],
  ]

  let optionsInr = 0
  let optionsAed = 0

  for (const [stepKey, groupKey, id, enabled] of optionPairs) {
    if (!enabled) continue
    const opt = findOpt(stepKey, groupKey, id)
    if (opt && (opt.priceInr > 0 || opt.priceAed > 0)) {
      optionsInr += opt.priceInr
      optionsAed += opt.priceAed
      lineItems.push({
        label: opt.label,
        detail: stepKey,
        inr: opt.priceInr,
        aed: opt.priceAed,
      })
    }
  }

  const accessoriesInr = 0
  const accessoriesAed = 0

  return {
    baseInr,
    baseAed,
    fabricInr,
    fabricAed,
    optionsInr,
    optionsAed,
    accessoriesInr,
    accessoriesAed,
    totalInr: baseInr + fabricInr + optionsInr + accessoriesInr,
    totalAed: baseAed + fabricAed + optionsAed + accessoriesAed,
    deliveryEstimate: garment?.deliveryDays || '4–5 weeks',
    lineItems,
  }
}

export function formatAtelierPrice(
  inr: number,
  aed: number,
  currency: 'INR' | 'AED'
): string {
  if (currency === 'INR') {
    return `₹${inr.toLocaleString('en-IN')}`
  }
  return `AED ${aed.toLocaleString('en-US')}`
}
