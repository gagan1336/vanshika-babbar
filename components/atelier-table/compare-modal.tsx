'use client'

import { useState } from 'react'
import { Trash2, X } from 'lucide-react'
import type {
  AtelierFabric,
  AtelierGarment,
  AtelierOption,
} from '@/lib/atelier-types'
import { computeDesignPricing, formatAtelierPrice } from '@/lib/atelier-engine'
import { generateSuitSnapshotSvg } from '@/lib/atelier-snapshot'
import { useAtelierStore } from '@/lib/use-atelier-store'

export function CompareModal({
  open,
  garments,
  fabrics,
  options,
  onClose,
}: {
  open: boolean
  garments: AtelierGarment[]
  fabrics: AtelierFabric[]
  options: AtelierOption[]
  onClose: () => void
}) {
  const { compareSlots, currency, loadDesign, removeFromCompare } =
    useAtelierStore()
  const [focusIdx, setFocusIdx] = useState(0)

  if (!open) return null

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Compare Saved Bespoke Designs"
      className="fixed inset-0 z-[120] overflow-y-auto bg-chocolate-deep/85 p-4 backdrop-blur-sm sm:p-8"
    >
      <div className="mx-auto my-4 max-w-6xl border border-gold/35 bg-chocolate p-4 text-ivory shadow-2xl sm:my-6 sm:p-10">
        <div className="flex items-start justify-between gap-4 border-b border-ivory/15 pb-5">
          <div>
            <span className="text-[10px] uppercase tracking-luxe text-gold">
              Side-by-Side Comparison ({compareSlots.length} / 3)
            </span>
            <h2 className="mt-1 font-serif text-2xl font-light text-ivory sm:text-3xl">
              Compare Your Saved Commissions
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close comparison"
            className="border border-ivory/20 p-2 text-ivory hover:border-gold"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {compareSlots.length === 0 ? (
          <div className="py-16 text-center text-[14px] text-ivory/65">
            No designs added to Compare yet. Use the &ldquo;Compare&rdquo; button in the
            bottom bar to pin up to 3 variations side by side.
          </div>
        ) : (
          <>
            {compareSlots.length > 1 && (
              <div className="mt-6 flex items-center gap-4 border border-ivory/12 bg-chocolate-deep p-4">
                <label
                  htmlFor="compare-slider"
                  className="text-[10px] uppercase tracking-luxe text-gold"
                >
                  Spotlight Slider
                </label>
                <input
                  id="compare-slider"
                  type="range"
                  min={0}
                  max={compareSlots.length - 1}
                  value={Math.min(focusIdx, compareSlots.length - 1)}
                  onChange={(e) => setFocusIdx(Number(e.target.value))}
                  className="flex-1 accent-[#B59663]"
                />
                <span className="text-[11px] text-ivory/75">
                  Look {Math.min(focusIdx, compareSlots.length - 1) + 1} of{' '}
                  {compareSlots.length}
                </span>
              </div>
            )}

            <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {compareSlots.map((slot, idx) => {
                const fab = fabrics.find((f) => f.id === slot.design.fabricId)
                const gar = garments.find((g) => g.code === slot.design.garment)
                const price = computeDesignPricing(
                  slot.design,
                  garments,
                  fabrics,
                  options
                )
                const svg = generateSuitSnapshotSvg(slot.design, fab)
                const highlighted = idx === Math.min(focusIdx, compareSlots.length - 1)

                return (
                  <div
                    key={slot.id}
                    className={`flex flex-col justify-between border p-5 transition-all ${
                      highlighted
                        ? 'border-gold bg-chocolate-deep shadow-[0_0_24px_rgba(181,150,99,0.2)]'
                        : 'border-ivory/15 bg-chocolate-deep/60 opacity-80'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="text-[9px] uppercase tracking-luxe text-gold">
                          Look 0{idx + 1}
                        </span>
                        <button
                          type="button"
                          onClick={() => removeFromCompare(slot.id)}
                          aria-label={`Remove ${slot.title} from comparison`}
                          className="text-ivory/45 hover:text-ivory"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <div
                        className="mt-3 flex justify-center border border-ivory/10 bg-chocolate-deep p-3"
                        dangerouslySetInnerHTML={{ __html: svg }}
                      />

                      <h3 className="mt-4 font-serif text-xl text-ivory">
                        {slot.title}
                      </h3>
                      <p className="mt-1 text-[13px] font-medium text-gold-light">
                        {formatAtelierPrice(price.totalInr, price.totalAed, currency)}
                      </p>

                      <dl className="mt-4 space-y-1.5 border-t border-ivory/10 pt-3 text-[11px]">
                        <div className="flex justify-between">
                          <dt className="text-ivory/50">Garment</dt>
                          <dd>{gar?.name}</dd>
                        </div>
                        <div className="flex justify-between">
                          <dt className="text-ivory/50">Cloth</dt>
                          <dd>{fab?.pattern} · {fab?.gsm} gsm</dd>
                        </div>
                        <div className="flex justify-between">
                          <dt className="text-ivory/50">Cut</dt>
                          <dd className="capitalize">
                            {slot.design.style.breasted} · {slot.design.style.lapelType}
                          </dd>
                        </div>
                        <div className="flex justify-between">
                          <dt className="text-ivory/50">Internal Lining</dt>
                          <dd>
                            {slot.design.lining.style === 'half'
                              ? 'Half'
                              : slot.design.lining.style === 'no-lining'
                                ? 'No Lining'
                                : 'Full'}
                          </dd>
                        </div>
                      </dl>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        loadDesign(slot.design, garments, fabrics)
                        onClose()
                      }}
                      className="mt-5 w-full border border-gold bg-gold py-2.5 text-[10px] uppercase tracking-luxe text-chocolate-deep hover:bg-ivory"
                    >
                      Try in Virtual Fit
                    </button>
                  </div>
                )
              })}
            </div>
          </>
        )}
      </div>
    </div>
  )
}
