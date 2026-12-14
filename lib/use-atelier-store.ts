'use client'

import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { DEFAULT_DESIGN_STATE } from './atelier-seed'
import type {
  AtelierFabric,
  AtelierGarment,
  CurrencyCode,
  SuitDesignState,
} from './atelier-types'
import { validateAndNormalizeDesign } from './atelier-engine'

export type CameraFocusZone =
  | 'full'
  | 'lapel'
  | 'cuff'
  | 'interior'
  | 'trousers'
  | 'waistcoat'
  | 'monogram'

export type LightingPreset = 'daylight' | 'evening' | 'candlelight'
export type LifestyleScene = 'none' | 'boardroom' | 'jet' | 'wedding' | 'dinner'
export type ViewportDisplayMode = 'compositor' | 'virtual_fit'

export interface CompareDesignSlot {
  id: string
  title: string
  design: SuitDesignState
}

interface AtelierStore {
  design: SuitDesignState
  historyPast: SuitDesignState[]
  historyFuture: SuitDesignState[]
  currency: CurrencyCode
  activeStep: number
  completedSteps: number[]
  viewportMode: ViewportDisplayMode
  virtualScanKey: number
  cameraFocus: CameraFocusZone
  rotationDeg: number
  autoRotate: boolean
  zoom: number
  lighting: LightingPreset
  lifestyleScene: LifestyleScene
  loupeActive: boolean
  soundEnabled: boolean
  listViewOpen: boolean
  fabricWipeKey: number
  notices: string[]
  floatingDelta: { key: number; inr: number; aed: number; label: string } | null
  lastDesignCode: string | null
  compareSlots: CompareDesignSlot[]

  setCurrency: (currency: CurrencyCode) => void
  setActiveStep: (step: number) => void
  markStepComplete: (step: number) => void
  setViewportMode: (mode: ViewportDisplayMode) => void
  triggerVirtualScan: () => void
  setCameraFocus: (zone: CameraFocusZone) => void
  setRotationDeg: (deg: number) => void
  setAutoRotate: (v: boolean) => void
  setZoom: (z: number) => void
  setLighting: (l: LightingPreset) => void
  setLifestyleScene: (s: LifestyleScene) => void
  setLoupeActive: (v: boolean) => void
  setSoundEnabled: (v: boolean) => void
  setListViewOpen: (v: boolean) => void
  setLastDesignCode: (code: string | null) => void
  clearNotices: () => void
  triggerPriceDelta: (inr: number, aed: number, label: string) => void

  loadDesign: (
    next: SuitDesignState,
    garments: AtelierGarment[],
    fabrics: AtelierFabric[]
  ) => void
  updateDesign: (
    updater: (prev: SuitDesignState) => SuitDesignState,
    garments: AtelierGarment[],
    fabrics: AtelierFabric[],
    options?: {
      triggerFabricWipe?: boolean
      triggerVirtualScan?: boolean
      cameraFocus?: CameraFocusZone
      markStep?: number
    }
  ) => void
  undoDesign: () => void
  redoDesign: () => void
  resetDesign: () => void
  addToCompare: (title: string) => void
  removeFromCompare: (id: string) => void
}

const MAX_HISTORY = 25

export const useAtelierStore = create<AtelierStore>()(
  persist(
    (set) => ({
      design: DEFAULT_DESIGN_STATE,
      historyPast: [],
      historyFuture: [],
      currency: 'INR',
      activeStep: 0,
      completedSteps: [],
      viewportMode: 'compositor',
      virtualScanKey: 1,
      cameraFocus: 'full',
      rotationDeg: 0,
      autoRotate: false,
      zoom: 1,
      lighting: 'daylight',
      lifestyleScene: 'none',
      loupeActive: false,
      soundEnabled: false,
      listViewOpen: false,
      fabricWipeKey: 1,
      notices: [],
      floatingDelta: null,
      lastDesignCode: null,
      compareSlots: [],

      setCurrency: (currency) => set({ currency }),
      setActiveStep: (step) => {
        const focusMap: Record<number, CameraFocusZone> = {
          0: 'full',
          1: 'full',
          2: 'lapel',
          3: 'cuff',
          4: 'trousers',
          5: 'waistcoat',
          6: 'interior',
          7: 'cuff',
          8: 'monogram',
          9: 'full',
          10: 'full',
          11: 'full',
        }
        set((state) => ({
          activeStep: step,
          cameraFocus: focusMap[step] || 'full',
          completedSteps: state.completedSteps.includes(state.activeStep)
            ? state.completedSteps
            : [...state.completedSteps, state.activeStep],
        }))
      },
      markStepComplete: (step) =>
        set((state) => ({
          completedSteps: state.completedSteps.includes(step)
            ? state.completedSteps
            : [...state.completedSteps, step],
        })),
      setViewportMode: (viewportMode) =>
        set((state) => ({
          viewportMode,
          virtualScanKey:
            viewportMode === 'virtual_fit'
              ? state.virtualScanKey + 1
              : state.virtualScanKey,
        })),
      triggerVirtualScan: () =>
        set((state) => ({ virtualScanKey: state.virtualScanKey + 1 })),
      setCameraFocus: (cameraFocus) => set({ cameraFocus }),
      setRotationDeg: (deg) => set({ rotationDeg: ((deg % 360) + 360) % 360 }),
      setAutoRotate: (autoRotate) => set({ autoRotate }),
      setZoom: (z) => set({ zoom: Math.min(2.2, Math.max(0.85, z)) }),
      setLighting: (lighting) => set({ lighting }),
      setLifestyleScene: (lifestyleScene) => set({ lifestyleScene }),
      setLoupeActive: (loupeActive) => set({ loupeActive }),
      setSoundEnabled: (soundEnabled) => set({ soundEnabled }),
      setListViewOpen: (listViewOpen) => set({ listViewOpen }),
      setLastDesignCode: (lastDesignCode) => set({ lastDesignCode }),
      clearNotices: () => set({ notices: [] }),
      triggerPriceDelta: (inr, aed, label) =>
        set({
          floatingDelta: { key: Date.now(), inr, aed, label },
        }),

      loadDesign: (next, garments, fabrics) => {
        const { design, notices } = validateAndNormalizeDesign(
          next,
          garments,
          fabrics
        )
        set((state) => ({
          design,
          historyPast: [...state.historyPast, structuredClone(state.design)].slice(
            -MAX_HISTORY
          ),
          historyFuture: [],
          notices,
          fabricWipeKey: state.fabricWipeKey + 1,
          virtualScanKey: state.virtualScanKey + 1,
          cameraFocus: 'full',
        }))
      },

      updateDesign: (updater, garments, fabrics, opts) =>
        set((state) => {
          const candidate = updater(state.design)
          const { design, notices } = validateAndNormalizeDesign(
            candidate,
            garments,
            fabrics
          )
          return {
            design,
            historyPast: [...state.historyPast, structuredClone(state.design)].slice(
              -MAX_HISTORY
            ),
            historyFuture: [],
            notices,
            fabricWipeKey: opts?.triggerFabricWipe
              ? state.fabricWipeKey + 1
              : state.fabricWipeKey,
            virtualScanKey:
              opts?.triggerVirtualScan || opts?.triggerFabricWipe
                ? state.virtualScanKey + 1
                : state.virtualScanKey,
            cameraFocus: opts?.cameraFocus ?? state.cameraFocus,
            completedSteps:
              opts?.markStep !== undefined &&
              !state.completedSteps.includes(opts.markStep)
                ? [...state.completedSteps, opts.markStep]
                : state.completedSteps,
          }
        }),

      undoDesign: () =>
        set((state) => {
          if (state.historyPast.length === 0) return state
          const previous = state.historyPast[state.historyPast.length - 1]
          return {
            design: previous,
            historyPast: state.historyPast.slice(0, -1),
            historyFuture: [structuredClone(state.design), ...state.historyFuture].slice(
              0,
              MAX_HISTORY
            ),
            fabricWipeKey: state.fabricWipeKey + 1,
            virtualScanKey: state.virtualScanKey + 1,
          }
        }),

      redoDesign: () =>
        set((state) => {
          if (state.historyFuture.length === 0) return state
          const next = state.historyFuture[0]
          return {
            design: next,
            historyPast: [...state.historyPast, structuredClone(state.design)].slice(
              -MAX_HISTORY
            ),
            historyFuture: state.historyFuture.slice(1),
            fabricWipeKey: state.fabricWipeKey + 1,
            virtualScanKey: state.virtualScanKey + 1,
          }
        }),

      resetDesign: () =>
        set((state) => ({
          design: DEFAULT_DESIGN_STATE,
          historyPast: [...state.historyPast, structuredClone(state.design)].slice(
            -MAX_HISTORY
          ),
          historyFuture: [],
          activeStep: 0,
          completedSteps: [],
          cameraFocus: 'full',
          rotationDeg: 0,
          zoom: 1,
          lastDesignCode: null,
          notices: [],
          virtualScanKey: state.virtualScanKey + 1,
        })),

      addToCompare: (title) =>
        set((state) => {
          const nextSlot: CompareDesignSlot = {
            id: `cmp-${Date.now()}`,
            title,
            design: structuredClone(state.design),
          }
          const updated = [...state.compareSlots, nextSlot].slice(-3)
          return { compareSlots: updated }
        }),

      removeFromCompare: (id) =>
        set((state) => ({
          compareSlots: state.compareSlots.filter((s) => s.id !== id),
        })),
    }),
    {
      name: 'vb_atelier_design_v1',
      partialize: (state) => ({
        design: state.design,
        currency: state.currency,
        compareSlots: state.compareSlots,
        lastDesignCode: state.lastDesignCode,
      }),
    }
  )
)
