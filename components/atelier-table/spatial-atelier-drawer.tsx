'use client'

import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react'
import {
  Calendar,
  Check,
  Columns3,
  Layers,
  PanelLeftClose,
  Printer,
  RotateCcw,
  Ruler,
  Scissors,
  Search,
  Share2,
  Shirt,
  ShoppingBag,
  SlidersHorizontal,
  Sparkles,
  Undo2,
  X,
} from 'lucide-react'
import type {
  AtelierFabric,
  AtelierGarment,
  AtelierOption,
  GarmentCode,
  PriceBreakdown,
  SignatureLook,
  SuitDesignState,
} from '@/lib/atelier-types'
import { formatAtelierPrice } from '@/lib/atelier-engine'
import { useAtelierStore } from '@/lib/use-atelier-store'
import {
  COAT_MEASUREMENT_FIELDS,
  TROUSER_MEASUREMENT_FIELDS,
} from '@/components/suit-size-chart'
import {
  FitMethodIcon,
  JacketIcon,
  MixFabricsIcon,
  PleatIcon,
} from '@/components/atelier-table/jacket-icon-system'

export type DockTabId = 'cloth' | 'style' | 'mix' | 'accents' | 'fit'

export type TryOnLayerZone = 'full' | 'pants' | 'shirt' | 'tie' | 'cuffs'

const DOCK_TABS: Array<{
  id: DockTabId
  label: string
  title: string
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>
}> = [
  { id: 'cloth', label: 'Fabric', title: 'Fabric', icon: Layers },
  { id: 'style', label: 'Style', title: 'Style', icon: Scissors },
  { id: 'mix', label: 'Mix', title: 'Mix & Match', icon: Shirt },
  { id: 'accents', label: 'Accents', title: 'Accents', icon: Sparkles },
  { id: 'fit', label: 'Fit', title: 'Fit & Order', icon: Ruler },
]

export const TROUSER_CONTRAST_SWATCHES: Array<{
  id: NonNullable<SuitDesignState['trousers']['contrastCloth']>
  label: string
  shortLabel: string
  hex: string
  modelSrc: string
  filter: string
  subtitle: string
}> = [
  { id: 'match', label: 'Match Jacket', shortLabel: 'Match', hex: 'transparent', modelSrc: '', filter: 'none', subtitle: 'Same fabric' },
  { id: 'ivory', label: 'Warm Ivory', shortLabel: 'Ivory', hex: '#EDE4D3', modelSrc: '/images/atelier-tryon/model-4.png', filter: 'none', subtitle: 'Ivory linen' },
  { id: 'sand', label: 'Sandstone', shortLabel: 'Sand', hex: '#9E8C7A', modelSrc: '/images/atelier-tryon/model-2.png', filter: 'none', subtitle: 'Taupe wool' },
  { id: 'espresso', label: 'Espresso', shortLabel: 'Espresso', hex: '#352118', modelSrc: '/images/atelier-tryon/model-1.png', filter: 'none', subtitle: 'Dark brown wool' },
  { id: 'charcoal', label: 'Slate Grey', shortLabel: 'Slate', hex: '#343538', modelSrc: '/images/atelier-tryon/model-1.png', filter: 'none', subtitle: 'Classic slate' },
  { id: 'pinstripe', label: 'Pinstripe', shortLabel: 'Stripe', hex: '#2E3033', modelSrc: '/images/atelier-tryon/model-3.png', filter: 'none', subtitle: 'Chalkstripe flannel' },
  { id: 'navy', label: 'Midnight Navy', shortLabel: 'Navy', hex: '#1A2334', modelSrc: '/images/atelier-tryon/model-5.png', filter: 'none', subtitle: 'Deep navy wool' },
]

function weaveClassForPattern(pattern: string): string {
  const p = pattern.toLowerCase()
  if (p.includes('pinstripe')) return 'vf-weave-pinstripe'
  if (p.includes('chalk')) return 'vf-weave-chalkstripe'
  if (p.includes('herringbone')) return 'vf-weave-herringbone'
  if (p.includes('houndstooth')) return 'vf-weave-houndstooth'
  if (p.includes('prince') || p.includes('check')) return 'vf-weave-pow'
  if (p.includes('windowpane')) return 'vf-weave-windowpane'
  if (p.includes('birdseye')) return 'vf-weave-birdseye'
  return 'vf-weave-solid'
}

/* ====== Keyboard Arrow Navigation for ARIA Radiogroups ====== */

function handleRadioGroupKeyDown(e: KeyboardEvent<HTMLElement>) {
  const keys = ['ArrowRight', 'ArrowLeft', 'ArrowDown', 'ArrowUp', 'Home', 'End']
  if (!keys.includes(e.key)) return
  const radios = Array.from(
    e.currentTarget.querySelectorAll<HTMLButtonElement>('[role="radio"]:not(:disabled)')
  )
  if (radios.length === 0) return
  const currentIdx = radios.findIndex((el) => el === document.activeElement)
  let nextIdx = currentIdx >= 0 ? currentIdx : 0
  if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
    nextIdx = (nextIdx + 1) % radios.length
  } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
    nextIdx = (nextIdx - 1 + radios.length) % radios.length
  } else if (e.key === 'Home') {
    nextIdx = 0
  } else if (e.key === 'End') {
    nextIdx = radios.length - 1
  }
  e.preventDefault()
  const target = radios[nextIdx]
  target.focus()
  target.click()
}

/* ====== Calm Line-Art Tailor Controls (64x88 / 96x88 SVG, top-left 18px badge, 2-line balanced labels) ====== */

function CheckCircleBadge() {
  return (
    <span className="vf-hk-check" aria-hidden="true">
      <Check className="h-3 w-3" strokeWidth={1.5} />
    </span>
  )
}

function OptionTile({
  active,
  disabled = false,
  wide = false,
  line1,
  line2,
  icon,
  onClick,
}: {
  active: boolean
  disabled?: boolean
  wide?: boolean
  line1: string
  line2?: string
  icon: React.ReactNode
  onClick: () => void
}) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={active}
      disabled={disabled}
      onClick={() => !disabled && onClick()}
      className={`vf-hk-item ${active ? 'is-active' : ''}`}
    >
      <span className={`vf-hk-icon ${wide ? 'vf-hk-icon-wide' : ''}`}>
        {active && <CheckCircleBadge />}
        {icon}
      </span>
      <span className="vf-hk-title">
        <span className="vf-hk-title-main">{line1}</span>
        {line2 && <span className="vf-hk-title-sub">{line2}</span>}
      </span>
    </button>
  )
}

/* ====== Sliding-Pill Segmented Control (40px high, radius 10, 300ms slide) ====== */

function SegmentedBar({
  label,
  valueLabel,
  note,
  items,
  selectedId,
  cols,
  onSelect,
}: {
  label: string
  valueLabel?: string
  note?: string
  items: Array<{ id: string; label: string; unit?: string; disabled?: boolean }>
  selectedId: string
  cols?: number
  onSelect: (id: string) => void
}) {
  if (items.length === 0) return null
  const colCount = cols ?? items.length
  const activeIdx = Math.max(
    0,
    items.findIndex((it) => it.id === selectedId)
  )
  return (
    <div className="vf-hk-section">
      <div className="vf-hk-label">
        <span>{label}</span>
        {valueLabel && <span className="vf-hk-val">{valueLabel}</span>}
      </div>
      <div
        role="radiogroup"
        aria-label={label}
        onKeyDown={handleRadioGroupKeyDown}
        className="vf-hk-seg"
        style={{ gridTemplateColumns: `repeat(${colCount}, minmax(0, 1fr))` }}
      >
        <span
          aria-hidden="true"
          className="vf-hk-seg-pill"
          style={{
            width: `calc((100% - 6px) / ${colCount})`,
            transform: `translateX(calc(${activeIdx % colCount} * 100%))`,
          }}
        />
        {items.map((it) => {
          const isActive = it.id === selectedId
          return (
            <button
              key={it.id}
              type="button"
              role="radio"
              aria-checked={isActive}
              disabled={it.disabled}
              onClick={() => !it.disabled && onSelect(it.id)}
              className={`vf-hk-seg-btn ${isActive ? 'is-active' : ''}`}
            >
              <span>{it.label}</span>
              {it.unit && <span className="vf-hk-seg-btn-unit">{it.unit}</span>}
            </button>
          )
        })}
      </div>
      {note && <p className="mt-2 text-[11px] italic text-[var(--muted)]">{note}</p>}
    </div>
  )
}

function OptionSegmentedGroup({
  title,
  note,
  stepKey,
  groupKey,
  selectedId,
  options,
  onSelect,
  cols = 3,
  disabledIds = [],
}: {
  title: string
  note?: string
  stepKey: string
  groupKey: string
  selectedId: string
  options: AtelierOption[]
  onSelect: (id: string, opt: AtelierOption) => void
  cols?: number
  disabledIds?: string[]
}) {
  const groupOpts = options.filter(
    (o) => o.stepKey === stepKey && o.groupKey === groupKey && o.active
  )
  if (groupOpts.length === 0) return null

  const compact = (lbl: string): { label: string; unit?: string } => {
    const unitMatch = lbl.match(/^(.+?)\s*\(([^)]*cm)\)$/i)
    if (unitMatch) {
      return { label: unitMatch[1].trim(), unit: unitMatch[2].trim() }
    }
    const clean = lbl
      .replace('Slim Tailored', 'Slim')
      .replace('House Tailored', 'House Tailored')
      .replace('Classic Ease', 'Classic')
      .replace('Natural Soft Shoulder', 'Natural Soft')
      .replace('Roped Architectural Shoulder', 'Roped')
      .replace('Soft Chest Drape', 'Soft Drape')
      .replace('Structured Break-Line', 'Structured')
      .replace('Curved Front Quarters', 'Curved')
      .replace('Straight Cut Hem', 'Straight Cut')
      .replace('4 Working Surgeon Cuffs', '4 Working')
      .replace('5 Working Surgeon Cuffs', '5 Working')
      .replace('4 Kissing Working Cuffs', '4 Kissing')
      .replace('Working 4-Button', '4 Working')
      .replace('Working 5-Button', '5 Working')
      .replace('Kissing 4-Button', 'Kissing 4')
      .replace('4.5 cm Turn-Up Cuffs', 'Turn-Up Cuffs')
      .replace('Turn-Up (4cm Cuff)', '4cm Cuff')
      .replace('Plain Blind Hem', 'Plain Hem')
      .replace('Plain Clean Hem', 'Plain Hem')
      .replace('Extended Tab Waistband', 'Extended Tab')
      .replace('High-Rise Gurkha / Tall Band', 'High Rise')
      .replace('Standard Tailored Band', 'Standard')
      .replace('Extended Tab', 'Extended')
      .replace('High Rise (Braces)', 'High Rise')
      .replace('Standard Loop', 'Standard')
      .replace('Metal Side Adjusters', 'Side Adjusters')
      .replace('Tailored Belt Loops', 'Belt Loops')
      .replace('Quarter-Top Slant Pockets', 'Slant')
      .replace('On-Seam Formal Pockets', 'On-Seam')
      .replace('No Contrast Piping', 'None')
      .replace('Muted Gold Silk Piping', 'Gold Silk')
      .replace('Warm Ivory Silk Piping', 'Ivory Silk')
      .replace('No Elbow Patches', 'None')
      .replace('Chocolate Suede Patches', 'Choc Suede')
      .replace('Self-Fabric Patches', 'Self Cloth')
      .replace('No Footwear', 'None')
      .replace('Dark Chocolate Cap-Toe Oxford', 'Oxford')
      .replace('Warm Chestnut Penny Loafer', 'Loafer')
      .replace('Tailored V-Neck', 'V-Neck')
      .replace('Evening U-Neck', 'U-Neck')
      .replace('Lapelled Waistcoat', 'Lapelled')
      .replace('Slim Cut', 'Slim')
      .replace('Tailored House Cut', 'Tailored')
      .replace('Classic Generous Fit', 'Classic')
    return { label: clean }
  }

  return (
    <SegmentedBar
      label={title}
      note={note}
      selectedId={selectedId}
      cols={Math.min(cols, groupOpts.length)}
      items={groupOpts.map((o) => {
        const parsed = compact(o.label)
        return {
          id: o.id,
          label: parsed.label,
          unit: parsed.unit,
          disabled: disabledIds.includes(o.id),
        }
      })}
      onSelect={(id) => {
        const found = groupOpts.find((o) => o.id === id)
        if (found) onSelect(id, found)
      }}
    />
  )
}

export function SpatialMixDock({
  open,
  activeTab,
  onTabChange,
  onCollapse,
  garments,
  fabrics,
  options,
  pricing,
  onVisualChange,
  onOpenCheckout,
  onSaveAndShare,
  onOpenCompare,
  onDownloadPdf,
  cutOptions,
  activeCutIdx = 0,
  onSelectCut,
}: {
  open: boolean
  activeTab: DockTabId
  onTabChange: (tab: DockTabId) => void
  onCollapse: () => void
  garments: AtelierGarment[]
  fabrics: AtelierFabric[]
  options: AtelierOption[]
  signatureLooks?: SignatureLook[]
  optionTags?: Record<string, string>
  pricing: PriceBreakdown
  onVisualChange: (zone?: TryOnLayerZone) => void
  onOpenCheckout: (tab: 'fitting' | 'cart' | 'quote') => void
  onSaveAndShare: () => void
  onOpenCompare: () => void
  onDownloadPdf: () => void
  cutOptions?: string[]
  activeCutIdx?: number
  onSelectCut?: (idx: number) => void
}) {
  const {
    design,
    currency,
    historyPast,
    notices,
    compareSlots,
    updateDesign,
    undoDesign,
    resetDesign,
    addToCompare,
    clearNotices,
    triggerPriceDelta,
  } = useAtelierStore()

  const [fabricSearch, setFabricSearch] = useState('')
  const [filtersOpen, setFiltersOpen] = useState(false)
  const [materialFilter, setMaterialFilter] = useState<string>('All')
  const [patternFilter, setPatternFilter] = useState<string>('All')
  const [activeTapeZone, setActiveTapeZone] = useState<string>('coat length')
  const [isScrolling, setIsScrolling] = useState(false)
  const scrollRef = useRef<HTMLDivElement>(null)
  const scrollTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const scrollMemoryRef = useRef<Record<DockTabId, number>>({
    cloth: 0,
    style: 0,
    mix: 0,
    accents: 0,
    fit: 0,
  })
  const prevTabRef = useRef<DockTabId>(activeTab)

  useEffect(() => {
    const tabChanged = activeTab !== prevTabRef.current
    prevTabRef.current = activeTab

    const sc = scrollRef.current
    if (!sc || !tabChanged) return

    sc.scrollTo({ top: scrollMemoryRef.current[activeTab] ?? 0, behavior: 'auto' })
    sc.focus({ preventScroll: true })
  }, [activeTab])

  const handleCutTabClick = (idx: number) => {
    scrollMemoryRef.current[activeTab] = 0
    if (scrollRef.current) {
      scrollRef.current.scrollTop = 0
      scrollRef.current.focus({ preventScroll: true })
    }
    onSelectCut?.(idx)
  }

  useEffect(() => {
    return () => {
      if (scrollTimerRef.current) clearTimeout(scrollTimerRef.current)
    }
  }, [])

  const handleDockScroll = () => {
    if (scrollRef.current) {
      scrollMemoryRef.current[activeTab] = scrollRef.current.scrollTop
    }
    setIsScrolling(true)
    if (scrollTimerRef.current) clearTimeout(scrollTimerRef.current)
    scrollTimerRef.current = setTimeout(() => setIsScrolling(false), 900)
  }

  const filteredFabrics = useMemo(() => {
    const q = fabricSearch.trim().toLowerCase()
    return fabrics.filter((f) => {
      if (!f.active) return false
      if (materialFilter !== 'All' && f.material !== materialFilter) return false
      if (patternFilter !== 'All' && f.pattern !== patternFilter) return false
      if (q) {
        const hay = `${f.name} ${f.material} ${f.pattern} ${f.colorFamily} ${f.millOrigin}`.toLowerCase()
        if (!hay.includes(q)) return false
      }
      return true
    })
  }, [fabrics, materialFilter, patternFilter, fabricSearch])

  const activeGarment = garments.find((g) => g.code === design.garment) || garments[0]
  const activeFabric = fabrics.find((f) => f.id === design.fabricId) || fabrics[0]
  const activeTabMeta = DOCK_TABS.find((t) => t.id === activeTab) || DOCK_TABS[0]

  const isTuxedo = design.garment === 'tuxedo'
  const isDouble = design.style.breasted === 'double'
  const showWaistcoat = design.garment === '3-piece' || design.garment === 'waistcoat'
  const showCoatMeasurements = design.garment !== 'trousers'
  const showTrouserMeasurements =
    design.garment !== 'blazer' && design.garment !== 'waistcoat'
  const trouserContrast = design.trousers.contrastCloth || 'match'
  const activePantObj =
    TROUSER_CONTRAST_SWATCHES.find((t) => t.id === trouserContrast) || TROUSER_CONTRAST_SWATCHES[0]

  const applyUpdate = (
    updater: (prev: SuitDesignState) => SuitDesignState,
    label?: string,
    deltaInr = 0,
    deltaAed = 0,
    zone: TryOnLayerZone = 'full'
  ) => {
    updateDesign(updater, garments, fabrics, {
      triggerFabricWipe: true,
      triggerVirtualScan: true,
    })
    if (label && (deltaInr > 0 || deltaAed > 0)) {
      triggerPriceDelta(deltaInr, deltaAed, label)
    }
    onVisualChange(zone)
  }

  const activeButtonsNum: 1 | 2 | 3 | 4 | 6 =
    design.style.buttons === '1-btn'
      ? 1
      : design.style.buttons === '3-btn'
        ? 3
        : design.style.buttons === '4x2-db'
          ? 4
          : design.style.buttons === '6x2-db'
            ? 6
            : 2

  const styleTiles: Array<{
    id: string
    line1: string
    line2: string
    label: string
    garment: GarmentCode
    breasted: 'single' | 'double'
    buttons: SuitDesignState['style']['buttons']
    iconProps: {
      breasted?: 'single' | 'double'
      buttons?: 1 | 2 | 3 | 4 | 6
      lapel?: 'notch' | 'peak' | 'shawl'
      waistcoat?: boolean
      pocket?: 'flap' | 'jetted' | 'patch' | 'ticket'
      variant?: 'jacket' | 'shirt'
    }
    match: boolean
  }> = [
    {
      id: 'sb1',
      line1: 'Single-breasted',
      line2: '1 button',
      label: 'Single-breasted 1 button',
      garment: '2-piece',
      breasted: 'single',
      buttons: '1-btn',
      iconProps: { breasted: 'single', buttons: 1, lapel: design.style.lapelType },
      match:
        design.garment === '2-piece' &&
        design.style.breasted === 'single' &&
        design.style.buttons === '1-btn',
    },
    {
      id: 'sb2',
      line1: 'Single-breasted',
      line2: '2 buttons',
      label: 'Single-breasted 2 buttons',
      garment: '2-piece',
      breasted: 'single',
      buttons: '2-btn',
      iconProps: { breasted: 'single', buttons: 2, lapel: design.style.lapelType },
      match:
        design.garment === '2-piece' &&
        design.style.breasted === 'single' &&
        design.style.buttons === '2-btn',
    },
    {
      id: 'sb3',
      line1: 'Single-breasted',
      line2: '3 buttons',
      label: 'Single-breasted 3 buttons',
      garment: '2-piece',
      breasted: 'single',
      buttons: '3-btn',
      iconProps: { breasted: 'single', buttons: 3, lapel: design.style.lapelType },
      match:
        design.garment === '2-piece' &&
        design.style.breasted === 'single' &&
        design.style.buttons === '3-btn',
    },
    {
      id: 'db4',
      line1: 'Double-breasted',
      line2: '4 buttons',
      label: 'Double-breasted 4 buttons',
      garment: '2-piece',
      breasted: 'double',
      buttons: '4x2-db',
      iconProps: { breasted: 'double', buttons: 4, lapel: 'peak' },
      match:
        design.garment !== 'shirt' &&
        design.style.breasted === 'double' &&
        design.style.buttons === '4x2-db',
    },
    {
      id: 'db6',
      line1: 'Double-breasted',
      line2: '6 buttons',
      label: 'Double-breasted 6 buttons',
      garment: '2-piece',
      breasted: 'double',
      buttons: '6x2-db',
      iconProps: { breasted: 'double', buttons: 6, lapel: 'peak' },
      match:
        design.garment !== 'shirt' &&
        design.style.breasted === 'double' &&
        design.style.buttons !== '4x2-db',
    },
    {
      id: '3pc',
      line1: '3-Piece',
      line2: 'Suit',
      label: '3-Piece Suit',
      garment: '3-piece',
      breasted: 'single',
      buttons: '2-btn',
      iconProps: { breasted: 'single', buttons: 2, lapel: design.style.lapelType, waistcoat: true },
      match: design.garment === '3-piece',
    },
    {
      id: 'tux',
      line1: 'Evening',
      line2: 'Tuxedo',
      label: 'Evening Tuxedo',
      garment: 'tuxedo',
      breasted: 'single',
      buttons: '1-btn',
      iconProps: { breasted: 'single', buttons: 1, lapel: 'shawl' },
      match: design.garment === 'tuxedo',
    },
  ]

  const lapelTypeOpts = options.filter((o) => o.stepKey === 'style' && o.groupKey === 'lapelType' && o.active)
  const ventOpts = options.filter((o) => o.stepKey === 'jacketDetails' && o.groupKey === 'vents' && o.active)
  const liningOpts = options.filter(
    (o) =>
      o.stepKey === 'lining' &&
      o.groupKey === 'style' &&
      o.active &&
      (o.id === 'full' || o.id === 'half' || o.id === 'no-lining')
  )
  const pocketOpts = options.filter((o) => o.stepKey === 'jacketDetails' && o.groupKey === 'pockets' && o.active)
  const pleatOpts = options.filter((o) => o.stepKey === 'trousers' && o.groupKey === 'pleats' && o.active)
  const sleeveCuffOpts = options.filter(
    (o) =>
      o.stepKey === 'jacketDetails' &&
      o.groupKey === 'sleeveButtons' &&
      o.active &&
      (o.id === 'classic' || o.id === 'functional')
  )

  return (
    <aside
      data-panel="true"
      data-lenis-prevent=""
      className={`vf-dock ${open ? '' : 'is-collapsed'}`}
      aria-label="Custom Suit Builder"
    >
      {/* Floating Step Icons Outside Right Edge (Matching Hockerty) */}
      <nav className="vf-dock-spine" aria-label="Suit Steps">
        {DOCK_TABS.map((t) => {
          const Icon = t.icon
          const isActive = activeTab === t.id
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => onTabChange(t.id)}
              className={`vf-spine-btn ${isActive ? 'is-active' : ''}`}
            >
              <Icon className="h-[19px] w-[19px]" strokeWidth={isActive ? 1.85 : 1.35} />
              <span className="vf-spine-lbl">{t.label}</span>
            </button>
          )
        })}
      </nav>

      {/* Calm Ivory Left Configurator Panel (400px) */}
      <div className="vf-dock-body">
        <div className="vf-dock-head">
          <h2 className="vf-dock-head-title">{activeTabMeta.title}</h2>
          <div className="vf-dock-head-actions">
            <button
              type="button"
              onClick={() => {
                undoDesign()
                onVisualChange('full')
              }}
              disabled={historyPast.length === 0}
              title="Undo last change"
              aria-label="Undo last change"
              className="vf-dock-head-btn"
            >
              <Undo2 className="h-[18px] w-[18px]" strokeWidth={1.5} />
            </button>
            <button
              type="button"
              onClick={() => {
                resetDesign()
                onVisualChange('full')
              }}
              title="Reset to default suit"
              aria-label="Reset to default suit"
              className="vf-dock-head-btn"
            >
              <RotateCcw className="h-[18px] w-[18px]" strokeWidth={1.5} />
            </button>
            <button
              type="button"
              onClick={onCollapse}
              title="Collapse style panel"
              aria-label="Collapse style panel"
              className="vf-dock-head-btn"
            >
              <PanelLeftClose className="h-[18px] w-[18px]" strokeWidth={1.5} />
            </button>
          </div>
        </div>

        {cutOptions && cutOptions.length > 0 && onSelectCut && (
          <nav className="vf-dock-cuts" role="tablist" aria-label="Suit Categories">
            {cutOptions.map((label, idx) => (
              <button
                key={label}
                type="button"
                role="tab"
                aria-selected={activeCutIdx === idx}
                onClick={() => handleCutTabClick(idx)}
                className={`vf-dock-cut-tab ${activeCutIdx === idx ? 'is-active' : ''}`}
              >
                {label}
              </button>
            ))}
          </nav>
        )}

        {notices.length > 0 && (
          <div className="mx-[28px] mt-3 flex items-center justify-between gap-2 rounded-[8px] border border-[var(--line)] bg-[#F3EEE7] px-3 py-1.5 text-[11px] text-[var(--ink-2)]">
            <span className="truncate">{notices[notices.length - 1]}</span>
            <button
              type="button"
              onClick={clearNotices}
              title="Dismiss notification"
              aria-label="Dismiss note"
              className="shrink-0 text-[var(--muted)] hover:text-[var(--ink)]"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        <div
          ref={scrollRef}
          tabIndex={0}
          role="region"
          aria-label={`${activeTabMeta.title} customization options`}
          data-lenis-prevent=""
          onScroll={handleDockScroll}
          className={`vf-dock-scroll ${isScrolling ? 'is-scrolling' : ''}`}
        >
          {/* 1. FABRIC TAB */}
          {activeTab === 'cloth' && (
            <>
              <div className="flex flex-wrap items-center gap-2 sm:flex-nowrap">
                <div className="relative min-w-0 flex-1">
                  <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--muted)]" />
                  <input
                    type="text"
                    value={fabricSearch}
                    onChange={(e) => setFabricSearch(e.target.value)}
                    placeholder="Search fabrics by name or properties"
                    className="h-10 w-full rounded-[10px] border border-[var(--line-strong)] bg-white pl-8 pr-3 text-base text-[var(--ink)] placeholder:text-[var(--muted)] focus:border-[var(--ink)] focus:outline-none sm:text-[12px]"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => setFiltersOpen((v) => !v)}
                  className={`inline-flex h-10 items-center gap-1.5 rounded-[10px] border px-3 text-[12px] font-medium transition-colors ${
                    filtersOpen
                      ? 'border-[var(--ink)] bg-[var(--ink)] text-white'
                      : 'border-[var(--line-strong)] bg-white text-[var(--ink)] hover:border-[var(--ink)]'
                  }`}
                >
                  <SlidersHorizontal className="h-3.5 w-3.5" />
                  <span>Filters</span>
                </button>
                <span className="shrink-0 text-[11px] text-[var(--muted)]">
                  {filteredFabrics.length}/{fabrics.filter((f) => f.active).length}
                </span>
              </div>

              {filtersOpen && (
                <div className="mt-4 space-y-3 rounded-[10px] border border-[var(--line)] bg-[#F3EEE7] p-3">
                  <div>
                    <span className="mb-1.5 block text-[11px] font-medium text-[var(--ink)]">Material</span>
                    <div className="flex flex-wrap gap-1.5">
                      {['All', 'Wool', 'Wool-Silk', 'Linen', 'Cashmere Blend', 'Flannel', 'Velvet'].map((mat) => (
                        <button
                          key={mat}
                          type="button"
                          onClick={() => setMaterialFilter(mat)}
                          className={`rounded-[8px] border px-2 py-0.5 text-[11px] ${
                            materialFilter === mat
                              ? 'border-[var(--ink)] bg-[var(--ink)] text-white'
                              : 'border-[var(--line)] bg-white text-[var(--ink-2)]'
                          }`}
                        >
                          {mat}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <span className="mb-1.5 block text-[11px] font-medium text-[var(--ink)]">Weave</span>
                    <div className="flex flex-wrap gap-1.5">
                      {['All', 'Solid', 'Pinstripe', 'Chalk Stripe', 'Herringbone', 'Houndstooth', 'Prince of Wales Check', 'Windowpane', 'Birdseye', 'Sharkskin'].map((pat) => (
                        <button
                          key={pat}
                          type="button"
                          onClick={() => setPatternFilter(pat)}
                          className={`rounded-[8px] border px-2 py-0.5 text-[11px] ${
                            patternFilter === pat
                              ? 'border-[var(--ink)] bg-[var(--ink)] text-white'
                              : 'border-[var(--line)] bg-white text-[var(--ink-2)]'
                          }`}
                        >
                          {pat}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              <div className="mt-5 grid grid-cols-2 gap-x-3 gap-y-5 min-[400px]:grid-cols-3">
                {filteredFabrics.map((fab) => {
                  const active = fab.id === design.fabricId
                  const totalWithGarment =
                    (activeGarment?.baseInr || 0) + fab.priceInr
                  const totalAed = (activeGarment?.baseAed || 0) + fab.priceAed
                  return (
                    <button
                      key={fab.id}
                      type="button"
                      onClick={() =>
                        applyUpdate(
                          (prev) => ({ ...prev, fabricId: fab.id }),
                          fab.name,
                          fab.priceInr,
                          fab.priceAed,
                          'full'
                        )
                      }
                      className="group text-left"
                    >
                      <div
                        className={`vf-lux-swatch relative aspect-[1.55] w-full ${weaveClassForPattern(fab.pattern)} ${
                          active ? 'ring-2 ring-[var(--ink)] ring-offset-2 ring-offset-[var(--panel)]' : ''
                        }`}
                        style={{ backgroundColor: fab.swatchHex }}
                      >
                        <div
                          className={`absolute inset-0 flex flex-col items-center justify-center bg-[#2A1810]/35 px-1 text-center text-white transition-opacity ${
                            active ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
                          }`}
                        >
                          <span className="line-clamp-1 text-[11px] font-medium">
                            {fab.name.replace(' [Sample]', '').split(' ')[0]}
                          </span>
                          <span className="text-[11px] opacity-90">{fab.gsm}gsm</span>
                        </div>
                      </div>
                      <div className="mt-1.5 flex items-baseline justify-between gap-1">
                        <span className="truncate text-[12px] font-medium text-[var(--ink)]">
                          {fab.name.replace(' [Sample]', '')}
                        </span>
                        <span className="shrink-0 text-[11px] text-[var(--ink-2)]">
                          {formatAtelierPrice(totalWithGarment, totalAed, currency)}
                        </span>
                      </div>
                      <span className="block truncate text-[11px] text-[var(--muted)]">
                        {fab.pattern} · {fab.material}
                      </span>
                    </button>
                  )
                })}
              </div>
            </>
          )}

          {/* 2. STYLE TAB — Clean Calm Tailor Grid + Sliding Segmented Controls (configurator.json) */}
          {activeTab === 'style' && (
            <>
              <div className="vf-hk-section">
                <div className="vf-hk-label">
                  <span>Style</span>
                </div>
                <div
                  role="radiogroup"
                  aria-label="Style"
                  onKeyDown={handleRadioGroupKeyDown}
                  className="vf-hk-grid"
                >
                  {styleTiles.map((st) => (
                    <OptionTile
                      key={st.id}
                      active={st.match}
                      line1={st.line1}
                      line2={st.line2}
                      icon={<JacketIcon {...st.iconProps} />}
                      onClick={() =>
                        applyUpdate(
                          (prev) => ({
                            ...prev,
                            garment: st.garment,
                            style: {
                              ...prev.style,
                              breasted: st.breasted,
                              buttons: st.buttons,
                            },
                          }),
                          st.label,
                          0,
                          0,
                          'full'
                        )
                      }
                    />
                  ))}
                </div>
              </div>

              <div className="vf-hk-section">
                <div className="vf-hk-label">
                  <span>Mix &amp; match fabrics</span>
                </div>
                <div
                  role="radiogroup"
                  aria-label="Mix and match fabrics"
                  onKeyDown={handleRadioGroupKeyDown}
                  className="vf-hk-grid vf-hk-grid-wide"
                >
                  <OptionTile
                    wide
                    active={trouserContrast === 'match'}
                    line1="Same"
                    line2="fabric"
                    icon={<MixFabricsIcon contrast={false} />}
                    onClick={() =>
                      applyUpdate(
                        (prev) => ({
                          ...prev,
                          trousers: { ...prev.trousers, contrastCloth: 'match' },
                        }),
                        'Same Fabric',
                        0,
                        0,
                        'pants'
                      )
                    }
                  />
                  <OptionTile
                    wide
                    active={trouserContrast !== 'match'}
                    line1="Different"
                    line2="fabrics"
                    icon={<MixFabricsIcon contrast={true} />}
                    onClick={() =>
                      applyUpdate(
                        (prev) => ({
                          ...prev,
                          trousers: {
                            ...prev.trousers,
                            contrastCloth:
                              prev.trousers.contrastCloth && prev.trousers.contrastCloth !== 'match'
                                ? prev.trousers.contrastCloth
                                : 'ivory',
                          },
                        }),
                        'Different Fabrics',
                        0,
                        0,
                        'pants'
                      )
                    }
                  />
                </div>

                {trouserContrast !== 'match' && (
                  <div className="mt-4">
                    <span className="mb-2 block text-[12px] text-[var(--muted)]">
                      Trouser cloth: {activePantObj.label}
                    </span>
                    <div
                      role="radiogroup"
                      aria-label="Contrast trouser cloth"
                      onKeyDown={handleRadioGroupKeyDown}
                      className="grid grid-cols-3 gap-2 min-[380px]:grid-cols-6"
                    >
                      {TROUSER_CONTRAST_SWATCHES.filter((t) => t.id !== 'match').map((tc) => {
                        const active = trouserContrast === tc.id
                        return (
                          <button
                            key={tc.id}
                            type="button"
                            role="radio"
                            aria-checked={active}
                            aria-label={tc.label}
                            title={tc.label}
                            onClick={() =>
                              applyUpdate(
                                (prev) => ({
                                  ...prev,
                                  trousers: { ...prev.trousers, contrastCloth: tc.id },
                                }),
                                tc.label,
                                0,
                                0,
                                'pants'
                              )
                            }
                            className="flex flex-col items-center gap-1 rounded-[8px] p-0.5"
                          >
                            <span
                              className={`h-7 w-7 rounded-[6px] border border-[var(--line-strong)] ${
                                active ? 'ring-2 ring-[var(--ink)] ring-offset-1' : ''
                              }`}
                              style={{ backgroundColor: tc.hex }}
                            />
                          </button>
                        )
                      })}
                    </div>
                  </div>
                )}
              </div>

              <div className="vf-hk-section">
                <div className="vf-hk-label">
                  <span>Lapel style</span>
                </div>
                <div
                  role="radiogroup"
                  aria-label="Lapel style"
                  onKeyDown={handleRadioGroupKeyDown}
                  className="vf-hk-grid"
                >
                  {(lapelTypeOpts.length > 0
                    ? lapelTypeOpts
                    : [
                        { id: 'notch', label: 'Notch Lapel', priceInr: 0, priceAed: 0 },
                        { id: 'peak', label: 'Peak Lapel', priceInr: 0, priceAed: 0 },
                        { id: 'shawl', label: 'Shawl Collar', priceInr: 0, priceAed: 0 },
                      ]
                  ).map((opt) => {
                    const lp = opt.id as 'notch' | 'peak' | 'shawl'
                    const active = design.style.lapelType === lp
                    const disabled =
                      (isDouble && lp === 'notch') || (!isTuxedo && isDouble && lp === 'shawl')
                    const lapelName = lp === 'peak' ? 'Peak' : lp === 'shawl' ? 'Shawl' : 'Notch'
                    return (
                      <OptionTile
                        key={lp}
                        active={active}
                        disabled={disabled}
                        line1={lapelName}
                        line2="Lapel"
                        icon={
                          <JacketIcon
                            breasted={design.style.breasted}
                            buttons={activeButtonsNum}
                            lapel={lp}
                          />
                        }
                        onClick={() =>
                          applyUpdate(
                            (prev) => ({ ...prev, style: { ...prev.style, lapelType: lp } }),
                            opt.label,
                            opt.priceInr || 0,
                            opt.priceAed || 0,
                            'full'
                          )
                        }
                      />
                    )
                  })}
                </div>
              </div>

              <OptionSegmentedGroup
                title="Lapel width"
                stepKey="style"
                groupKey="lapelWidth"
                selectedId={design.style.lapelWidth}
                options={options}
                cols={3}
                onSelect={(id, opt) =>
                  applyUpdate(
                    (prev) => ({
                      ...prev,
                      style: {
                        ...prev.style,
                        lapelWidth: id as SuitDesignState['style']['lapelWidth'],
                      },
                    }),
                    opt.label,
                    0,
                    0,
                    'full'
                  )
                }
              />

              {ventOpts.length > 0 && (
                <div className="vf-hk-section">
                  <div className="vf-hk-label">
                    <span>Back vents</span>
                  </div>
                  <div
                    role="radiogroup"
                    aria-label="Back vents"
                    onKeyDown={handleRadioGroupKeyDown}
                    className="vf-hk-grid"
                  >
                    {ventOpts.map((opt) => {
                      const active = opt.id === design.jacketDetails.vents
                      const [line1, line2] =
                        opt.id === 'single'
                          ? ['Center Vent', 'Single back']
                          : opt.id === 'none'
                            ? ['No Vent', 'Clean back']
                            : ['Side Vents', 'Dual back']
                      return (
                        <OptionTile
                          key={opt.id}
                          active={active}
                          line1={line1}
                          line2={line2}
                          icon={
                            <JacketIcon
                              vent={
                                opt.id === 'single'
                                  ? 'single'
                                  : opt.id === 'none'
                                    ? 'none'
                                    : 'double'
                              }
                            />
                          }
                          onClick={() =>
                            applyUpdate(
                              (prev) => ({
                                ...prev,
                                jacketDetails: {
                                  ...prev.jacketDetails,
                                  vents: opt.id as SuitDesignState['jacketDetails']['vents'],
                                },
                              }),
                              opt.label,
                              opt.priceInr,
                              opt.priceAed,
                              'full'
                            )
                          }
                        />
                      )
                    })}
                  </div>
                  <p className="mt-2 text-[11px] italic text-[var(--muted)]">
                    Shown in your final spec, not on the preview
                  </p>
                </div>
              )}

              {pocketOpts.length > 0 && (
                <div className="vf-hk-section">
                  <div className="vf-hk-label">
                    <span>Jacket pockets</span>
                  </div>
                  <div
                    role="radiogroup"
                    aria-label="Jacket pockets"
                    onKeyDown={handleRadioGroupKeyDown}
                    className="vf-hk-grid"
                  >
                    {pocketOpts.map((opt) => {
                      const active = opt.id === design.jacketDetails.pockets
                      const disabled = isTuxedo && opt.id === 'patch'
                      const pType =
                        opt.id === 'jetted' || opt.id === 'patch' || opt.id === 'ticket'
                          ? opt.id
                          : 'flap'
                      const [line1, line2] =
                        pType === 'jetted'
                          ? ['Jetted', 'Besom']
                          : pType === 'patch'
                            ? ['Patch', 'Pocket']
                            : pType === 'ticket'
                              ? ['Flap &', 'Ticket']
                              : ['Flap', 'Tailored']
                      return (
                        <OptionTile
                          key={opt.id}
                          active={active}
                          disabled={disabled}
                          line1={line1}
                          line2={line2}
                          icon={
                            <JacketIcon
                              breasted={design.style.breasted}
                              buttons={activeButtonsNum}
                              lapel={design.style.lapelType}
                              pocket={pType}
                            />
                          }
                          onClick={() =>
                            applyUpdate(
                              (prev) => ({
                                ...prev,
                                jacketDetails: {
                                  ...prev.jacketDetails,
                                  pockets: opt.id as SuitDesignState['jacketDetails']['pockets'],
                                },
                              }),
                              opt.label,
                              opt.priceInr,
                              opt.priceAed,
                              'full'
                            )
                          }
                        />
                      )
                    })}
                  </div>
                </div>
              )}

              <SegmentedBar
                label="Sleeve cuffs"
                note="Shown in your final spec, not on the preview"
                cols={2}
                selectedId={
                  design.jacketDetails.sleeveButtons === 'functional' ? 'functional' : 'classic'
                }
                items={
                  sleeveCuffOpts.length === 2
                    ? sleeveCuffOpts.map((o) => ({ id: o.id, label: o.label }))
                    : [
                        { id: 'classic', label: 'Classic' },
                        { id: 'functional', label: 'Functional' },
                      ]
                }
                onSelect={(id) => {
                  const found = sleeveCuffOpts.find((o) => o.id === id)
                  applyUpdate(
                    (prev) => ({
                      ...prev,
                      jacketDetails: {
                        ...prev.jacketDetails,
                        sleeveButtons: id as 'classic' | 'functional',
                      },
                    }),
                    found?.label || (id === 'functional' ? 'Functional' : 'Classic'),
                    found?.priceInr || 0,
                    found?.priceAed || 0,
                    'full'
                  )
                }}
              />
            </>
          )}

          {/* 3. MIX & MATCH TAB — Trousers & Waistcoat */}
          {activeTab === 'mix' && (
            <>
              <div className="vf-hk-section">
                <div className="vf-hk-label">
                  <span>Trouser pleats</span>
                </div>
                <div
                  role="radiogroup"
                  aria-label="Trouser pleats"
                  onKeyDown={handleRadioGroupKeyDown}
                  className="vf-hk-grid"
                >
                  {pleatOpts.map((opt) => {
                    const active = opt.id === design.trousers.pleats
                    const [line1, line2] =
                      opt.id === 'single-pleat'
                        ? ['Single', 'Pleat']
                        : opt.id === 'double-pleat'
                          ? ['Double', 'Pleat']
                          : ['Flat Front', 'No pleat']
                    return (
                      <OptionTile
                        key={opt.id}
                        active={active}
                        line1={line1}
                        line2={line2}
                        icon={<PleatIcon pleat={opt.id} />}
                        onClick={() =>
                          applyUpdate(
                            (prev) => ({
                              ...prev,
                              trousers: {
                                ...prev.trousers,
                                pleats: opt.id as SuitDesignState['trousers']['pleats'],
                              },
                            }),
                            opt.label,
                            opt.priceInr,
                            opt.priceAed,
                            'pants'
                          )
                        }
                      />
                    )
                  })}
                </div>
              </div>

              <OptionSegmentedGroup
                title="Trouser hem"
                stepKey="trousers"
                groupKey="cuffs"
                selectedId={design.trousers.cuffs}
                options={options}
                cols={2}
                onSelect={(id, opt) =>
                  applyUpdate(
                    (prev) => ({
                      ...prev,
                      trousers: { ...prev.trousers, cuffs: id as SuitDesignState['trousers']['cuffs'] },
                    }),
                    opt.label,
                    0,
                    0,
                    'pants'
                  )
                }
              />

              <OptionSegmentedGroup
                title="Trouser waistband"
                note="Shown in your final spec, not on the preview"
                stepKey="trousers"
                groupKey="waistband"
                selectedId={design.trousers.waistband}
                options={options}
                cols={3}
                onSelect={(id, opt) =>
                  applyUpdate(
                    (prev) => ({
                      ...prev,
                      trousers: {
                        ...prev.trousers,
                        waistband: id as SuitDesignState['trousers']['waistband'],
                      },
                    }),
                    opt.label,
                    opt.priceInr,
                    opt.priceAed,
                    'pants'
                  )
                }
              />

              <OptionSegmentedGroup
                title="Waistband adjusters"
                note="Shown in your final spec, not on the preview"
                stepKey="trousers"
                groupKey="adjusters"
                selectedId={design.trousers.adjusters}
                options={options}
                cols={2}
                onSelect={(id, opt) =>
                  applyUpdate(
                    (prev) => ({
                      ...prev,
                      trousers: {
                        ...prev.trousers,
                        adjusters: id as SuitDesignState['trousers']['adjusters'],
                      },
                    }),
                    opt.label,
                    opt.priceInr,
                    opt.priceAed,
                    'pants'
                  )
                }
              />

              <OptionSegmentedGroup
                title="Trouser pockets"
                note="Shown in your final spec, not on the preview"
                stepKey="trousers"
                groupKey="pockets"
                selectedId={design.trousers.pockets}
                options={options}
                cols={2}
                onSelect={(id, opt) =>
                  applyUpdate(
                    (prev) => ({
                      ...prev,
                      trousers: {
                        ...prev.trousers,
                        pockets: id as SuitDesignState['trousers']['pockets'],
                      },
                    }),
                    opt.label,
                    opt.priceInr,
                    opt.priceAed,
                    'pants'
                  )
                }
              />

              {showWaistcoat && (
                <OptionSegmentedGroup
                  title="Waistcoat"
                  note="Shown in your final spec, not on the preview"
                  stepKey="waistcoat"
                  groupKey="neckline"
                  selectedId={design.waistcoat.neckline}
                  options={options}
                  cols={3}
                  onSelect={(id, opt) =>
                    applyUpdate(
                      (prev) => ({
                        ...prev,
                        waistcoat: {
                          ...prev.waistcoat,
                          neckline: id as 'v-neck' | 'u-neck' | 'lapelled',
                        },
                      }),
                      opt.label,
                      opt.priceInr,
                      opt.priceAed
                    )
                  }
                />
              )}
            </>
          )}

          {/* 4. ACCENTS TAB — Internal Lining & Requests */}
          {activeTab === 'accents' && (
            <>
              <SegmentedBar
                label="Internal lining"
                note="Shown in your final spec, not on the preview"
                cols={3}
                selectedId={
                  design.lining.style === 'half' || design.lining.style === 'no-lining'
                    ? design.lining.style
                    : 'full'
                }
                items={
                  liningOpts.length === 3
                    ? liningOpts.map((o) => ({ id: o.id, label: o.label }))
                    : [
                        { id: 'full', label: 'Full' },
                        { id: 'half', label: 'Half' },
                        { id: 'no-lining', label: 'No Lining' },
                      ]
                }
                onSelect={(id) => {
                  const found = liningOpts.find((o) => o.id === id)
                  applyUpdate(
                    (prev) => ({
                      ...prev,
                      lining: {
                        ...prev.lining,
                        style: id as 'full' | 'half' | 'no-lining',
                      },
                    }),
                    found?.label ||
                      (id === 'half' ? 'Half' : id === 'no-lining' ? 'No Lining' : 'Full'),
                    found?.priceInr || 0,
                    found?.priceAed || 0,
                    'full'
                  )
                }}
              />

              {/* Special Requests & Bespoke Comments */}
              <div className="vf-hk-section space-y-2 border-t border-[var(--line)] pt-5">
                <label
                  htmlFor="vf-accents-comments"
                  className="block text-[13px] font-medium text-[var(--ink)]"
                >
                  Special Requests &amp; Tailoring Comments
                </label>
                <p className="text-[11px] leading-relaxed text-[var(--muted)]">
                  Ask for custom details beyond standard options (e.g. unlined shoulders, contrast buttonhole thread, or specific occasion requirements).
                </p>
                <textarea
                  id="vf-accents-comments"
                  rows={3}
                  maxLength={500}
                  value={design.personalisation.interiorNote}
                  onChange={(e) => {
                    updateDesign(
                      (prev) => ({
                        ...prev,
                        personalisation: {
                          ...prev.personalisation,
                          interiorNote: e.target.value,
                        },
                      }),
                      garments,
                      fabrics
                    )
                    onVisualChange('full')
                  }}
                  placeholder="Write any bespoke tailoring comments or special requests..."
                  className="w-full rounded-[10px] border border-[var(--line-strong)] bg-white px-3 py-2 text-base text-[var(--ink)] placeholder:text-[var(--muted)] focus:border-[var(--ink)] focus:outline-none sm:text-[13px]"
                />
                <span className="block text-right text-[11px] text-[var(--muted)]">
                  {design.personalisation.interiorNote.length}/500
                </span>
              </div>
            </>
          )}

          {/* 5. FIT & ORDER TAB */}
          {activeTab === 'fit' && (
            <>
              <div className="vf-hk-section">
                <div className="vf-hk-label">
                  <span>Fitting method</span>
                </div>
                <div
                  role="radiogroup"
                  aria-label="Fitting method"
                  onKeyDown={handleRadioGroupKeyDown}
                  className="vf-hk-grid"
                >
                  {(
                    [
                      ['book-fitting', 'Home /', 'Office Visit'],
                      ['enter-measurements', 'Enter', 'Size'],
                      ['share-photo', 'Send My', 'Suit'],
                    ] as const
                  ).map(([fm, line1, line2]) => {
                    const active = design.fitMethod === fm
                    return (
                      <OptionTile
                        key={fm}
                        active={active}
                        line1={line1}
                        line2={line2}
                        icon={<FitMethodIcon mode={fm} />}
                        onClick={() => {
                          updateDesign((prev) => ({ ...prev, fitMethod: fm }), garments, fabrics)
                          onVisualChange('full')
                        }}
                      />
                    )
                  })}
                </div>
              </div>

              {design.fitMethod === 'enter-measurements' ? (
                <div className="vf-hk-section space-y-4">
                  <div className="flex items-center justify-between border-b border-[var(--line)] pb-2">
                    <span className="text-[12px] capitalize text-[var(--ink-2)]">
                      {activeTapeZone}
                    </span>
                    <div className="inline-flex gap-1">
                      {(['in', 'cm'] as const).map((u) => (
                        <button
                          key={u}
                          type="button"
                          onClick={() => {
                            updateDesign(
                              (prev) => ({
                                ...prev,
                                measurements: { ...prev.measurements, unit: u },
                              }),
                              garments,
                              fabrics
                            )
                            onVisualChange('full')
                          }}
                          className={`rounded-[8px] !px-2.5 !py-0.5 text-[11px] uppercase ${
                            design.measurements.unit === u
                              ? '!bg-[var(--ink)] font-medium !text-white'
                              : 'text-[var(--muted)]'
                          }`}
                        >
                          {u}
                        </button>
                      ))}
                    </div>
                  </div>

                  {showCoatMeasurements && (
                    <div className="space-y-2">
                      <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-[var(--ink)]">
                        Coat ({design.measurements.unit.toUpperCase()})
                      </p>
                      <div className="grid grid-cols-2 gap-2.5">
                        {COAT_MEASUREMENT_FIELDS.map((mf) => (
                          <label key={mf.key} className="block space-y-1">
                            <span className="text-[12px] text-[var(--ink-2)]">{mf.label}</span>
                            <input
                              type="text"
                              inputMode="decimal"
                              value={design.measurements[mf.key] || ''}
                              placeholder={
                                design.measurements.unit === 'cm' ? mf.hintCm : mf.hintIn
                              }
                              onFocus={() => setActiveTapeZone(mf.zone)}
                              onChange={(e) => {
                                updateDesign(
                                  (prev) => ({
                                    ...prev,
                                    measurements: {
                                      ...prev.measurements,
                                      [mf.key]: e.target.value,
                                    },
                                  }),
                                  garments,
                                  fabrics
                                )
                                onVisualChange('full')
                              }}
                              className="w-full rounded-[10px] border border-[var(--line-strong)] bg-white px-2.5 py-2 text-base text-[var(--ink)] focus:border-[var(--ink)] focus:outline-none sm:text-[12px]"
                            />
                          </label>
                        ))}
                      </div>
                    </div>
                  )}

                  {showTrouserMeasurements && (
                    <div className="space-y-2 border-t border-[var(--line)] pt-3">
                      <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-[var(--ink)]">
                        Trousers ({design.measurements.unit.toUpperCase()})
                      </p>
                      <div className="grid grid-cols-2 gap-2.5">
                        {TROUSER_MEASUREMENT_FIELDS.map((mf) => (
                          <label key={mf.key} className="block space-y-1">
                            <span className="text-[12px] text-[var(--ink-2)]">{mf.label}</span>
                            <input
                              type="text"
                              inputMode="decimal"
                              value={design.measurements[mf.key] || ''}
                              placeholder={
                                design.measurements.unit === 'cm' ? mf.hintCm : mf.hintIn
                              }
                              onFocus={() => setActiveTapeZone(mf.zone)}
                              onChange={(e) => {
                                updateDesign(
                                  (prev) => ({
                                    ...prev,
                                    measurements: {
                                      ...prev.measurements,
                                      [mf.key]: e.target.value,
                                    },
                                  }),
                                  garments,
                                  fabrics
                                )
                                onVisualChange('full')
                              }}
                              className="w-full rounded-[10px] border border-[var(--line-strong)] bg-white px-2.5 py-2 text-base text-[var(--ink)] focus:border-[var(--ink)] focus:outline-none sm:text-[12px]"
                            />
                          </label>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <p className="rounded-[10px] bg-[#F3EEE7] p-3.5 text-[12px] leading-relaxed text-[var(--ink-2)]">
                  {design.fitMethod === 'book-fitting'
                    ? 'Private visiting fitting across Dubai or New Delhi—our tailors come to you.'
                    : 'Arrange insured courier collection of your best-fitting suit so we mirror its pattern.'}
                </p>
              )}

              <div className="space-y-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => onOpenCheckout('cart')}
                  className="vf-dock-next-btn w-full"
                >
                  <ShoppingBag className="h-4 w-4" />
                  <span>
                    Buy Suit · {formatAtelierPrice(pricing.totalInr, pricing.totalAed, currency)}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => onOpenCheckout('fitting')}
                  className="flex h-11 w-full items-center justify-center gap-2 rounded-full border border-[var(--line-strong)] bg-white text-[12px] font-medium text-[var(--ink)] hover:border-[var(--ink)]"
                >
                  <Calendar className="h-3.5 w-3.5" />
                  <span>Book Private Fitting</span>
                </button>
              </div>

              <div className="grid grid-cols-3 gap-2 text-[var(--ink-2)]">
                <button
                  type="button"
                  onClick={onSaveAndShare}
                  className="flex items-center justify-center gap-1.5 rounded-[8px] border border-[var(--line)] py-2 text-[12px] hover:border-[var(--ink)] hover:text-[var(--ink)]"
                >
                  <Share2 className="h-3.5 w-3.5" />
                  <span>Share</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    addToCompare(`${activeGarment?.name} (${activeFabric?.pattern})`)
                    onOpenCompare()
                  }}
                  className="flex items-center justify-center gap-1.5 rounded-[8px] border border-[var(--line)] py-2 text-[12px] hover:border-[var(--ink)] hover:text-[var(--ink)]"
                >
                  <Columns3 className="h-3.5 w-3.5" />
                  <span>({compareSlots.length}/3)</span>
                </button>
                <button
                  type="button"
                  onClick={onDownloadPdf}
                  className="flex items-center justify-center gap-1.5 rounded-[8px] border border-[var(--line)] py-2 text-[12px] hover:border-[var(--ink)] hover:text-[var(--ink)]"
                >
                  <Printer className="h-3.5 w-3.5" />
                  <span>Spec</span>
                </button>
              </div>
            </>
          )}
        </div>
        {/* Mobile Dock Footer Bar so Buy Suit + Final Cost stay reachable above fold without covering options */}
        <div className="flex shrink-0 items-center justify-between gap-3 border-t border-[var(--line)] bg-[#F3EEE7] px-4 py-2.5 pb-[max(0.625rem,env(safe-area-inset-bottom))] md:hidden">
          <div className="min-w-0">
            <span className="block truncate text-[10px] font-medium uppercase tracking-[0.14em] text-[var(--muted)]">
              {activeGarment?.name || '2-Piece Suit'}
            </span>
            <span className="block font-serif text-lg font-medium leading-tight text-[var(--ink)] [font-variant-numeric:lining-nums_tabular-nums]">
              {formatAtelierPrice(pricing.totalInr, pricing.totalAed, currency)}
            </span>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() => {
                addToCompare(`${activeGarment?.name} (${activeFabric?.pattern})`)
                onOpenCompare()
              }}
              aria-label="Compare looks"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--line-strong)] bg-white text-[var(--ink)]"
            >
              <Columns3 className="h-4 w-4" strokeWidth={1.6} />
            </button>
            <button
              type="button"
              onClick={() => onOpenCheckout('cart')}
              className="inline-flex h-9 items-center justify-center rounded-full bg-[var(--ink)] px-5 text-[11px] font-medium uppercase tracking-[0.14em] text-[#FBF9F6]"
            >
              Buy Suit
            </button>
          </div>
        </div>
      </div>
    </aside>
  )
}
