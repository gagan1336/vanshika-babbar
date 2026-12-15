'use client'

import Link from 'next/link'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  ChevronLeft,
  ChevronRight,
  Copy,
  SlidersHorizontal,
  X,
} from 'lucide-react'
import type { CatalogProduct } from '@/lib/catalog-seed'
import type {
  AtelierFabric,
  AtelierGarment,
  AtelierOption,
  GarmentCode,
  SignatureLook,
  SuitDesignState,
} from '@/lib/atelier-types'
import { computeDesignPricing, formatAtelierPrice } from '@/lib/atelier-engine'
import { DEFAULT_DESIGN_STATE } from '@/lib/atelier-seed'
import {
  BLANK_MODEL_SRC,
  composeModelUrl,
  compositeKey,
  preloadCompositorAssets,
} from '@/lib/atelier-compositor'
import { buildCompositeSpec } from '@/lib/atelier-visual'
import { useAtelierStore } from '@/lib/use-atelier-store'
import { useStoreCartStore } from '@/lib/use-store-cart'
import { WhatsAppEnquiryButton } from '@/components/whatsapp-concierge'
import { CompareModal } from './compare-modal'
import { FitCheckoutModal } from './fit-checkout-modal'
import {
  SpatialMixDock,
  TROUSER_CONTRAST_SWATCHES,
  type DockTabId,
  type TryOnLayerZone,
} from './spatial-atelier-drawer'
import './spatial-atelier.css'

interface SpatialLookPreset {
  id: number
  n: string
  garment: GarmentCode
  fabricId: string
  breasted: 'single' | 'double'
  buttons: SuitDesignState['style']['buttons']
  lapelType: SuitDesignState['style']['lapelType']
  catalogSlug: string
  suitSrc: string
  modelSrc: string
}

const SUIT_TABS: Array<{
  label: string
  lookIdx: number
  applyGarment?: GarmentCode
  applyBreasted?: 'single' | 'double'
}> = [
  { label: 'All Cuts', lookIdx: 0 },
  { label: '2-Piece', lookIdx: 1, applyGarment: '2-piece', applyBreasted: 'single' },
  { label: 'Double-Breasted', lookIdx: 0, applyGarment: '2-piece', applyBreasted: 'double' },
  { label: '3-Piece', lookIdx: 2, applyGarment: '3-piece', applyBreasted: 'single' },
  { label: 'Evening Tux', lookIdx: 4, applyGarment: 'tuxedo', applyBreasted: 'single' },
]

const ARC_LOOKS: SpatialLookPreset[] = [
  {
    id: 0,
    n: 'Espresso Double-Breasted',
    garment: '2-piece',
    fabricId: 'fab-espresso-super130',
    breasted: 'double',
    buttons: '6x2-db',
    lapelType: 'peak',
    catalogSlug: 'sample-double-breasted-espresso-suit',
    suitSrc: '/images/atelier-tryon/suit-1.png',
    modelSrc: '/images/atelier-tryon/suits/fab-espresso-super130.png',
  },
  {
    id: 1,
    n: 'Taupe Check Two-Button',
    garment: '2-piece',
    fabricId: 'fab-taupe-pow',
    breasted: 'single',
    buttons: '2-btn',
    lapelType: 'notch',
    catalogSlug: 'sample-sandstone-travel-suit',
    suitSrc: '/images/atelier-tryon/suit-2.png',
    modelSrc: '/images/atelier-tryon/suits/fab-taupe-pow.png',
  },
  {
    id: 2,
    n: 'Charcoal Chalkstripe 3-Piece',
    garment: '3-piece',
    fabricId: 'fab-charcoal-chalkstripe',
    breasted: 'single',
    buttons: '2-btn',
    lapelType: 'peak',
    catalogSlug: 'sample-espresso-three-piece-suit',
    suitSrc: '/images/atelier-tryon/suit-3.png',
    modelSrc: '/images/atelier-tryon/suits/fab-charcoal-chalkstripe.png',
  },
  {
    id: 3,
    n: 'Ivory Linen 2-Piece Suit',
    garment: '2-piece',
    fabricId: 'fab-ivory-linen',
    breasted: 'single',
    buttons: '2-btn',
    lapelType: 'notch',
    catalogSlug: 'sample-ivory-linen-bespoke-jacket',
    suitSrc: '/images/atelier-tryon/suit-4.png',
    modelSrc: '/images/atelier-tryon/suits/fab-ivory-linen.png',
  },
  {
    id: 4,
    n: 'Midnight Barathea Tuxedo',
    garment: 'tuxedo',
    fabricId: 'fab-barathea-black',
    breasted: 'single',
    buttons: '1-btn',
    lapelType: 'shawl',
    catalogSlug: 'sample-midnight-ceremonial-tuxedo',
    suitSrc: '/images/atelier-tryon/suit-5.png',
    modelSrc: '/images/atelier-tryon/suits/fab-barathea-black.png',
  },
]

function mod(a: number, n: number) {
  return ((a % n) + n) % n
}

function lookIndexFromSlug(slug: string | null): number {
  if (!slug) return 0
  const s = slug.toLowerCase()
  if (s.includes('taupe') || s.includes('sandstone')) return 1
  if (s.includes('charcoal') || s.includes('three-piece')) return 2
  if (s.includes('linen') || s.includes('ivory') || s.includes('summer')) return 3
  if (s.includes('midnight') || s.includes('evening') || s.includes('ceremonial') || s.includes('tuxedo')) return 4
  return 0
}

function resolveVisualForDesign(design: SuitDesignState): {
  suitSrc: string
  lookIdx: number
} {
  let lookIdx = 0
  if (design.garment === 'tuxedo' || design.fabricId === 'fab-barathea-black' || design.fabricId === 'fab-burgundy-velvet') {
    lookIdx = 4
  } else if (design.garment === '3-piece' || design.fabricId === 'fab-charcoal-chalkstripe' || design.fabricId === 'fab-midnight-pinstripe') {
    lookIdx = 2
  } else if (design.garment === 'blazer' || design.fabricId === 'fab-ivory-linen' || design.fabricId === 'fab-sand-herringbone') {
    lookIdx = 3
  } else if (design.style.breasted === 'double' || design.fabricId === 'fab-espresso-super130' || design.fabricId === 'fab-cocoa-houndstooth') {
    lookIdx = 0
  } else {
    lookIdx = 1
  }

  const preset = ARC_LOOKS[lookIdx] || ARC_LOOKS[0]
  return {
    suitSrc: preset.suitSrc,
    lookIdx,
  }
}

function formatPriceChangeNote(
  inr: number,
  aed: number,
  label: string,
  currency: 'INR' | 'AED'
): { amount: string; text: string } {
  const amount = `+${formatAtelierPrice(inr, aed, currency).replace(/\s+/g, '')}`
  const maxLabelLen = Math.max(4, 36 - amount.length - 3)
  const raw = label.trim()
  let text = raw
  if (raw.length > maxLabelLen) {
    const sliced = raw.slice(0, maxLabelLen)
    const lastSpace = sliced.lastIndexOf(' ')
    text = (lastSpace > 6 ? sliced.slice(0, lastSpace) : sliced).trim()
  }
  return { amount, text }
}

function BottomPricingBar({
  productName,
  priceDisplay,
  ctaLabel,
  onOrder,
  floatingDelta,
  currency,
}: {
  productName: string
  priceDisplay: string
  ctaLabel: string
  onOrder: () => void
  floatingDelta: { key: number; inr: number; aed: number; label: string } | null
  currency: 'INR' | 'AED'
}) {
  const [activeNote, setActiveNote] = useState(floatingDelta)

  useEffect(() => {
    if (!floatingDelta) {
      setActiveNote(null)
      return
    }
    setActiveNote(floatingDelta)
    const timer = setTimeout(() => {
      setActiveNote((curr) => (curr?.key === floatingDelta.key ? null : curr))
    }, 2850)
    return () => clearTimeout(timer)
  }, [floatingDelta])

  const formattedNote = activeNote
    ? formatPriceChangeNote(activeNote.inr, activeNote.aed, activeNote.label, currency)
    : null

  return (
    <>
      <div role="status" aria-live="polite" className="contents">
        {activeNote && formattedNote && (
          <div key={activeNote.key} className="vf-price-note">
            <span className="vf-price-note-amount">{formattedNote.amount}</span>
            <span aria-hidden="true">·</span>
            <span>{formattedNote.text}</span>
          </div>
        )}
      </div>

      <div className="vf-buy">
        <span className="vf-buy-name">{productName}</span>
        <span className="vf-buy-div" aria-hidden="true" />
        <span className="vf-buy-price">
          <span key={priceDisplay} className="vf-buy-price-roll">
            {priceDisplay}
          </span>
        </span>

        <button type="button" onClick={onOrder} className="vf-btn-solid">
          {ctaLabel}
        </button>
      </div>
    </>
  )
}

export interface SpatialAtelierShellProps {
  products: CatalogProduct[]
  initialLookSlug: string | null
  initialCustomiseOpen?: boolean
  garments: AtelierGarment[]
  fabrics: AtelierFabric[]
  options: AtelierOption[]
  signatureLooks: SignatureLook[]
  optionTags?: Record<string, string>
  initialDesign?: SuitDesignState
  initialDesignCode?: string
}

export function SpatialAtelierShell({
  products,
  initialLookSlug,
  initialCustomiseOpen = false,
  garments,
  fabrics,
  options,
  signatureLooks,
  optionTags = {},
  initialDesign,
  initialDesignCode,
}: SpatialAtelierShellProps) {
  const {
    design,
    currency,
    floatingDelta,
    compareSlots,
    loadDesign,
    updateDesign,
    undoDesign,
    redoDesign,
    setCurrency,
    setLastDesignCode,
  } = useAtelierStore()

  const storeItems = useStoreCartStore((s) => s.items)
  const addItemToStore = useStoreCartStore((s) => s.addItem)
  const setCartOpen = useStoreCartStore((s) => s.setCartOpen)

  const [hydrated, setHydrated] = useState(false)
  const [dockOpen, setDockOpen] = useState(true)
  const [dockTab, setDockTab] = useState<DockTabId>('style')
  const [browsingAllCuts, setBrowsingAllCuts] = useState(true)
  const [compareOpen, setCompareOpen] = useState(false)
  const [checkoutTab, setCheckoutTab] = useState<'fitting' | 'cart' | 'quote' | null>(null)
  const [shareModal, setShareModal] = useState<{ code: string; url: string } | null>(null)
  const [copiedLink, setCopiedLink] = useState(false)
  const [savingShare, setSavingShare] = useState(false)

  useEffect(() => {
    setHydrated(true)
    if (window.innerWidth < 768 && !initialCustomiseOpen && !initialDesignCode) {
      setDockOpen(false)
    }
    if (initialDesign) {
      loadDesign(initialDesign, garments, fabrics)
    } else if (!initialLookSlug) {
      loadDesign(DEFAULT_DESIGN_STATE, garments, fabrics)
    }
    if (initialDesignCode) {
      setLastDesignCode(initialDesignCode)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialLookSlug, initialDesignCode])

  const bagCount = hydrated ? storeItems.reduce((acc, item) => acc + item.qty, 0) : 0
  const activeDesign = !hydrated && initialDesign ? initialDesign : design

  // Dynamic Synchronization: Top Menu active tab derives directly from activeDesign!
  const syncedTabIdx = useMemo(() => {
    if (browsingAllCuts) return 0
    if (activeDesign.garment === 'tuxedo') return 4
    if (activeDesign.garment === '3-piece') return 3
    if (activeDesign.style.breasted === 'double') return 2
    if (activeDesign.garment === '2-piece') return 1
    return 0
  }, [activeDesign.garment, activeDesign.style.breasted, browsingAllCuts])

  const pricing = useMemo(
    () => computeDesignPricing(activeDesign, garments, fabrics, options),
    [activeDesign, garments, fabrics, options]
  )

  const activeGarment = garments.find((g) => g.code === activeDesign.garment) || garments[0]
  const activeFabric = fabrics.find((f) => f.id === activeDesign.fabricId) || fabrics[0]
  const visualTarget = useMemo(() => resolveVisualForDesign(activeDesign), [activeDesign])

  const trouserSwatches = useMemo(
    () => TROUSER_CONTRAST_SWATCHES.map((t) => ({ id: t.id, hex: t.hex })),
    []
  )
  const compositeSpec = useMemo(
    () => buildCompositeSpec(activeDesign, { fabrics, options, trouserSwatches }),
    [activeDesign, fabrics, options, trouserSwatches]
  )
  const compositeSpecKey = useMemo(() => compositeKey(compositeSpec), [compositeSpec])

  const rootRef = useRef<HTMLDivElement>(null)
  const roomRef = useRef<HTMLDivElement>(null)
  const ghostRef = useRef<HTMLDivElement>(null)
  const ghostLetterRefs = useRef<(HTMLSpanElement | null)[]>([])
  const stageRef = useRef<HTMLDivElement>(null)
  const cardRefs = useRef<(HTMLDivElement | null)[]>([])
  const modelCurRef = useRef<HTMLImageElement>(null)
  const modelNextRef = useRef<HTMLImageElement>(null)
  const gridRef = useRef<HTMLDivElement>(null)
  const scanRef = useRef<HTMLDivElement>(null)
  const cursorRef = useRef<HTMLDivElement>(null)

  const startIdx = initialDesign ? visualTarget.lookIdx : lookIndexFromSlug(initialLookSlug)

  const animStateRef = useRef({
    pos: startIdx - 0.55,
    target: startIdx,
    intro: 0,
    shownIdx: startIdx,
    currentModelSrc: BLANK_MODEL_SRC,
    currentFilter: 'none',
    pendingModelSrc: '',
    pendingFilter: 'none',
    dragging: false,
    p0: 0,
    dragStartX: 0,
    dragMoved: 0,
    lastX: 0,
    lastT: 0,
    vel: 0,
    wheelAcc: 0,
    wheelLockUntil: 0,
    px: 0,
    py: 0,
    sx: 0,
    sy: 0,
    curX: -100,
    curY: -100,
    curTargetX: -100,
    curTargetY: -100,
    runningAnims: [] as Animation[],
    scanToken: 0,
    reducedMotion: false,
    seedList: Array.from({ length: 10 }, (_, i) => (i * 1.37) % (Math.PI * 2)),
  })

  // Zone-aware scan sweep so Pants / Shirt / Tie / Cuffs animate cleanly & luxuriously on the man
  const triggerScanOnModel = useCallback(
    (modelSrc: string, cssFilter: string, zone: TryOnLayerZone = 'full') => {
      const st = animStateRef.current
      const mCur = modelCurRef.current
      const mNext = modelNextRef.current
      const grid = gridRef.current
      const scan = scanRef.current
      if (!mCur || !mNext || !grid || !scan) return

      const token = ++st.scanToken

      if (st.pendingModelSrc) {
        st.currentModelSrc = st.pendingModelSrc
        st.currentFilter = st.pendingFilter
        mCur.src = st.currentModelSrc
        mCur.style.filter = st.currentFilter
      }
      st.runningAnims.forEach((a) => a.cancel())
      st.runningAnims = []
      mNext.style.opacity = '0'
      mNext.style.clipPath = 'inset(0 0 100% 0)'

      if (st.reducedMotion) {
        st.currentModelSrc = modelSrc
        st.currentFilter = cssFilter
        st.pendingModelSrc = ''
        mCur.src = modelSrc
        mCur.style.filter = cssFilter
        mCur.style.opacity = '1'
        return
      }

      st.pendingModelSrc = modelSrc
      st.pendingFilter = cssFilter

      const scanRange =
        zone === 'pants'
          ? ['50%', '99%']
          : zone === 'tie' || zone === 'shirt'
            ? ['16%', '44%']
            : zone === 'cuffs'
              ? ['48%', '63%']
              : ['4%', '99%']

      const startSweep = () => {
        if (st.scanToken !== token) return

        mNext.src = modelSrc
        mNext.style.filter = cssFilter
        mNext.style.opacity = '1'
        mNext.style.clipPath = 'inset(0 0 100% 0)'

        const easeScan = 'cubic-bezier(0.65, 0, 0.35, 1)'
        const aClip = mNext.animate(
          [{ clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)' }],
          { duration: 680, easing: easeScan, fill: 'forwards' }
        )
        const aGrid = grid.animate(
          [
            { clipPath: 'inset(0 0 100% 0)' },
            { clipPath: 'inset(0 0 0% 0)', offset: 0.5 },
            { clipPath: 'inset(100% 0 0% 0)' },
          ],
          { duration: 760, easing: easeScan }
        )
        const aScan = scan.animate(
          [
            { top: scanRange[0], transform: 'scaleX(0.3)', opacity: 0 },
            { top: scanRange[0], transform: 'scaleX(1)', opacity: 1, offset: 0.12 },
            { top: scanRange[1], transform: 'scaleX(1)', opacity: 1, offset: 0.88 },
            { top: scanRange[1], transform: 'scaleX(0.3)', opacity: 0 },
          ],
          { duration: 680, easing: easeScan }
        )

        st.runningAnims = [aClip, aGrid, aScan]

        const commitScan = () => {
          if (st.scanToken !== token) return
          st.currentModelSrc = modelSrc
          st.currentFilter = cssFilter
          st.pendingModelSrc = ''
          mCur.src = modelSrc
          mCur.style.filter = cssFilter
          mCur.style.opacity = '1'
          mNext.style.opacity = '0'
          mNext.style.clipPath = 'inset(0 0 100% 0)'
          grid.style.clipPath = 'inset(0 0 100% 0)'
          scan.style.opacity = '0'
          st.runningAnims.forEach((a) => a.cancel())
          st.runningAnims = []
        }

        aClip.onfinish = commitScan
        window.setTimeout(commitScan, 740)
      }

      const imgPreload = new Image()
      imgPreload.src = modelSrc
      if (imgPreload.complete) {
        startSweep()
      } else {
        imgPreload.onload = startSweep
        imgPreload.onerror = startSweep
      }
    },
    []
  )

  const designReqRef = useRef(0)
  const pendingZoneRef = useRef<TryOnLayerZone>('full')
  const preloadedAssetsRef = useRef(false)

  useEffect(() => {
    if (!hydrated) return
    if (!preloadedAssetsRef.current) {
      preloadedAssetsRef.current = true
      preloadCompositorAssets()
    }
    const zone = pendingZoneRef.current
    pendingZoneRef.current = 'full'
    const req = ++designReqRef.current
    composeModelUrl(compositeSpec)
      .then((url) => {
        if (req !== designReqRef.current) return
        triggerScanOnModel(url, 'none', zone)
      })
      .catch((err) => {
        console.error('[atelier] composite failed', err)
      })
  }, [hydrated, compositeSpecKey, compositeSpec, triggerScanOnModel])

  const suppressArcSettleRef = useRef(false)
  const handleSettleFromArc = useCallback(
    (itemIdx: number) => {
      if (suppressArcSettleRef.current) {
        suppressArcSettleRef.current = false
        return
      }
      const preset = ARC_LOOKS[itemIdx]
      if (!preset) return
      setBrowsingAllCuts(false)
      pendingZoneRef.current = 'full'
      updateDesign(
        (prev) => ({
          ...prev,
          garment: preset.garment,
          fabricId: preset.fabricId,
          style: {
            ...prev.style,
            breasted: preset.breasted,
            buttons: preset.buttons,
            lapelType: preset.lapelType,
          },
        }),
        garments,
        fabrics
      )
    },
    [fabrics, garments, updateDesign]
  )

  const settleCbRef = useRef(handleSettleFromArc)
  settleCbRef.current = handleSettleFromArc
  const dockOpenRef = useRef(dockOpen)
  dockOpenRef.current = dockOpen

  // Single-mount 60fps Spatial Arc + Parallax + Cursor loop
  useEffect(() => {
    const st = animStateRef.current
    const rm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    st.reducedMotion = rm
    if (rm) {
      st.intro = 1
      st.pos = st.target
    }

    let raf = 0
    const startTime = performance.now()

    const xAt = (a: number, table: number[]) => {
      const clampA = Math.min(5, Math.max(0, a))
      const i0 = Math.min(4, Math.floor(clampA))
      const f = clampA - i0
      return table[i0] + (table[i0 + 1] - table[i0]) * f
    }

    const frame = (now: number) => {
      const t = (now - startTime) * 0.001
      const W = window.innerWidth
      const H = window.innerHeight
      const isPhone = W <= 767
      const hasDockShift = W >= 1080 && dockOpenRef.current

      const effW = hasDockShift
        ? W - 420
        : !isPhone && dockOpenRef.current
          ? Math.max(320, W - Math.min(370, Math.max(310, W * 0.42)))
          : W
      const root = rootRef.current
      if (root) {
        const cw = isPhone
          ? dockOpenRef.current
            ? Math.min(0.21 * W, 108)
            : Math.min(0.28 * W, 152)
          : !hasDockShift && dockOpenRef.current
            ? Math.min(0.16 * effW, 0.21 * H)
            : Math.min(0.16 * effW, 0.26 * H)
        root.style.setProperty('--CW', `${cw.toFixed(1)}px`)
      }

      if (st.reducedMotion) {
        st.intro = 1
        if (!st.dragging) st.pos = st.target
      } else {
        st.intro = Math.min(1, st.intro + 0.016)
        if (!st.dragging) {
          st.pos += (st.target - st.pos) * 0.13
        }
      }

      const ie = st.reducedMotion ? 1 : 1 - Math.pow(1 - st.intro, 3)
      st.sx += (st.px - st.sx) * 0.06
      st.sy += (st.py - st.sy) * 0.06

      const xsTable = isPhone
        ? [0, 0.36 * effW, 0.5 * effW, 0.56 * effW, 0.6 * effW, 0.62 * effW]
        : [0, 0.21 * effW, 0.34 * effW, 0.42 * effW, 0.48 * effW, 0.51 * effW]

      if (roomRef.current) {
        roomRef.current.style.transform = `translate3d(${(-st.sx * 22).toFixed(1)}px, ${(-st.sy * 14).toFixed(1)}px, 0) scale(${(1.08 - 0.03 * ie).toFixed(4)})`
      }
      if (ghostRef.current) {
        ghostRef.current.style.transform = `translate(calc(-50% - ${(st.sx * 36).toFixed(1)}px), ${(-st.sy * 14).toFixed(1)}px)`
      }
      ghostLetterRefs.current.forEach((el, idx) => {
        if (!el) return
        el.style.transform = `translateY(${((1 - ie) * (50 + 24 * idx)).toFixed(1)}px)`
      })

      for (let i = 0; i < 10; i++) {
        const card = cardRefs.current[i]
        if (!card) continue

        const u = mod(i - st.pos + 5, 10) - 5
        const a = Math.abs(u)
        const sg = Math.sign(u)
        const x = sg * xAt(a, xsTable) * ie

        let s: number
        let z: number
        let op: number
        let ry: number
        let blur = 0

        if (a < 1) {
          s = 0.55 + 0.45 * a
          z = -260 * (1 - a)
          op = a
          ry = -sg * 16 * a
        } else {
          s = 1 / (1 + 0.3 * Math.pow(a - 1, 1.15))
          z = -110 * (a - 1)
          op = 1
          ry = -sg * (16 + 9 * Math.min(2, a - 1))
          blur = Math.max(0, a - 1.6) * 2.4
        }

        if (a > 3.2) {
          op *= Math.max(0, 1 - (a - 3.2) / 0.8)
        }

        const bob = st.reducedMotion
          ? 0
          : Math.sin(t * 1.1 + st.seedList[i]) * H * 0.006 * Math.min(1, a)
        const y = bob - (1 - s) * H * 0.04
        ry += st.sx * 10

        const finalOp = op * ie
        card.style.zIndex = String(a < 1 ? 1 : Math.round(100 - 10 * a))
        card.style.opacity = finalOp.toFixed(3)
        card.style.visibility = finalOp < 0.01 ? 'hidden' : 'visible'
        card.style.filter = blur > 0.05 ? `blur(${blur.toFixed(2)}px)` : 'none'
        card.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) perspective(1300px) translateZ(${z.toFixed(1)}px) rotateY(${ry.toFixed(2)}deg) rotateX(${(-st.sy * 6).toFixed(2)}deg) scale(${(s * (0.6 + 0.4 * ie)).toFixed(4)})`
      }

      if (cursorRef.current) {
        st.curX += (st.curTargetX - st.curX) * 0.24
        st.curY += (st.curTargetY - st.curY) * 0.24
        cursorRef.current.style.transform = `translate3d(${st.curX.toFixed(1)}px, ${st.curY.toFixed(1)}px, 0)`
      }

      if (!st.dragging && Math.abs(st.target - st.pos) < 0.025) {
        const settleItem = mod(Math.round(st.target), 5)
        if (settleItem !== st.shownIdx) {
          st.shownIdx = settleItem
          settleCbRef.current(settleItem)
        }
      }

      raf = requestAnimationFrame(frame)
    }

    raf = requestAnimationFrame(frame)
    return () => cancelAnimationFrame(raf)
  }, [])

  const undoRef = useRef(undoDesign)
  undoRef.current = undoDesign
  const redoRef = useRef(redoDesign)
  redoRef.current = redoDesign

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null
      const typing = target?.tagName === 'INPUT' || target?.tagName === 'TEXTAREA' || target?.tagName === 'SELECT'
      if (typing) return
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault()
        if (e.shiftKey) redoRef.current()
        else undoRef.current()
        return
      }
      if (target?.closest('[data-panel], .vf-dock, [role="dialog"]')) return
      if (e.key === 'ArrowRight') animStateRef.current.target += 1
      else if (e.key === 'ArrowLeft') animStateRef.current.target -= 1
    }

    const onWindowMove = (e: PointerEvent) => {
      const st = animStateRef.current
      st.curTargetX = e.clientX
      st.curTargetY = e.clientY
      st.px = e.clientX / Math.max(1, window.innerWidth) - 0.5
      st.py = e.clientY / Math.max(1, window.innerHeight) - 0.5

      const cur = cursorRef.current
      if (!cur) return

      const el = e.target as HTMLElement | null
      cur.classList.remove('is-try', 'is-drag', 'is-hidden')
      if (el?.closest('.vf-topbar, .vf-dock, .vf-buy, .vf-arrow, .vf-dock-toggle, .vf-modal-backdrop')) {
        cur.classList.add('is-hidden')
      } else if (st.dragging) {
        cur.classList.add('is-drag')
      } else if (el?.closest('.vf-card')) {
        cur.classList.add('is-try')
      } else if (el?.closest('.vf-stage')) {
        cur.classList.add('is-drag')
      }
    }

    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('pointermove', onWindowMove)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('pointermove', onWindowMove)
    }
  }, [])

  const stepArcTarget = (delta: number) => {
    const st = animStateRef.current
    st.dragging = false
    st.target = Math.round(st.target) + delta
  }

  const handleStagePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button, a, .vf-topbar, [data-panel], .vf-dock, .vf-buy, .vf-arrow, .vf-dock-toggle, [role="dialog"]')) {
      return
    }
    const st = animStateRef.current
    st.dragging = true
    st.p0 = st.pos
    st.dragStartX = e.clientX
    st.dragMoved = 0
    st.lastX = e.clientX
    st.lastT = performance.now()
    st.vel = 0
    e.currentTarget.setPointerCapture(e.pointerId)
    cursorRef.current?.classList.add('is-drag')
  }

  const handleStagePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const st = animStateRef.current
    if (!st.dragging) return
    const W = Math.max(1, window.innerWidth)
    const stepW = W <= 767 ? 0.36 * W : 0.2 * W
    const dx = e.clientX - st.dragStartX
    st.dragMoved = Math.max(st.dragMoved, Math.abs(dx))
    st.pos = st.p0 - dx / stepW

    const now = performance.now()
    const dt = Math.max(4, now - st.lastT)
    st.vel = (e.clientX - st.lastX) / dt
    st.lastX = e.clientX
    st.lastT = now
  }

  const handleStagePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const st = animStateRef.current
    if (!st.dragging) return
    st.dragging = false
    cursorRef.current?.classList.remove('is-drag')
    try {
      e.currentTarget.releasePointerCapture(e.pointerId)
    } catch {
      // ignore if already released
    }

    if (st.dragMoved < 6) {
      const cardEl = (e.target as HTMLElement).closest('.vf-card') as HTMLElement | null
      if (cardEl && cardEl.dataset.cardIdx !== undefined) {
        const idx = Number(cardEl.dataset.cardIdx)
        const u = mod(idx - st.pos + 5, 10) - 5
        st.target = Math.round(st.pos + u)
        return
      }
    }
    st.target = Math.round(st.pos - st.vel * 2.8)
  }

  const handleStageWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('[data-panel], .vf-dock, [role="dialog"]')) return
    const st = animStateRef.current
    const now = performance.now()
    const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY
    st.wheelAcc += delta
    if (Math.abs(st.wheelAcc) >= 50 && now > st.wheelLockUntil) {
      st.target += st.wheelAcc > 0 ? 1 : -1
      st.wheelAcc = 0
      st.wheelLockUntil = now + 220
    }
  }

  // Synchronized Top Tab Click -> Updates Left Menu Design State + Arc + Model Scan
  const handleTabClick = (idx: number) => {
    const tab = SUIT_TABS[idx]
    if (!tab) return
    setBrowsingAllCuts(idx === 0)

    if (tab.applyGarment) {
      pendingZoneRef.current = 'full'
      updateDesign(
        (prev) => ({
          ...prev,
          garment: tab.applyGarment!,
          style: {
            ...prev.style,
            breasted: tab.applyBreasted || 'single',
          },
        }),
        garments,
        fabrics,
        { triggerFabricWipe: true, triggerVirtualScan: true }
      )
    }

    const st = animStateRef.current
    suppressArcSettleRef.current = true
    st.shownIdx = tab.lookIdx
    const currentMod = mod(Math.round(st.target), 5)
    const offset = mod(tab.lookIdx - currentMod, 5)
    st.target = Math.round(st.target) + (offset === 0 ? 5 : 5 + offset)
  }

  const handleSaveAndShare = async () => {
    setSavingShare(true)
    try {
      const res = await fetch('/api/designs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: `${activeGarment?.name || 'Custom Suit'} · ${activeFabric?.name || 'House Cloth'}`,
          design,
        }),
      })
      const data = await res.json()
      if (res.ok && data.designCode) {
        setLastDesignCode(data.designCode)
        const origin = typeof window !== 'undefined' ? window.location.origin : ''
        setShareModal({
          code: data.designCode,
          url: `${origin}/design/${data.designCode}`,
        })
      }
    } finally {
      setSavingShare(false)
    }
  }

  const handleDownloadPdf = () => {
    const win = window.open('', '_blank', 'width=860,height=920')
    if (!win) return
    const sleeveCuffLabel = design.jacketDetails.sleeveButtons === 'functional' ? 'Functional' : 'Classic'
    const liningLabel =
      design.lining.style === 'half'
        ? 'Half'
        : design.lining.style === 'no-lining'
          ? 'No Lining'
          : 'Full'
    win.document.write(`<!doctype html><html><head><title>Vanshika Babbar Custom Suit Spec</title></head><body style="font-family:Georgia,serif;color:#2e1e17;padding:42px;max-width:740px;margin:auto;">
      <p style="font-size:11px;letter-spacing:0.25em;text-transform:uppercase;color:#b59663;">Vanshika Babbar · Custom Suits Specification</p>
      <h1 style="font-weight:400;margin:8px 0 4px;">${activeGarment?.name} — ${activeFabric?.name}</h1>
      <p style="font-size:13px;color:#6e635b;">Cut: ${design.style.breasted} · ${design.style.buttons} · ${design.style.lapelType} (${design.style.lapelWidth})</p>
      <p style="font-size:13px;color:#6e635b;">Sleeve Cuffs: ${sleeveCuffLabel} · Internal lining: ${liningLabel}</p>
      ${design.personalisation.interiorNote ? `<p style="font-size:13px;color:#3d2419;margin-top:8px;"><strong>Special Requests / Comments:</strong> ${design.personalisation.interiorNote}</p>` : ''}
      <h2 style="text-align:right;font-weight:400;margin-top:28px;border-top:1px solid #e6dfd5;padding-top:16px;">Final Cost: ${formatAtelierPrice(pricing.totalInr, pricing.totalAed, currency)}</h2>
      <p style="font-size:11px;color:#6e635b;margin-top:16px;">Dubai &amp; New Delhi Salons · Est. Delivery ${pricing.deliveryEstimate}</p>
      <script>window.print()</script>
    </body></html>`)
    win.document.close()
  }

  const handlePrimaryCta = () => {
    const preset = ARC_LOOKS[visualTarget.lookIdx] || ARC_LOOKS[0]
    const matched = products.find((p) => p.slug === preset.catalogSlug)
    if (!dockOpen && matched && matched.priceAmount !== null) {
      addItemToStore(matched, '40', 1)
      return
    }
    setCheckoutTab('cart')
  }

  const priceDisplay = formatAtelierPrice(pricing.totalInr, pricing.totalAed, currency)

  const ghostWord =
    activeDesign.garment === 'tuxedo'
      ? ['E', 'V', 'E', 'N', 'I', 'N', 'G']
      : activeDesign.garment === 'shirt'
        ? ['C', 'A', 'M', 'I', 'C', 'I', 'A']
        : ['B', 'E', 'S', 'P', 'O', 'K', 'E']

  return (
    <div
      ref={rootRef}
      className={`vf-root ${dockOpen ? 'is-dock-open' : ''}`}
      role="region"
      aria-label="Vanshika Babbar Virtual Suit Fitting and Customizer"
    >
      <h1 className="sr-only">
        Custom Suits — Interactive Live Virtual Fitting &amp; Mix-and-Match Studio | Vanshika Babbar
      </h1>

      {/* 1. Sunlit Luxury Salon Backdrop */}
      <div ref={roomRef} className="vf-room" />

      {/* 2. Architectural Serif Watermark */}
      <div ref={ghostRef} className="vf-ghost" aria-hidden="true">
        <div className="vf-ghost-word">
          {ghostWord.map((char, idx) => (
            <span
              key={`${char}-${idx}`}
              ref={(el) => {
                ghostLetterRefs.current[idx] = el
              }}
            >
              {char}
            </span>
          ))}
        </div>
      </div>

      {/* 3. Synchronized Editorial Header Strip */}
      <header className="vf-topbar">
        <Link href="/" className="vf-brand-link" aria-label="Return to Vanshika Babbar Home">
          <span className="vf-brand-name">Vanshika Babbar</span>
          <span className="vf-brand-sub">Bespoke Studio</span>
        </Link>

        <div className="vf-top-links">
          <button
            type="button"
            onClick={() => setCurrency(currency === 'INR' ? 'AED' : 'INR')}
            className="vf-top-link"
            title="Switch currency INR / AED"
          >
            {currency}
          </button>
          <span className="vf-top-sep hidden sm:block" />
          <button
            type="button"
            onClick={() => setCompareOpen(true)}
            className="vf-top-link hidden sm:inline-flex"
          >
            <span>Compare{compareSlots.length > 0 ? ` (${compareSlots.length})` : ''}</span>
          </button>
          <span className="vf-top-sep" />
          <button
            type="button"
            onClick={() => setCartOpen(true)}
            className="vf-top-link"
          >
            <span>Bag{bagCount > 0 ? ` (${bagCount})` : ''}</span>
          </button>
          <span className="vf-top-sep hidden sm:block" />
          <Link href="/collections" className="vf-top-link">
            Store
          </Link>
        </div>
      </header>

      {/* Expand Toggle when Left Studio Dock is Collapsed */}
      {!dockOpen && (
        <button
          type="button"
          onClick={() => setDockOpen(true)}
          className="vf-dock-toggle"
        >
          <SlidersHorizontal className="h-3.5 w-3.5" />
          <span>Mix &amp; Match Studio</span>
        </button>
      )}

      {/* 4. Left Spacious Mix-and-Match Studio Dock */}
      <SpatialMixDock
        open={dockOpen}
        activeTab={dockTab}
        onTabChange={(t) => setDockTab(t)}
        onCollapse={() => setDockOpen(false)}
        garments={garments}
        fabrics={fabrics}
        options={options}
        signatureLooks={signatureLooks}
        optionTags={optionTags}
        pricing={pricing}
        onVisualChange={(zone = 'full') => {
          setBrowsingAllCuts(false)
          pendingZoneRef.current = zone
        }}
        onOpenCheckout={(tab) => setCheckoutTab(tab)}
        onSaveAndShare={handleSaveAndShare}
        onOpenCompare={() => setCompareOpen(true)}
        onDownloadPdf={handleDownloadPdf}
        cutOptions={SUIT_TABS.map((t) => t.label)}
        activeCutIdx={syncedTabIdx}
        onSelectCut={handleTabClick}
      />

      {/* 5. Stage & 10-Card 3D Animated Scrolling Perspective Arc */}
      <div
        ref={stageRef}
        className="vf-stage"
        onPointerDown={handleStagePointerDown}
        onPointerMove={handleStagePointerMove}
        onPointerUp={handleStagePointerUp}
        onPointerCancel={handleStagePointerUp}
        onWheel={handleStageWheel}
      >
        <div className="vf-arc">
          {Array.from({ length: 10 }, (_, idx) => {
            const preset = ARC_LOOKS[idx % 5]
            const linkedGarment = garments.find((g) => g.code === preset.garment)
            const linkedFabric = fabrics.find((f) => f.id === preset.fabricId)
            const cardPrice = linkedGarment
              ? formatAtelierPrice(
                  linkedGarment.baseInr + (linkedFabric?.priceInr || 0),
                  linkedGarment.baseAed + (linkedFabric?.priceAed || 0),
                  currency
                )
              : 'Bespoke'
            return (
              <div
                key={`card-${idx}`}
                ref={(el) => {
                  cardRefs.current[idx] = el
                }}
                data-card-idx={idx}
                className="vf-card"
                onMouseEnter={(e) => {
                  if (animStateRef.current.reducedMotion) return
                  const targetEl = e.currentTarget
                  targetEl.classList.remove('is-sheen')
                  void targetEl.offsetWidth
                  targetEl.classList.add('is-sheen')
                }}
              >
                <div className="vf-sheen" />
                <div className="vf-card-suit">
                  <img src={preset.suitSrc} alt={preset.n} draggable={false} />
                </div>
                <div className="vf-card-name">{preset.n}</div>
                <div className="vf-card-price">{cardPrice}</div>
              </div>
            )
          })}
        </div>
      </div>

      {/* 6. Center Model Silhouette with Unified Procedural Canvas Compositing */}
      <div className="vf-model">
        {/* Single-Body Procedural Model (Never-Tinted Master Head, Neck & Hands) */}
        <img
          ref={modelCurRef}
          id="vf-m-cur"
          src={BLANK_MODEL_SRC}
          alt={`${activeGarment?.name || 'Custom suit'} fitted on model`}
          className="vf-model-fig"
          style={{ opacity: 1 }}
        />
        <img
          ref={modelNextRef}
          id="vf-m-next"
          src={BLANK_MODEL_SRC}
          alt=""
          aria-hidden="true"
          className="vf-model-fig"
          style={{ opacity: 0, clipPath: 'inset(0 0 100% 0)' }}
        />

        <div ref={gridRef} className="vf-grid vf-model-grid" aria-hidden="true" />
        <div ref={scanRef} className="vf-scan" aria-hidden="true" />
      </div>

      {/* 7. Delicate Circular Navigation Arrows */}
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation()
          stepArcTarget(-1)
        }}
        aria-label="Previous tailored suit"
        className="vf-arrow vf-arrow-prev"
      >
        <ChevronLeft className="h-4.5 w-4.5" strokeWidth={1.6} />
      </button>
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation()
          stepArcTarget(1)
        }}
        aria-label="Next tailored suit"
        className="vf-arrow vf-arrow-next"
      >
        <ChevronRight className="h-4.5 w-4.5" strokeWidth={1.6} />
      </button>

      {/* 8. Refined Bottom Pricing Capsule + Transient Price-Change Note (Part B) */}
      <BottomPricingBar
        productName={activeGarment?.name || '2-Piece Bespoke Suit'}
        priceDisplay={priceDisplay}
        ctaLabel="Buy Suit"
        onOrder={handlePrimaryCta}
        floatingDelta={floatingDelta}
        currency={currency}
      />

      {/* Save & Share Modal */}
      {shareModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Share Saved Custom Suit Specification"
          className="vf-modal-backdrop fixed inset-0 z-[120] flex items-center justify-center bg-chocolate-deep/85 p-4 backdrop-blur-sm"
        >
          <div className="w-full max-w-md rounded-xl border border-[#d6b680]/40 bg-[#1a0f0a] p-6 text-[#faf7f2] shadow-2xl">
            <div className="flex items-start justify-between gap-4 border-b border-[#faf7f2]/12 pb-3">
              <div>
                <span className="text-[10px] uppercase tracking-[0.2em] text-[#d6b680]">
                  Saved Custom Specification
                </span>
                <h3 className="mt-1 font-serif text-2xl font-light text-[#faf7f2]">
                  {shareModal.code}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShareModal(null)}
                aria-label="Close share dialog"
                className="rounded border border-[#faf7f2]/20 p-1.5 text-[#faf7f2]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-3 text-[12.5px] text-[#faf7f2]/75">
              Share this permanent link with your master cutter or partner to reopen this exact
              configured garment inside Virtual Fitting.
            </p>
            <div className="mt-4 flex items-center gap-2 rounded-md border border-[#faf7f2]/20 bg-[#120a06] px-3 py-2 text-[12px]">
              <input
                type="text"
                readOnly
                value={shareModal.url}
                className="w-full bg-transparent text-[#e4c792] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard?.writeText(shareModal.url)
                  setCopiedLink(true)
                  setTimeout(() => setCopiedLink(false), 1800)
                }}
                className="shrink-0 rounded bg-[#d6b680] px-2.5 py-1 text-[10px] font-medium uppercase text-[#20120c]"
              >
                {copiedLink ? 'Copied' : <Copy className="h-3.5 w-3.5" />}
              </button>
            </div>
            <div className="mt-5 flex flex-wrap gap-2">
              <WhatsAppEnquiryButton
                label="Send Spec via WhatsApp"
                location="Dubai"
                productName={`${activeGarment?.name} (${shareModal.code})`}
                context={`My custom suit at Vanshika Babbar: ${shareModal.url}`}
                variant="light"
              />
            </div>
          </div>
        </div>
      )}

      {savingShare && (
        <div className="pointer-events-none fixed left-1/2 top-20 z-[110] -translate-x-1/2 rounded-full border border-[#d6b680]/45 bg-[#1a0f0a]/95 px-4 py-1.5 text-[11px] uppercase tracking-[0.18em] text-[#e4c792]">
          Saving Specification Link...
        </div>
      )}

      {/* Compare Modal */}
      <div className="vf-modal-backdrop">
        <CompareModal
          open={compareOpen}
          garments={garments}
          fabrics={fabrics}
          options={options}
          onClose={() => {
            setCompareOpen(false)
            pendingZoneRef.current = 'full'
          }}
        />
      </div>

      {/* Fit & Checkout Modal */}
      <div className="vf-modal-backdrop">
        <FitCheckoutModal
          open={checkoutTab !== null}
          initialTab={checkoutTab || 'fitting'}
          garments={garments}
          fabrics={fabrics}
          pricing={pricing}
          onClose={() => setCheckoutTab(null)}
          onDownloadPdf={handleDownloadPdf}
        />
      </div>

      {/* Refined 46px Glass Cursor */}
      <div ref={cursorRef} className="vf-cur" aria-hidden="true">
        <div className="vf-cur-ring" />
        <div className="vf-cur-dot" />
        <span className="vf-cur-txt vf-cur-try">TRY ON</span>
        <span className="vf-cur-txt vf-cur-drag">DRAG</span>
      </div>
    </div>
  )
}