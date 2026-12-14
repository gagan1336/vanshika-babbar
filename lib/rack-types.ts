import type { SuitDesignState } from './atelier-types'

export type RackOccasion =
  | 'Boardroom'
  | 'Wedding'
  | 'Evening'
  | 'Travel'
  | 'Black Tie'

export interface RackHotspot {
  id: string
  xPct: number
  yPct: number
  title: string
  material: string
  detail: string
  swatchHex: string
  secondaryHex: string
  pattern: string
}

export interface RackComponentItem {
  sku: string
  hotspotId: string
  role: 'Jacket' | 'Trousers' | 'Waistcoat' | 'Shirt' | 'Shoes' | 'Accessory'
  name: string
  fabric: string
  mill: string
  priceInr: number
  priceAed: number
  sizes: string[]
  inStock: boolean
  imageUrl: string
}

export interface RackPairOption {
  id: string
  slot: 'Shirt' | 'Tie' | 'Shoes'
  name: string
  fabric: string
  swatchHex: string
  priceInr: number
  priceAed: number
}

export interface RackLook {
  id: string
  number: string
  slug: string
  name: string
  tagline: string
  fabricSummary: string
  occasions: RackOccasion[]
  imageUrl: string
  assetStatus: string
  depthLayer: 'near' | 'mid' | 'far'
  vanshikaNote: string
  hotspots: RackHotspot[]
  components: RackComponentItem[]
  pairOptions: RackPairOption[]
  customiseDesign: SuitDesignState
  inStock: boolean
  featured: boolean
  active: boolean
  sortOrder: number
  seoTitle: string
  seoDescription: string
}
