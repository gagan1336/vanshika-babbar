'use client'

import Link from 'next/link'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { ChevronDown, Menu, X } from 'lucide-react'
import { getComponentThumb } from '@/lib/rack-thumbs'
import type { RackLook } from '@/lib/rack-types'
import { useRackBagStore } from '@/lib/use-rack-store'
import { StylingBagModal } from './styling-bag-modal'
import './runway.css'

function trackEvent(eventName: string, slug?: string) {
  fetch('/api/events', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      eventName,
      path: '/',
      targetId: slug,
    }),
  }).catch(() => undefined)
}

function mod(a: number, n: number) {
  return ((a % n) + n) % n
}

function clamp(v: number, min: number, max: number) {
  return Math.min(max, Math.max(min, v))
}

function legendForRole(role: string): string {
  const r = role.toLowerCase()
  if (r.includes('jacket') || r.includes('blazer')) return 'Jacket size'
  if (r.includes('trouser') || r.includes('pant')) return 'Waist size'
  if (r.includes('shirt')) return 'Collar & fit'
  if (r.includes('waistcoat')) return 'Waistcoat size'
  if (r.includes('shoe') || r.includes('oxford') || r.includes('loafer')) return 'UK size'
  return 'Size'
}

function isSeamlessLook(slug: string, imageUrl?: string) {
  return Boolean(imageUrl?.toLowerCase().endsWith('.png')) || slug === 'the-forest-milano'
}

export function TheRack({ looks }: { looks: RackLook[] }) {
  const {
    items: bagItems,
    currency,
    setCurrency,
    setBagOpen,
    setFocusedLookSlug,
    setSelectedLookSlug,
    addComponent,
    addFullLook,
  } = useRackBagStore()

  const rootRef = useRef<HTMLElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const actorRefs = useRef<(HTMLDivElement | null)[]>([])
  const itemRefs = useRef<(HTMLLIElement | null)[]>([])
  const listRef = useRef<HTMLUListElement>(null)
  const cursorRef = useRef<HTMLSpanElement>(null)
  const closeBtnRef = useRef<HTMLButtonElement>(null)
  const sweepRef = useRef<HTMLSpanElement>(null)

  const [mounted, setMounted] = useState(false)
  const [revealed, setRevealed] = useState(false)
  const [isStill, setIsStill] = useState(false)
  const [activeIndex, setActiveIndex] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [engaged, setEngaged] = useState(false)
  const [dragging, setDragging] = useState(false)
  const [pointerFine, setPointerFine] = useState(false)
  const [lbOpen, setLbOpen] = useState(false)
  const [listOpen, setListOpen] = useState(false)
  const [hotIdx, setHotIdx] = useState<number | null>(null)
  const [panelKey, setPanelKey] = useState(0)
  const [decodedMap, setDecodedMap] = useState<Record<string, boolean>>({})

  // Picker, touched, loading, added & message states keyed cleanly by look+sku
  const [openPickers, setOpenPickers] = useState<Record<string, boolean>>({})
  const [pickedSizes, setPickedSizes] = useState<Record<string, string>>({})
  const [touchedMap, setTouchedMap] = useState<Record<string, boolean>>({})
  const [addedMap, setAddedMap] = useState<Record<string, boolean>>({})
  const [loadingMap, setLoadingMap] = useState<Record<string, boolean>>({})
  const [ctaLoading, setCtaLoading] = useState(false)
  const [bundleMsg, setBundleMsg] = useState('')
  const [toastMsg, setToastMsg] = useState<string | null>(null)
  const toastTimerRef = useRef<number | null>(null)
  const [collectionsOpen, setCollectionsOpen] = useState(false)
  const [houseOpen, setHouseOpen] = useState(false)
  const [mobileNavOpen, setMobileNavOpen] = useState(false)
  const collectionsRef = useRef<HTMLDivElement>(null)
  const houseRef = useRef<HTMLDivElement>(null)
  const collectionsTimerRef = useRef<number | null>(null)
  const houseTimerRef = useRef<number | null>(null)

  useEffect(() => {
    if (!mobileNavOpen) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileNavOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [mobileNavOpen])

  useEffect(() => {
    if (!collectionsOpen) return
    const onDocDown = (e: PointerEvent) => {
      if (collectionsRef.current && !collectionsRef.current.contains(e.target as Node)) {
        setCollectionsOpen(false)
      }
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setCollectionsOpen(false)
    }
    document.addEventListener('pointerdown', onDocDown)
    window.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onDocDown)
      window.removeEventListener('keydown', onKey)
    }
  }, [collectionsOpen])

  useEffect(() => {
    if (!houseOpen) return
    const onDocDown = (e: PointerEvent) => {
      if (houseRef.current && !houseRef.current.contains(e.target as Node)) {
        setHouseOpen(false)
      }
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setHouseOpen(false)
    }
    document.addEventListener('pointerdown', onDocDown)
    window.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onDocDown)
      window.removeEventListener('keydown', onKey)
    }
  }, [houseOpen])

  useEffect(() => {
    return () => {
      if (collectionsTimerRef.current) window.clearTimeout(collectionsTimerRef.current)
      if (houseTimerRef.current) window.clearTimeout(houseTimerRef.current)
    }
  }, [])

  const openCollectionsMenu = () => {
    if (collectionsTimerRef.current) window.clearTimeout(collectionsTimerRef.current)
    setCollectionsOpen(true)
  }

  const scheduleCloseCollectionsMenu = () => {
    if (collectionsTimerRef.current) window.clearTimeout(collectionsTimerRef.current)
    collectionsTimerRef.current = window.setTimeout(() => setCollectionsOpen(false), 140)
  }

  const openHouseMenu = () => {
    if (houseTimerRef.current) window.clearTimeout(houseTimerRef.current)
    setHouseOpen(true)
  }

  const scheduleCloseHouseMenu = () => {
    if (houseTimerRef.current) window.clearTimeout(houseTimerRef.current)
    houseTimerRef.current = window.setTimeout(() => setHouseOpen(false), 140)
  }

  const nLooks = looks.length || 1
  const clonesPerLook = nLooks > 0 ? Math.max(2, Math.ceil(8 / nLooks)) : 2
  const totalActors = nLooks * clonesPerLook

  const activeLook = looks[activeIndex] ?? looks[0]

  const totalBagCount = useMemo(
    () => (mounted ? bagItems.reduce((sum, item) => sum + item.qty, 0) : 0),
    [bagItems, mounted]
  )

  const triggerToast = useCallback((msg: string) => {
    setToastMsg(msg)
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current)
    toastTimerRef.current = window.setTimeout(() => {
      setToastMsg(null)
    }, 2600)
  }, [])

  const formatMoney = useCallback(
    (inr: number, aed: number) =>
      currency === 'INR'
        ? `₹${Math.round(inr).toLocaleString('en-IN')}`
        : `AED ${Math.round(aed).toLocaleString('en-US')}`,
    [currency]
  )

  const physRef = useRef({
    index: 0,
    target: 0,
    cur: -1.15,
    vel: 0,
    W: 960,
    H: 600,
    modelH: 520,
    fs: 1.08,
    still: false,
    visible: true,
    dragging: false,
    raf: 0,
    last: 0,
    mobile: false,
    playing: false,
    engaged: false,
    panelHover: false,
    lbOpen: false,
    first: true,
    rm: false,
    blurCache: new WeakMap<HTMLElement, number>(),
  })

  physRef.current.lbOpen = lbOpen
  physRef.current.playing = playing
  physRef.current.engaged = engaged

  const showSweep = useCallback(() => {
    const stage = stageRef.current
    if (!stage || physRef.current.rm) return
    stage.classList.remove('is-sweep')
    void stage.offsetWidth
    stage.classList.add('is-sweep')
  }, [])

  const renderActors = useCallback(() => {
    const p = physRef.current
    const step = (2 * Math.PI) / totalActors
    const bw = p.modelH * (571 / 1024)
    const cx = 0.5 * p.W
    const R = (p.mobile ? 0.72 : 0.62) * p.W
    const P = (p.mobile ? 1.9 : 1.65) * p.W
    const floor = p.H - 34
    const horizon = 0.36 * p.H

    for (let a = 0; a < totalActors; a++) {
      const el = actorRefs.current[a]
      if (!el) continue
      let phi = ((a - p.cur) * step) % (2 * Math.PI)
      if (phi > Math.PI) phi -= 2 * Math.PI
      if (phi <= -Math.PI) phi += 2 * Math.PI

      const z = R * (1 - Math.cos(phi))
      const persp = P / (P + z)
      const sl = Math.abs(phi) / step
      const scale = persp * (1 + (p.fs - 1) * clamp(1 - sl, 0, 1))
      const x = cx + R * Math.sin(phi) * persp
      const feet = horizon + (floor - horizon) * persp
      const bottom = p.H - feet
      const blur = sl <= 1 ? 1.8 * sl : Math.min(1.8 + (sl - 1) * 2, 6.5)

      let op = clamp((Math.cos(phi) + 0.55) / 0.3, 0, 1)
      if (p.still && sl < 0.02) op = 0
      if (x + (bw * scale) / 2 < -4 || x - (bw * scale) / 2 > p.W + 4) {
        op = 0
      }

      el.style.transform = `translate3d(${x.toFixed(2)}px,${(-bottom).toFixed(2)}px,0) translateX(-50%) scale(${scale.toFixed(4)})`
      el.style.opacity = op.toFixed(3)
      el.style.zIndex = String(Math.round(scale * 1000))
      el.style.visibility = op < 0.01 ? 'hidden' : 'visible'
      el.style.pointerEvents = op < 0.5 ? 'none' : ''

      const roundedBlur = blur < 0.25 || Math.abs(phi) > Math.PI * 0.72 ? 0 : Math.round(blur * 3) / 3
      if (p.blurCache.get(el) !== roundedBlur) {
        p.blurCache.set(el, roundedBlur)
        el.style.filter = roundedBlur > 0.2 ? `blur(${roundedBlur.toFixed(2)}px)` : ''
      }
    }
  }, [totalActors])

  const kick = useCallback(() => {
    const p = physRef.current

    const frame = (t: number) => {
      p.raf = 0
      if (!p.visible || document.hidden) return
      const dt = p.last ? Math.min(0.032, (t - p.last) / 1000) : 1 / 60
      p.last = t

      // Crisp tracking while dragging; velvety critically-damped silk glide on release/click
      const K = p.dragging ? 150 : 54
      const C = p.dragging ? 2 * Math.sqrt(K) : 2 * Math.sqrt(K) * 1.03
      const subSteps = 4
      const h = dt / subSteps
      for (let s = 0; s < subSteps; s++) {
        const acc = -K * (p.cur - p.target) - C * p.vel
        p.vel += acc * h
        p.cur += p.vel * h
      }
      let settled = false
      if (Math.abs(p.cur - p.target) <= 0.00035 && Math.abs(p.vel) <= 0.0004) {
        p.cur = p.target
        p.vel = 0
        settled = true
      }
      const nextStill = settled && !p.dragging
      if (p.still !== nextStill) {
        p.still = nextStill
        setIsStill(nextStill)
        rootRef.current?.classList.toggle('rw--still', nextStill)
      }
      renderActors()
      if (!settled || p.dragging) {
        p.raf = requestAnimationFrame(frame)
      } else {
        p.last = 0
      }
    }

    if (!p.visible && rootRef.current) {
      const rr = rootRef.current.getBoundingClientRect()
      if (rr.height > 0 && rr.bottom > 0 && rr.top < window.innerHeight) {
        p.visible = true
      }
    }

    if (!p.raf && p.visible) {
      p.last = 0
      p.raf = requestAnimationFrame(frame)
    } else if (!p.visible) {
      renderActors()
    }
  }, [renderActors])

  const measure = useCallback(() => {
    const stage = stageRef.current
    const root = rootRef.current
    if (!stage || !root) return
    const p = physRef.current
    p.mobile = window.innerWidth < 750
    const hdr = (document.querySelector('.site-header') as HTMLElement | null)?.offsetHeight ?? 88
    if (window.innerWidth >= 1100) {
      root.style.setProperty('--rw-frame-h', `${Math.max(420, window.innerHeight - hdr)}px`)
    } else {
      root.style.removeProperty('--rw-frame-h')
    }
    const r = stage.getBoundingClientRect()
    p.W = r.width || 960
    p.H = r.height || 580
    p.fs = 1.08
    p.modelH = Math.max(200, Math.round((p.H - 34 - 18) / p.fs))
    stage.style.setProperty('--rw-model-h', `${p.modelH}px`)
    stage.style.setProperty('--rw-hx', `${0.5 * p.W}px`)
    stage.style.setProperty('--rw-hy', '34px')
    root.style.setProperty('--rw-fs', String(p.fs))
    kick()
  }, [kick])

  const commitIndex = useCallback(
    (nextIdx: number) => {
      const look = looks[nextIdx]
      if (!look) return
      const p = physRef.current
      const changed = nextIdx !== p.index || p.first
      p.index = nextIdx
      setActiveIndex(nextIdx)
      setFocusedLookSlug(look.slug)

      if (changed) {
        if (!p.first) {
          setLbOpen(false)
          showSweep()
          trackEvent('look_focused', look.slug)
        }
        setHotIdx(null)
        setBundleMsg('')
        setPanelKey((k) => k + 1)
      }
      p.first = false
      kick()
    },
    [kick, looks, setFocusedLookSlug, showSweep]
  )

  const moveTo = useCallback(
    (T: number) => {
      const p = physRef.current
      p.target = T
      p.still = false
      setIsStill(false)
      rootRef.current?.classList.remove('rw--still')
      commitIndex(mod(T, nLooks))
      kick()
    },
    [commitIndex, kick, nLooks]
  )

  const goToIndex = useCallback(
    (i: number) => {
      let d = mod(i - physRef.current.index, nLooks)
      if (d > nLooks / 2) d -= nLooks
      moveTo(Math.round(physRef.current.target) + d)
    },
    [moveTo, nLooks]
  )

  const nextLook = useCallback(() => moveTo(Math.round(physRef.current.target) + 1), [moveTo])
  const prevLook = useCallback(() => moveTo(Math.round(physRef.current.target) - 1), [moveTo])

  const engage = useCallback(() => {
    setEngaged(true)
    setPlaying(false)
    physRef.current.engaged = true
    physRef.current.playing = false
  }, [])

  const openLightbox = useCallback(() => {
    if (!activeLook) return
    engage()
    setLbOpen(true)
    setSelectedLookSlug(activeLook.slug)
    trackEvent('look_selected', activeLook.slug)
    window.setTimeout(() => closeBtnRef.current?.focus({ preventScroll: true }), 40)
  }, [activeLook, engage, setSelectedLookSlug])

  const closeLightbox = useCallback(() => {
    setLbOpen(false)
    setHotIdx(null)
  }, [])

  const highlightItem = useCallback((idx: number, scrollIntoView: boolean) => {
    setHotIdx(idx)
    if (!scrollIntoView) return
    const li = itemRefs.current[idx]
    const list = listRef.current
    if (!li || !list) return
    const beh: ScrollBehavior = physRef.current.rm ? 'auto' : 'smooth'
    if (list.scrollHeight > list.clientHeight + 2) {
      list.scrollTo({ top: li.offsetTop - list.offsetTop - 12, behavior: beh })
    } else {
      const r = li.getBoundingClientRect()
      if (r.top < 0 || r.bottom > window.innerHeight - 140) {
        window.scrollBy({ top: r.top - 0.3 * window.innerHeight, behavior: beh })
      }
    }
  }, [])

  // Mount & pre-mark cached decoded images
  useEffect(() => {
    setMounted(true)
    const rm = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    const p = physRef.current
    if (p.raf) {
      cancelAnimationFrame(p.raf)
      p.raf = 0
    }
    p.rm = rm
    p.index = 0
    p.target = 0
    p.cur = rm ? 0 : -1.15
    p.vel = 0
    p.still = false
    p.visible = true
    p.dragging = false
    p.last = 0
    p.first = true
    setIsStill(false)

    if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
      setPointerFine(true)
    }

    const imgs = document.querySelectorAll<HTMLImageElement>('[data-model-image]')
    const preDecoded: Record<string, boolean> = {}
    imgs.forEach((im) => {
      const src = im.getAttribute('src')
      if (src && im.complete && im.naturalWidth > 0) preDecoded[src] = true
    })
    if (Object.keys(preDecoded).length > 0) {
      setDecodedMap((prev) => ({ ...prev, ...preDecoded }))
    }

    let revealRaf1 = 0
    let revealRaf2 = 0
    revealRaf1 = requestAnimationFrame(() => {
      revealRaf2 = requestAnimationFrame(() => setRevealed(true))
    })

    if (!rm) {
      setPlaying(true)
      p.playing = true
    }

    measure()
    if (looks[0]) {
      setFocusedLookSlug(looks[0].slug)
    }
    return () => {
      cancelAnimationFrame(revealRaf1)
      cancelAnimationFrame(revealRaf2)
      if (p.raf) {
        cancelAnimationFrame(p.raf)
        p.raf = 0
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Autoplay 5000ms timer
  useEffect(() => {
    if (!playing || engaged || lbOpen || dragging || !mounted) return
    const t = window.setTimeout(() => {
      if (
        physRef.current.playing &&
        physRef.current.visible &&
        !physRef.current.dragging &&
        !document.hidden &&
        !physRef.current.panelHover &&
        !physRef.current.lbOpen &&
        !physRef.current.engaged
      ) {
        nextLook()
      }
    }, 5000)
    return () => window.clearTimeout(t)
  }, [activeIndex, playing, engaged, lbOpen, dragging, mounted, nextLook])

  // Stage ResizeObserver, Visibility & Wheel/Keyboard listeners
  useEffect(() => {
    const stage = stageRef.current
    const root = rootRef.current
    if (!stage || !root) return

    let rt: number | undefined
    const onResize = () => {
      window.clearTimeout(rt)
      rt = window.setTimeout(measure, 120)
    }
    window.addEventListener('resize', onResize)
    const ro = new ResizeObserver(() => measure())
    ro.observe(stage)

    const io = new IntersectionObserver(
      (entries) => {
        physRef.current.visible = entries[0].isIntersecting
        if (entries[0].isIntersecting) kick()
      },
      { threshold: 0 }
    )
    io.observe(root)

    const onVis = () => {
      if (!document.hidden) kick()
    }
    document.addEventListener('visibilitychange', onVis)

    const onPageShow = (e: PageTransitionEvent) => {
      if (e.persisted) {
        physRef.current.raf = 0
        physRef.current.visible = true
        setRevealed(true)
        measure()
        kick()
      }
    }
    window.addEventListener('pageshow', onPageShow)

    let wacc = 0
    let wlock = 0
    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return
      e.preventDefault()
      if (performance.now() < wlock) return
      wacc += e.deltaX
      if (Math.abs(wacc) > 45) {
        if (wacc > 0) nextLook()
        else prevLook()
        wacc = 0
        wlock = performance.now() + 520
      }
    }
    stage.addEventListener('wheel', onWheel, { passive: false })

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && physRef.current.lbOpen) {
        closeLightbox()
      }
    }
    window.addEventListener('keydown', onKeyDown)

    return () => {
      window.removeEventListener('resize', onResize)
      ro.disconnect()
      io.disconnect()
      document.removeEventListener('visibilitychange', onVis)
      window.removeEventListener('pageshow', onPageShow)
      stage.removeEventListener('wheel', onWheel)
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [closeLightbox, kick, measure, nextLook, prevLook])

  // Custom Drag / View cursor lerp loop
  useEffect(() => {
    if (!pointerFine) return
    const stage = stageRef.current
    const curEl = cursorRef.current
    if (!stage || !curEl) return

    let cx = 0
    let cy = 0
    let tx = 0
    let ty = 0
    let cr = 0
    let lastC = 0
    let seen = false

    const loop = (now: number) => {
      const dt = lastC ? Math.min(0.05, (now - lastC) / 1000) : 1 / 60
      lastC = now
      const k = physRef.current.rm ? 1 : 1 - Math.exp(-15 * dt)
      cx += (tx - cx) * k
      cy += (ty - cy) * k
      curEl.style.transform = `translate3d(${cx.toFixed(2)}px,${cy.toFixed(2)}px,0)`
      if (Math.hypot(tx - cx, ty - cy) > 0.15) {
        cr = requestAnimationFrame(loop)
      } else {
        cr = 0
        lastC = 0
      }
    }

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      const r = stage.getBoundingClientRect()
      tx = e.clientX - r.left
      ty = e.clientY - r.top
      if (!seen) {
        seen = true
        cx = tx
        cy = ty
      }
      curEl.classList.add('is-on')
      const targetEl = e.target as HTMLElement | null
      curEl.classList.toggle('is-view', !physRef.current.dragging && !!targetEl?.closest('.rw__zoom'))
      curEl.classList.toggle('is-link', !physRef.current.dragging && !!targetEl?.closest('.rw__hit'))
      if (!cr) cr = requestAnimationFrame(loop)
    }

    const onLeave = () => {
      curEl.classList.remove('is-on', 'is-link', 'is-view')
    }

    stage.addEventListener('pointermove', onMove)
    stage.addEventListener('pointerleave', onLeave)
    return () => {
      if (cr) cancelAnimationFrame(cr)
      stage.removeEventListener('pointermove', onMove)
      stage.removeEventListener('pointerleave', onLeave)
    }
  }, [pointerFine])

  // Pointer drag physics
  const dragRef = useRef<{
    x: number
    y: number
    t: number
    id: number
    drag: boolean
    s: { x: number; t: number }[]
  } | null>(null)
  const suppressClickUntilRef = useRef(0)

  const unitPx = () => Math.max(physRef.current.mobile ? 90 : 120, 0.3 * physRef.current.W)

  const handleStagePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return
    dragRef.current = {
      x: e.clientX,
      y: e.clientY,
      t: physRef.current.target,
      id: e.pointerId,
      drag: false,
      s: [{ x: e.clientX, t: performance.now() }],
    }
  }

  const endDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    const pd = dragRef.current
    if (!pd) return
    dragRef.current = null
    if (!pd.drag) return
    physRef.current.dragging = false
    setDragging(false)
    suppressClickUntilRef.current = performance.now() + 80
    const dx = e.clientX - pd.x
    const a = pd.s[0]
    const b = pd.s[pd.s.length - 1]
    const vx = b.t > a.t ? (b.x - a.x) / (b.t - a.t) : 0
    const from = Math.round(pd.t)
    let nextTarget: number
    if (physRef.current.mobile) {
      if (Math.abs(dx) > 30 || Math.abs(vx) > 0.3) nextTarget = from - (dx > 0 ? 1 : -1)
      else nextTarget = from
    } else {
      nextTarget = Math.round(physRef.current.target - (vx * 160) / unitPx())
      if (nextTarget === from && Math.abs(vx) > 0.3) {
        nextTarget = from + (vx > 0 ? -1 : 1)
      }
      nextTarget = clamp(nextTarget, from - 2, from + 2)
    }
    moveTo(nextTarget)
  }

  const handleStagePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const pd = dragRef.current
    if (!pd || e.pointerId !== pd.id) return
    if (e.pointerType === 'mouse' && e.buttons === 0) {
      endDrag(e)
      return
    }
    const dx = e.clientX - pd.x
    const dy = e.clientY - pd.y
    if (!pd.drag) {
      if (Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx)) {
        dragRef.current = null
        return
      }
      if (Math.abs(dx) > 8 && Math.abs(dx) > 1.2 * Math.abs(dy)) {
        pd.drag = true
        physRef.current.dragging = true
        setDragging(true)
        try {
          stageRef.current?.setPointerCapture(e.pointerId)
        } catch {
          /* ignore */
        }
      }
    }
    if (pd.drag) {
      pd.s.push({ x: e.clientX, t: performance.now() })
      if (pd.s.length > 6) pd.s.shift()
      physRef.current.target = pd.t - dx / unitPx()
      physRef.current.still = false
      setIsStill(false)
      rootRef.current?.classList.remove('rw--still')
      kick()
    }
  }

  const handleActorClick = (actorIndex: number) => {
    if (performance.now() < suppressClickUntilRef.current) return
    let k = mod(actorIndex - Math.round(physRef.current.target), totalActors)
    if (k > totalActors / 2) k -= totalActors
    if (k !== 0 && Math.abs(k) < totalActors / 2) {
      moveTo(Math.round(physRef.current.target) + k)
    } else {
      openLightbox()
    }
  }

  const keyFor = (lookSlug: string, sku: string) => `${lookSlug}::${sku}`

  const getChosenSize = (lookSlug: string, sku: string, sizes: string[]) => {
    const k = keyFor(lookSlug, sku)
    return pickedSizes[k] || sizes[1] || sizes[0] || 'Made to measure'
  }

  const isLookComplete = useMemo(() => {
    if (!activeLook || activeLook.components.length < 2) return false
    return activeLook.components.every((c) => addedMap[keyFor(activeLook.slug, c.sku)])
  }, [activeLook, addedMap])

  const handleConfirmPiece = (idx: number) => {
    if (!activeLook) return
    const comp = activeLook.components[idx]
    if (!comp) return
    const k = keyFor(activeLook.slug, comp.sku)
    if (addedMap[k] || loadingMap[k]) return

    engage()
    const chosenSize = getChosenSize(activeLook.slug, comp.sku, comp.sizes)
    setTouchedMap((prev) => ({ ...prev, [k]: true }))
    setLoadingMap((prev) => ({ ...prev, [k]: true }))

    window.setTimeout(() => {
      addComponent(activeLook, idx, chosenSize, false)
      trackEvent('piece_added', `${activeLook.slug}:${comp.sku}`)
      setLoadingMap((prev) => ({ ...prev, [k]: false }))
      setOpenPickers((prev) => ({ ...prev, [k]: false }))
      setAddedMap((prev) => ({ ...prev, [k]: true }))
      setBundleMsg('')
      triggerToast('Piece saved to your styling bag')
    }, 260)
  }

  const handleAddFullLook = () => {
    if (!activeLook || isLookComplete || ctaLoading) return
    engage()
    setBundleMsg('')

    const unadded = activeLook.components.filter(
      (c) => !addedMap[keyFor(activeLook.slug, c.sku)]
    )
    const untouchedOrClosed = unadded.filter((c) => {
      const k = keyFor(activeLook.slug, c.sku)
      return !touchedMap[k] && !openPickers[k]
    })

    if (untouchedOrClosed.length > 0) {
      const opening: Record<string, boolean> = {}
      untouchedOrClosed.forEach((c) => {
        opening[keyFor(activeLook.slug, c.sku)] = true
      })
      setOpenPickers((prev) => ({ ...prev, ...opening }))
      setBundleMsg(
        `Pick a size for: ${untouchedOrClosed.map((c) => c.name).join(', ')}`
      )
      const firstUnaddedIdx = activeLook.components.findIndex(
        (c) => c.sku === untouchedOrClosed[0].sku
      )
      if (firstUnaddedIdx >= 0) highlightItem(firstUnaddedIdx, true)
      return
    }

    setCtaLoading(true)
    const loadingUpdate: Record<string, boolean> = {}
    const sizeMap: Record<string, string> = {}
    unadded.forEach((c) => {
      loadingUpdate[keyFor(activeLook.slug, c.sku)] = true
      sizeMap[c.sku] = getChosenSize(activeLook.slug, c.sku, c.sizes)
    })
    setLoadingMap((prev) => ({ ...prev, ...loadingUpdate }))

    window.setTimeout(() => {
      addFullLook(activeLook, sizeMap, false)
      trackEvent('full_look_added', activeLook.slug)
      const doneAdded: Record<string, boolean> = {}
      const closePickers: Record<string, boolean> = {}
      const stopLoad: Record<string, boolean> = {}
      activeLook.components.forEach((c) => {
        const k = keyFor(activeLook.slug, c.sku)
        doneAdded[k] = true
        closePickers[k] = false
        stopLoad[k] = false
      })
      setAddedMap((prev) => ({ ...prev, ...doneAdded }))
      setOpenPickers((prev) => ({ ...prev, ...closePickers }))
      setLoadingMap((prev) => ({ ...prev, ...stopLoad }))
      setCtaLoading(false)
      triggerToast('Look saved to your styling bag')
    }, 320)
  }

  const totalRawInr = useMemo(
    () => activeLook?.components.reduce((sum, c) => sum + c.priceInr, 0) ?? 0,
    [activeLook]
  )
  const totalRawAed = useMemo(
    () => activeLook?.components.reduce((sum, c) => sum + c.priceAed, 0) ?? 0,
    [activeLook]
  )
  const bundleInr = Math.round(totalRawInr * 0.9)
  const bundleAed = Math.round(totalRawAed * 0.9)

  return (
    <div className="bg-[#f2eee5] text-[#14110f]">
      {/* Exact Template Light Editorial Top Bar */}
      <header className="site-header shopify-section-group-header-group">
        <Link href="/" className="brand" aria-label="Vanshika Babbar home">
          <b style={{ fontFamily: 'var(--font-cinzel), "Cinzel", Georgia, serif', fontWeight: 500 }}>
            Vanshika Babbar
          </b>
          <i>Bespoke Tailoring</i>
        </Link>

        <nav aria-label="Main navigation">
          <Link href="/" aria-current="page">
            Home
          </Link>

          <div
            ref={collectionsRef}
            className={`nav-dd ${collectionsOpen ? 'is-open' : ''}`}
            onMouseEnter={openCollectionsMenu}
            onMouseLeave={scheduleCloseCollectionsMenu}
          >
            <Link href="/collections" className="py-3" onClick={() => setCollectionsOpen(false)}>
              Collections
            </Link>
            <button
              type="button"
              className="nav-dd-btn !pl-1"
              aria-label="Collections sub-categories"
              aria-expanded={collectionsOpen}
              aria-haspopup="menu"
              onClick={() => setCollectionsOpen((v) => !v)}
            >
              <ChevronDown className="nav-dd-chevron h-3.5 w-3.5" strokeWidth={1.7} />
            </button>
            <div className="nav-dd-panel" role="menu">
              <Link href="/collections?category=Sports+Jackets" role="menuitem" onClick={() => setCollectionsOpen(false)}>
                Sports Jackets
              </Link>
              <Link href="/collections?category=Single+Breasted" role="menuitem" onClick={() => setCollectionsOpen(false)}>
                Single Breasted
              </Link>
              <Link href="/collections?category=Double+Breasted" role="menuitem" onClick={() => setCollectionsOpen(false)}>
                Double Breasted
              </Link>
              <Link href="/collections?category=Shirts" role="menuitem" onClick={() => setCollectionsOpen(false)}>
                Shirts
              </Link>
            </div>
          </div>

          <Link href="/design">Custom Suits</Link>

          <div
            ref={houseRef}
            className={`nav-dd ${houseOpen ? 'is-open' : ''}`}
            onMouseEnter={openHouseMenu}
            onMouseLeave={scheduleCloseHouseMenu}
          >
            <button
              type="button"
              className="nav-dd-btn"
              aria-expanded={houseOpen}
              aria-haspopup="menu"
              onClick={() => setHouseOpen((v) => !v)}
            >
              <span>The House</span>
              <ChevronDown className="nav-dd-chevron h-3.5 w-3.5" strokeWidth={1.7} />
            </button>
            <div className="nav-dd-panel" role="menu">
              <Link href="/services" role="menuitem" onClick={() => setHouseOpen(false)}>
                Services
              </Link>
              <Link href="/about" role="menuitem" onClick={() => setHouseOpen(false)}>
                About
              </Link>
              <Link href="/brands" role="menuitem" onClick={() => setHouseOpen(false)}>
                Brands
              </Link>
            </div>
          </div>

          <Link href="/appointments">Book Appointment</Link>
        </nav>

        <div className="flex items-center gap-2 sm:gap-3">
          <div
            className="inline-flex border border-[#d6cfc3] bg-[#fbf9f5]"
            role="group"
            aria-label="Currency selector"
          >
            {(['INR', 'AED'] as const).map((curr) => (
              <button
                key={curr}
                type="button"
                onClick={() => setCurrency(curr)}
                className={`cursor-pointer border-0 px-2 py-1.5 text-[10px] font-medium uppercase tracking-[0.14em] transition-colors sm:px-2.5 ${
                  currency === curr
                    ? 'bg-[#14110f] text-[#fbf9f5]'
                    : 'bg-transparent text-[#6f675c] hover:text-[#14110f]'
                }`}
              >
                {curr}
              </button>
            ))}
          </div>

          <button
            id="open-bag"
            type="button"
            aria-label="Open styling bag"
            onClick={() => {
              trackEvent('bag_opened', activeLook?.slug)
              setBagOpen(true)
            }}
          >
            <svg
              width="22"
              height="24"
              viewBox="0 0 24 26"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.3"
            >
              <path d="M4 8h16l1 16H3L4 8zM8 8V6a4 4 0 0 1 8 0v2" />
            </svg>
            <span data-cart-count>{totalBagCount}</span>
          </button>

          <button
            type="button"
            aria-label={mobileNavOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileNavOpen}
            onClick={() => setMobileNavOpen((v) => !v)}
            className="site-header-menu-btn"
          >
            {mobileNavOpen ? <X className="h-4 w-4" strokeWidth={1.6} /> : <Menu className="h-4 w-4" strokeWidth={1.6} />}
          </button>
        </div>
      </header>

      {/* Mobile & Tablet Navigation Drawer for Homepage */}
      {mobileNavOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Site navigation"
          className="fixed inset-0 z-[100] flex flex-col justify-between gap-6 overflow-y-auto bg-[#fbf9f5] px-6 pb-8 pt-6 text-[#14110f] sm:px-10"
        >
          <div>
            <div className="flex items-center justify-between border-b border-[#d6cfc3] pb-4">
              <div className="flex flex-col leading-none">
                <span
                  className="text-xl font-medium uppercase tracking-[0.18em]"
                  style={{ fontFamily: 'var(--font-cinzel), "Cinzel", Georgia, serif' }}
                >
                  Vanshika Babbar
                </span>
                <span className="mt-1 text-[9px] uppercase tracking-[0.3em] text-[#8a7a5a]">
                  Bespoke Tailoring · Dubai &amp; Delhi
                </span>
              </div>
              <button
                type="button"
                aria-label="Close navigation menu"
                onClick={() => setMobileNavOpen(false)}
                className="flex h-10 w-10 items-center justify-center border border-[#d6cfc3] text-[#14110f]"
              >
                <X className="h-4 w-4" strokeWidth={1.6} />
              </button>
            </div>

            <nav aria-label="Mobile navigation" className="mt-4 flex flex-col">
              <Link
                href="/"
                onClick={() => setMobileNavOpen(false)}
                className="border-b border-[#e5ded2] py-3.5 font-serif text-2xl font-light text-[#14110f] transition-colors hover:text-[#8a7a5a]"
              >
                Home
              </Link>
              <div className="border-b border-[#e5ded2] py-3.5">
                <Link
                  href="/collections"
                  onClick={() => setMobileNavOpen(false)}
                  className="block font-serif text-2xl font-light text-[#14110f] transition-colors hover:text-[#8a7a5a]"
                >
                  Collections
                </Link>
                <div className="mt-2 grid grid-cols-2 gap-x-4 gap-y-2 pl-3">
                  {[
                    { label: 'Sports Jackets', href: '/collections?category=Sports+Jackets' },
                    { label: 'Single Breasted', href: '/collections?category=Single+Breasted' },
                    { label: 'Double Breasted', href: '/collections?category=Double+Breasted' },
                    { label: 'Shirts', href: '/collections?category=Shirts' },
                  ].map((sub) => (
                    <Link
                      key={sub.href}
                      href={sub.href}
                      onClick={() => setMobileNavOpen(false)}
                      className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#8a7a5a] hover:text-[#14110f]"
                    >
                      {sub.label}
                    </Link>
                  ))}
                </div>
              </div>
              {[
                { label: 'Custom Suits Studio', href: '/design' },
                { label: 'Services', href: '/services' },
                { label: 'About & Heritage', href: '/about' },
                { label: 'Brands & Cloth Houses', href: '/brands' },
                { label: 'Journal', href: '/journal' },
              ].map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileNavOpen(false)}
                  className="border-b border-[#e5ded2] py-3.5 font-serif text-2xl font-light text-[#14110f] transition-colors hover:text-[#8a7a5a]"
                >
                  {link.label}
                </Link>
              ))}
            </nav>
          </div>

          <div className="space-y-3">
            <Link
              href="/appointments"
              onClick={() => setMobileNavOpen(false)}
              className="block w-full bg-[#14110f] px-6 py-4 text-center text-[11px] font-medium uppercase tracking-[0.2em] text-[#fbf9f5]"
            >
              Book Private Appointment
            </Link>
            <div className="flex items-center justify-between border border-[#d6cfc3] bg-[#f2eee5] px-4 py-3 text-[11px]">
              <span className="uppercase tracking-[0.16em] text-[#6f675c]">Currency</span>
              <div className="inline-flex gap-2">
                {(['INR', 'AED'] as const).map((curr) => (
                  <button
                    key={curr}
                    type="button"
                    onClick={() => setCurrency(curr)}
                    className={`px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] ${
                      currency === curr ? 'bg-[#14110f] text-[#fbf9f5]' : 'text-[#6f675c]'
                    }`}
                  >
                    {curr}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Main Split-Screen Runway Section */}
      <section
        id="Runway-vanshika"
        ref={rootRef}
        className={[
          'rw',
          'rw--popup',
          'rw--js',
          revealed ? 'is-revealed' : '',
          isStill ? 'rw--still' : '',
          dragging ? 'is-dragging' : '',
          playing ? 'rw--playing' : '',
          pointerFine ? 'rw--cursor' : '',
        ]
          .filter(Boolean)
          .join(' ')}
        style={
          {
            '--rw-progress': ((activeIndex + 1) / nLooks).toFixed(3),
          } as React.CSSProperties
        }
      >
        <div className="rw__sticky">
          <div className="rw__grid">
            {/* Left Stage */}
            <div className="rw__left">
              <div className="rw__head">
                <div className="rw__intro">
                  <span className="rw__eyebrow">The Autumn–Winter Atelier</span>
                  <h1 className="rw__title">The Tailored Edit.</h1>
                  <p className="rw__sub">
                    Seven bespoke looks, cut head to toe. Tap a look to see every piece.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    engage()
                    setListOpen((v) => !v)
                  }}
                  className="cursor-pointer border-0 border-b border-[#d6cfc3] bg-transparent pb-1 text-[9.5px] font-medium uppercase tracking-[0.2em] text-[#6f675c] transition-colors hover:border-[#14110f] hover:text-[#14110f]"
                >
                  {listOpen ? 'Close Index' : 'List View'}
                </button>
              </div>

              <span className="rw__sr" aria-live="polite" aria-atomic="true">
                {activeLook ? `Look ${activeIndex + 1}: ${activeLook.name}` : ''}
              </span>

              {/* 3D Turning Ring Stage */}
              <div
                ref={stageRef}
                className="rw__stage"
                tabIndex={0}
                role="region"
                aria-roledescription="carousel"
                aria-label="The Tailored Edit — use arrow keys or swipe to change look"
                onPointerDown={handleStagePointerDown}
                onPointerMove={handleStagePointerMove}
                onPointerUp={endDrag}
                onPointerCancel={endDrag}
                onKeyDown={(e) => {
                  if (e.key === 'ArrowRight') {
                    e.preventDefault()
                    nextLook()
                  } else if (e.key === 'ArrowLeft') {
                    e.preventDefault()
                    prevLook()
                  }
                }}
              >
                <div className="rw__actors">
                  {Array.from({ length: totalActors }).map((_, a) => {
                    const lookIdx = a % nLooks
                    const L = looks[lookIdx]
                    if (!L) return null
                    let k = mod(a - Math.round(physRef.current.target), totalActors)
                    if (k > totalActors / 2) k -= totalActors
                    const accessible = k !== 0 && Math.abs(k) <= 2

                    return (
                      <div
                        key={`actor-${a}-${L.slug}`}
                        ref={(el) => {
                          actorRefs.current[a] = el
                        }}
                        className="rw__model"
                        data-rw-model=""
                        data-a={a}
                        data-index={lookIdx}
                        aria-hidden={!accessible}
                      >
                        <span className="rw__shadow" />
                        <div className="rw__figure">
                          <div className={`rw__art${isSeamlessLook(L.slug, L.imageUrl) ? ' rw__art--seamless' : ''}`}>
                            <img
                              src={L.imageUrl}
                              alt={L.name}
                              data-model-image=""
                              draggable={false}
                              loading={a < nLooks ? 'eager' : 'lazy'}
                              decoding="async"
                              className={decodedMap[L.imageUrl] ? 'is-decoded' : 'is-decoded'}
                              onLoad={() =>
                                setDecodedMap((prev) =>
                                  prev[L.imageUrl] ? prev : { ...prev, [L.imageUrl]: true }
                                )
                              }
                            />
                            <button
                              type="button"
                              className="rw__hit"
                              tabIndex={accessible ? 0 : -1}
                              aria-label={`Look ${lookIdx + 1}: ${L.name}`}
                              onClick={() => handleActorClick(a)}
                            />
                          </div>
                        </div>
                      </div>
                    )
                  })}
                </div>

                {/* Focused Centered Hero Figures */}
                <div className="rw__heroes">
                  {looks.map((L, i) => (
                    <div
                      key={`hero-${L.slug}`}
                      className={`rw__hero${i === activeIndex ? ' is-on' : ''}`}
                      data-rw-hero=""
                      data-index={i}
                      aria-hidden={i !== activeIndex}
                    >
                      <div className="rw__figure">
                        <span className="rw__shadow" />
                        <div className={`rw__art${isSeamlessLook(L.slug, L.imageUrl) ? ' rw__art--seamless' : ''}`}>
                          <img
                            src={L.imageUrl}
                            alt={L.name}
                            data-model-image=""
                            draggable={false}
                            decoding="async"
                            className="is-decoded"
                          />
                          <button
                            type="button"
                            className="rw__zoom"
                            aria-label={`View look: ${L.name}`}
                            tabIndex={i === activeIndex ? 0 : -1}
                            onClick={openLightbox}
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <span ref={sweepRef} className="rw__sweep" />

                <span ref={cursorRef} className="rw__cursor">
                  <span className="rw__cursor-in">
                    <span className="rw__cursor-label rw__cursor-drag">Drag</span>
                    <span className="rw__cursor-label rw__cursor-view">View</span>
                  </span>
                </span>
              </div>

              {/* Bottom 01-07 Progress Controls */}
              <div className="rw__controls">
                <button
                  type="button"
                  className="rw__icon"
                  data-rw-prev=""
                  aria-label="Previous look"
                  onClick={() => {
                    engage()
                    prevLook()
                  }}
                >
                  <svg
                    width="26"
                    height="14"
                    viewBox="0 0 26 14"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M25 7H1M7 1L1 7l6 6" />
                  </svg>
                </button>

                <div className="rw__ticks">
                  {looks.map((L, i) => {
                    const isCur = i === activeIndex
                    const isPast = i < activeIndex
                    return (
                      <button
                        key={`tick-${L.slug}`}
                        type="button"
                        className={[
                          'rw__tick',
                          isPast ? 'is-past' : '',
                          playing && isCur ? 'is-run' : '',
                        ]
                          .filter(Boolean)
                          .join(' ')}
                        aria-current={isCur ? 'true' : 'false'}
                        aria-label={`Look ${i + 1}: ${L.name}`}
                        onClick={() => {
                          engage()
                          goToIndex(i)
                        }}
                      >
                        <span className="rw__tick-bar" />
                        <span className="rw__tick-label">
                          0{i + 1}
                          <span className="rw__tick-name">&nbsp;&nbsp;{L.name}</span>
                        </span>
                      </button>
                    )
                  })}
                </div>

                <button
                  type="button"
                  className="rw__icon rw__auto"
                  aria-pressed={playing}
                  aria-label="Autoplay"
                  onClick={() => {
                    if (!playing) {
                      setEngaged(false)
                      physRef.current.engaged = false
                    }
                    const next = !playing
                    setPlaying(next)
                    physRef.current.playing = next
                  }}
                >
                  <svg className="i-play" width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M7 4.5v15l12.5-7.5z" />
                  </svg>
                  <svg className="i-pause" width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M6.5 4.5h3.5v15H6.5zM14 4.5h3.5v15H14z" />
                  </svg>
                </button>

                <button
                  type="button"
                  className="rw__icon"
                  data-rw-next=""
                  aria-label="Next look"
                  onClick={() => {
                    engage()
                    nextLook()
                  }}
                >
                  <svg
                    width="26"
                    height="14"
                    viewBox="0 0 26 14"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M1 7h24M19 1l6 6-6 6" />
                  </svg>
                </button>
              </div>

              {/* "View Look" Lightbox Overlay with Pins */}
              {lbOpen && activeLook && (
                <div
                  className="rw__lb is-open"
                  role="dialog"
                  aria-modal="false"
                  aria-label="View look"
                  onClick={(e) => {
                    if (e.target === e.currentTarget || (e.target as HTMLElement).hasAttribute('data-rw-lbstage')) {
                      closeLightbox()
                    }
                  }}
                >
                  <button
                    ref={closeBtnRef}
                    type="button"
                    className="rw__lb-close"
                    aria-label="Close look"
                    onClick={closeLightbox}
                  >
                    ×
                  </button>

                  <span className="rw__lb-kicker">
                    Look 0{activeIndex + 1} / 0{nLooks}
                  </span>
                  <h2 className="rw__lb-name">{activeLook.name}</h2>
                  <p className="rw__lb-hint">Tap a pin to see the piece</p>

                  <div className="rw__lb-stage" data-rw-lbstage="">
                    <div
                      className={`rw__lb-fig${
                        isSeamlessLook(activeLook.slug, activeLook.imageUrl) ? ' rw__lb-fig--seamless' : ''
                      }`}
                    >
                      <img src={activeLook.imageUrl} alt={activeLook.name} draggable={false} />
                      {activeLook.components.map((comp, idx) => {
                        const hs = activeLook.hotspots[idx]
                        const leftPct = hs?.xPct ?? 50
                        const topPct = hs?.yPct ?? 30 + idx * 24
                        return (
                          <button
                            key={comp.sku}
                            type="button"
                            className={`rw__pin${hotIdx === idx ? ' is-hot' : ''}${leftPct > 55 ? ' rw__pin--flip' : ''}`}
                            data-tip={comp.name}
                            style={
                              {
                                left: `${leftPct}%`,
                                top: `${topPct}%`,
                                '--pi': idx + 1,
                              } as React.CSSProperties
                            }
                            aria-label={`${idx + 1}: ${comp.name}`}
                            onClick={() => {
                              engage()
                              trackEvent('hotspot_opened', `${activeLook.slug}:${comp.sku}`)
                              highlightItem(idx, true)
                            }}
                          >
                            <span className="rw__pin-dot">{idx + 1}</span>
                          </button>
                        )
                      })}
                    </div>
                  </div>

                  {/* Subtle atelier utility bar inside View Look */}
                  <div className="mt-3 flex flex-wrap items-center justify-center gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        const targetIdx = mod(activeIndex - 1, nLooks)
                        goToIndex(targetIdx)
                      }}
                      className="cursor-pointer border border-[#d6cfc3] bg-[#fbf9f5] px-4 py-2 text-[10px] font-medium uppercase tracking-[0.16em] text-[#14110f] transition-colors hover:border-[#14110f]"
                    >
                      Prev Look
                    </button>
                    <Link
                      href={`/design?look=${encodeURIComponent(activeLook.slug)}`}
                      className="border border-[#14110f] bg-[#14110f] px-5 py-2 text-[10px] font-medium uppercase tracking-[0.16em] text-[#fbf9f5] transition-colors hover:bg-[#a88a4e]"
                    >
                      Design Custom Suit
                    </Link>
                    <button
                      type="button"
                      onClick={() => {
                        const targetIdx = mod(activeIndex + 1, nLooks)
                        goToIndex(targetIdx)
                      }}
                      className="cursor-pointer border border-[#d6cfc3] bg-[#fbf9f5] px-4 py-2 text-[10px] font-medium uppercase tracking-[0.16em] text-[#14110f] transition-colors hover:border-[#14110f]"
                    >
                      Next Look
                    </button>
                  </div>
                </div>
              )}

              {/* Accessible List View Overlay */}
              {listOpen && (
                <div
                  className="absolute inset-0 z-35 overflow-y-auto bg-[#fbf9f5] p-4 sm:p-10"
                  role="dialog"
                  aria-label="Complete collection index"
                >
                  <div className="mx-auto max-w-4xl">
                    <div className="flex flex-wrap items-end justify-between gap-3 border-b border-[#d6cfc3] pb-3.5">
                      <div>
                        <span className="rw__eyebrow !text-[9px]">Complete Index</span>
                        <h2 className="mt-1 font-serif text-xl font-medium text-[#14110f] sm:text-2xl">
                          All Seven Tailored Looks
                        </h2>
                      </div>
                      <button
                        type="button"
                        onClick={() => setListOpen(false)}
                        className="cursor-pointer border border-[#d6cfc3] bg-transparent px-3.5 py-1.5 text-[9.5px] font-medium uppercase tracking-[0.18em] text-[#14110f] hover:border-[#14110f]"
                      >
                        Close Index
                      </button>
                    </div>
                    <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                      {looks.map((look, idx) => (
                        <button
                          key={look.slug}
                          type="button"
                          onClick={() => {
                            setListOpen(false)
                            goToIndex(idx)
                          }}
                          className={`group cursor-pointer border p-2.5 text-left transition-colors sm:p-3 ${
                            idx === activeIndex
                              ? 'border-[#14110f] bg-[#f5f1ea]'
                              : 'border-[#d6cfc3] bg-white hover:border-[#14110f]'
                          }`}
                        >
                          <div
                            className={`w-full overflow-hidden ${
                              isSeamlessLook(look.slug, look.imageUrl)
                                ? 'aspect-[571/1024] bg-[#f2eee5]'
                                : 'aspect-[7.5/16] border border-[#d6cfc3] bg-[#fbf9f5] p-1.5'
                            }`}
                          >
                            <img
                              src={look.imageUrl}
                              alt={look.name}
                              className={`h-full w-full transition-transform duration-500 group-hover:scale-105 ${
                                isSeamlessLook(look.slug, look.imageUrl)
                                  ? 'object-contain object-bottom'
                                  : 'object-cover object-[50.8%_50%]'
                              }`}
                            />
                          </div>
                          <span className="mt-2.5 block text-[9px] uppercase tracking-[0.16em] text-[#a88a4e]">
                            Look {look.number} · {look.tagline}
                          </span>
                          <h3 className="mt-0.5 font-serif text-base font-medium leading-snug text-[#14110f] sm:text-lg">
                            {look.name}
                          </h3>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Right Column: "In this look" Alabaster Panel */}
            <aside
              className="rw__panel"
              onPointerEnter={(e) => {
                if (e.pointerType === 'mouse') physRef.current.panelHover = true
              }}
              onPointerLeave={(e) => {
                if (e.pointerType === 'mouse') physRef.current.panelHover = false
              }}
            >
              <div className="rw__panel-inner">
                <div className="rw__panel-head">
                  <h2 className="rw__panel-title">In this look</h2>
                  <span key={`pc-${panelKey}`} className="rw__label is-swap">
                    {activeLook ? `${activeLook.components.length} pieces` : '0 pieces'}
                  </span>
                </div>

                {activeLook && (
                  <div
                    key={activeLook.slug}
                    className={[
                      'rw__look-panel',
                      'is-in',
                      isLookComplete ? 'is-complete' : '',
                    ]
                      .filter(Boolean)
                      .join(' ')}
                  >
                    <div className="rw__mhead">
                      <span>{activeLook.name}</span>
                    </div>

                    <ul ref={listRef} className="rw__items" role="list">
                      {activeLook.components.map((comp, idx) => {
                        const n = idx + 1
                        const k = keyFor(activeLook.slug, comp.sku)
                        const isPicking = !!openPickers[k]
                        const isLoading = !!loadingMap[k]
                        const isAdded = !!addedMap[k]
                        const isHot = hotIdx === idx
                        const chosenSize = getChosenSize(activeLook.slug, comp.sku, comp.sizes)
                        const thumbUrl = getComponentThumb(
                          comp.sku,
                          `${comp.role} ${comp.name}`,
                          comp.imageUrl,
                          activeLook.slug
                        )
                        const showFeaturedTag =
                          n === 1 && (activeIndex === 1 || activeIndex === 3)

                        return (
                          <li
                            key={comp.sku}
                            ref={(el) => {
                              itemRefs.current[idx] = el
                            }}
                            style={{ '--i': n } as React.CSSProperties}
                            className={[
                              'rw__item',
                              isHot ? 'is-hot' : '',
                              isPicking ? 'is-picking' : '',
                              isLoading ? 'is-loading' : '',
                              isAdded ? 'is-added' : '',
                            ]
                              .filter(Boolean)
                              .join(' ')}
                            onPointerOver={(e) => {
                              if (e.pointerType === 'mouse') setHotIdx(idx)
                            }}
                            onPointerOut={(e) => {
                              if (
                                e.relatedTarget &&
                                !e.currentTarget.contains(e.relatedTarget as Node)
                              ) {
                                setHotIdx((cur) => (cur === idx ? null : cur))
                              }
                            }}
                          >
                            {showFeaturedTag && (
                              <span className="rw__tag">
                                <span className="rw__tag-text">Featured</span>
                              </span>
                            )}

                            <span className="rw__media">
                              <img src={thumbUrl} alt={comp.name} width={160} height={200} />
                              <span className="rw__num">{n}</span>
                            </span>

                            <div className="rw__info">
                              <span className="rw__type">
                                {comp.role} · {comp.fabric}
                              </span>
                              <span className="rw__name">{comp.name}</span>
                              <span className="rw__price">
                                <span>{formatMoney(comp.priceInr, comp.priceAed)}</span>
                              </span>
                            </div>

                            <button
                              type="button"
                              className="rw__add"
                              aria-expanded={isPicking}
                              aria-controls={`Picker-${activeIndex}-${n}`}
                              aria-label={
                                isAdded
                                  ? `Added to bag: ${comp.name}`
                                  : `Add to bag: ${comp.name}`
                              }
                              onClick={() => {
                                engage()
                                if (isAdded || isLoading) return
                                setOpenPickers((prev) => ({ ...prev, [k]: !prev[k] }))
                                setHotIdx(idx)
                              }}
                            >
                              <svg
                                className="i-plus"
                                width="20"
                                height="20"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="1.3"
                              >
                                <path d="M12 4v16M4 12h16" />
                              </svg>
                              <svg
                                className="i-check"
                                width="20"
                                height="20"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="1.5"
                              >
                                <path d="M4.5 12.5l5 5L19.5 7" />
                              </svg>
                              <svg
                                className="i-spin"
                                width="18"
                                height="18"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="1.5"
                              >
                                <path d="M12 3a9 9 0 1 1-9 9" />
                              </svg>
                            </button>

                            <div
                              id={`Picker-${activeIndex}-${n}`}
                              className="rw__picker"
                              hidden={!isPicking}
                            >
                              <fieldset className="rw__opt">
                                <legend>{legendForRole(comp.role)}</legend>
                                <div className="rw__values">
                                  {comp.sizes.map((sizeOpt) => (
                                    <label key={sizeOpt} className="rw__pill">
                                      <input
                                        type="radio"
                                        name={`Opt-${activeIndex}-${n}`}
                                        value={sizeOpt}
                                        checked={chosenSize === sizeOpt}
                                        onChange={() => {
                                          engage()
                                          setPickedSizes((prev) => ({ ...prev, [k]: sizeOpt }))
                                          setTouchedMap((prev) => ({ ...prev, [k]: true }))
                                        }}
                                      />
                                      <span className="rw__pill-label">{sizeOpt}</span>
                                    </label>
                                  ))}
                                </div>
                              </fieldset>

                              <button
                                type="button"
                                className="rw__confirm"
                                onClick={() => handleConfirmPiece(idx)}
                              >
                                <span>Add to bag</span>
                                <span className="rw__sr"> — {comp.name}</span>
                              </button>
                            </div>
                          </li>
                        )
                      })}
                    </ul>

                    {/* Complete the look 10% bundle footer */}
                    <div className="rw__bundle">
                      <p className="rw__msg" role="status" aria-live="polite">
                        {bundleMsg}
                      </p>

                      <div className="rw__bundle-row">
                        <div className="rw__bundle-copy">
                          <span className="rw__bundle-title">Complete the look</span>
                          <span className="rw__bundle-note">
                            Bundle all {activeLook.components.length} and save 10%
                          </span>
                        </div>
                        <div className="rw__bundle-price">
                          <s>{formatMoney(totalRawInr, totalRawAed)}</s>
                          <strong>{formatMoney(bundleInr, bundleAed)}</strong>
                        </div>
                      </div>

                      <button
                        type="button"
                        className={`rw__cta${ctaLoading ? ' is-loading' : ''}`}
                        onClick={handleAddFullLook}
                        disabled={ctaLoading}
                      >
                        <span className="rw__cta-add">Add full look to bag</span>
                        <span className="rw__cta-m">
                          Add full look — {formatMoney(bundleInr, bundleAed)}
                        </span>
                        <span className="rw__cta-done">Full look in your bag</span>
                        <svg
                          className="i-arrow"
                          width="22"
                          height="12"
                          viewBox="0 0 26 14"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.4"
                        >
                          <path d="M1 7h24M19 1l6 6-6 6" />
                        </svg>
                        <svg
                          className="i-spin"
                          width="16"
                          height="16"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.8"
                        >
                          <path d="M12 3a9 9 0 1 1-9 9" />
                        </svg>
                      </button>

                      <div className="grid grid-cols-2 gap-2">
                        <Link
                          href={`/appointments?look=${encodeURIComponent(activeLook.slug)}`}
                          onClick={() => trackEvent('fitting_clicked', activeLook.slug)}
                          className="border border-[#d6cfc3] bg-[#fbf9f5] py-2.5 text-center text-[10px] font-medium uppercase tracking-[0.14em] text-[#14110f] transition-colors hover:border-[#14110f]"
                        >
                          Book a Fitting
                        </Link>
                        <Link
                          href={`/design?look=${encodeURIComponent(activeLook.slug)}`}
                          className="border border-[#d6cfc3] bg-[#fbf9f5] py-2.5 text-center text-[10px] font-medium uppercase tracking-[0.14em] text-[#8a7a5a] transition-colors hover:border-[#14110f] hover:text-[#14110f]"
                        >
                          Customise Suit
                        </Link>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </aside>
          </div>
        </div>
      </section>

      {/* Subtle feedback toast matching #bag-status */}
      <div
        role="status"
        aria-live="polite"
        className={`bag-status-toast flex items-center gap-4 ${
          toastMsg ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
      >
        <span>{toastMsg}</span>
        {toastMsg && (
          <button
            type="button"
            onClick={() => setBagOpen(true)}
            className="cursor-pointer border-0 bg-transparent p-0 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#a88a4e] underline"
          >
            Open bag
          </button>
        )}
      </div>

      {/* Styling Bag Modal */}
      <StylingBagModal
        looks={looks}
        onTrackEvent={trackEvent}
        onShortlistCopied={() => triggerToast('Shortlist copied to clipboard')}
      />
    </div>
  )
}
