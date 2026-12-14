import fs from 'node:fs'
import path from 'node:path'

export interface ConfiguratorLayerSpec {
  view: string
  src: string
  zIndex: number
}

export interface ConfiguratorOptionDef {
  id: string
  stepKey: string
  group: string
  label: string
  description: string
  priceDelta: { INR: number; AED: number }
  isDefault?: boolean
  tag?: 'Vanshika recommends' | 'Popular'
  requires?: string[]
  excludes?: string[]
  layers: ConfiguratorLayerSpec[]
}

export interface ConfiguratorFabricDef {
  id: string
  name: string
  mill: string
  country: string
  composition: string
  weightGsm: number
  season: 'Summer' | 'All-Season' | 'Winter'
  pattern: string
  colourFamily: string
  material: string
  priceTier: number
  priceDelta: { INR: number; AED: number }
  swatchHex: string
  secondaryHex: string
  textureSrc: string
  thumbSrc: string
  modelTryOnImg: string
  story: string
}

export interface ConfiguratorGarmentDef {
  id: string
  code: string
  name: string
  subtitle: string
  basePrice: { INR: number; AED: number }
  deliveryDays: string
  steps: string[]
}

export interface ConfiguratorStepDef {
  id: string
  index: number
  title: string
  shortTitle: string
}

export interface ConfiguratorData {
  version: string
  brand: string
  pricing: {
    formula: string
    currencies: ('INR' | 'AED')[]
    note: string
  }
  garments: ConfiguratorGarmentDef[]
  steps: ConfiguratorStepDef[]
  fabrics: ConfiguratorFabricDef[]
  options: ConfiguratorOptionDef[]
  rules: {
    shawlLapelRestrictedTo: string[]
    doubleBreastedHides: string[]
    tuxedoExcludes: string[]
    waistcoatConditionalOn: string[]
  }
  lifestylePresets: {
    slug: string
    occasion: string
    title: string
    subtitle: string
    stylingTip: string
  }[]
}

let cachedConfigurator: ConfiguratorData | null = null

export function getConfiguratorData(): ConfiguratorData {
  if (cachedConfigurator) return cachedConfigurator
  const filePath = path.join(process.cwd(), 'data', 'configurator.json')
  const raw = fs.readFileSync(filePath, 'utf8')
  cachedConfigurator = JSON.parse(raw) as ConfiguratorData
  return cachedConfigurator
}
