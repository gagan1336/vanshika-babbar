'use client'

import { RotateCcw, Ruler } from 'lucide-react'

export type ChartUnit = 'in' | 'cm'

export interface MeasurementFieldDef {
  key:
    | 'jacketLength'
    | 'chest'
    | 'shoulder'
    | 'waist'
    | 'hip'
    | 'sleeveLength'
    | 'trouserWaist'
    | 'trouserHip'
    | 'trouserOutseam'
    | 'trouserInseam'
    | 'trouserBottomRound'
  group: 'coat' | 'trousers'
  zone: string
  label: string
  hintIn: string
  hintCm: string
}

export const COAT_MEASUREMENT_FIELDS: readonly MeasurementFieldDef[] = [
  { key: 'jacketLength', group: 'coat', zone: 'coat length', label: 'Coat Length', hintIn: '29.5', hintCm: '75' },
  { key: 'chest', group: 'coat', zone: 'chest', label: 'Chest', hintIn: '40', hintCm: '102' },
  { key: 'shoulder', group: 'coat', zone: 'shoulder', label: 'Shoulder', hintIn: '18.5', hintCm: '47' },
  { key: 'waist', group: 'coat', zone: 'coat waist', label: 'Waist', hintIn: '35', hintCm: '89' },
  { key: 'hip', group: 'coat', zone: 'coat hip', label: 'Hip', hintIn: '40', hintCm: '102' },
  { key: 'sleeveLength', group: 'coat', zone: 'sleeve length', label: 'Sleeve Length', hintIn: '25.5', hintCm: '65' },
] as const

export const TROUSER_MEASUREMENT_FIELDS: readonly MeasurementFieldDef[] = [
  { key: 'trouserWaist', group: 'trousers', zone: 'trouser waist', label: 'Waist', hintIn: '34', hintCm: '86' },
  { key: 'trouserHip', group: 'trousers', zone: 'trouser hip', label: 'Hip', hintIn: '40', hintCm: '102' },
  { key: 'trouserOutseam', group: 'trousers', zone: 'trouser length', label: 'Length', hintIn: '41.5', hintCm: '105' },
  { key: 'trouserInseam', group: 'trousers', zone: 'inseam', label: 'Inseam', hintIn: '31', hintCm: '79' },
  { key: 'trouserBottomRound', group: 'trousers', zone: 'bottom round', label: 'Bottom Round', hintIn: '15.5', hintCm: '39' },
] as const

export interface FilledSuitMeasurements {
  unit: ChartUnit
  jacketLength: string
  chest: string
  shoulder: string
  waist: string
  hip: string
  sleeveLength: string
  trouserWaist: string
  trouserHip: string
  trouserOutseam: string
  trouserInseam: string
  trouserBottomRound: string
  note: string
}

export const EMPTY_FILLED_MEASUREMENTS: FilledSuitMeasurements = {
  unit: 'in',
  jacketLength: '',
  chest: '',
  shoulder: '',
  waist: '',
  hip: '',
  sleeveLength: '',
  trouserWaist: '',
  trouserHip: '',
  trouserOutseam: '',
  trouserInseam: '',
  trouserBottomRound: '',
  note: '',
}

export function formatMeasurementSummary(
  m: FilledSuitMeasurements,
  isTrouserOnly: boolean,
  isShirt = false
): { sizeLabel: string; customNote: string } {
  const coatPairs: string[] = []
  if (!isTrouserOnly) {
    for (const f of COAT_MEASUREMENT_FIELDS) {
      const val = m[f.key].trim()
      if (val) {
        const label = isShirt && f.key === 'jacketLength' ? 'Shirt Length' : f.label
        coatPairs.push(`${label} ${val}${m.unit}`)
      }
    }
  }

  const trouserPairs: string[] = []
  if (!isShirt) {
    for (const f of TROUSER_MEASUREMENT_FIELDS) {
      const val = m[f.key].trim()
      if (val) trouserPairs.push(`${f.label} ${val}${m.unit}`)
    }
  }

  const sections: string[] = []
  if (coatPairs.length > 0) sections.push(`${isShirt ? 'Shirt' : 'Coat'}: ${coatPairs.join(', ')}`)
  if (trouserPairs.length > 0) sections.push(`Trousers: ${trouserPairs.join(', ')}`)
  if (m.note.trim()) sections.push(`Note: ${m.note.trim()}`)

  if (sections.length === 0) {
    return { sizeLabel: 'Made to Measure', customNote: '' }
  }

  return {
    sizeLabel: 'Custom Measurements',
    customNote: sections.join(' · ').slice(0, 400),
  }
}

interface SuitSizeChartProps {
  availableSizes?: string[]
  category?: string
  measurements: FilledSuitMeasurements
  onChangeMeasurements: (next: FilledSuitMeasurements) => void
}

export function SuitSizeChart({
  availableSizes = [],
  category,
  measurements,
  onChangeMeasurements,
}: SuitSizeChartProps) {
  const unit = measurements.unit
  const isShirt = category === 'Shirts'

  const isTrouserOnly = (() => {
    const nums = availableSizes.map((s) => Number(s)).filter((n) => !Number.isNaN(n))
    return nums.length > 0 && Math.max(...nums) <= 38 && availableSizes.includes('32')
  })()

  const hasFilledValues =
    COAT_MEASUREMENT_FIELDS.some((f) => Boolean(measurements[f.key].trim())) ||
    TROUSER_MEASUREMENT_FIELDS.some((f) => Boolean(measurements[f.key].trim())) ||
    Boolean(measurements.note.trim())

  function handleUnitSwitch(nextUnit: ChartUnit) {
    onChangeMeasurements({ ...measurements, unit: nextUnit })
  }

  function handleResetMeasurements() {
    onChangeMeasurements({ ...EMPTY_FILLED_MEASUREMENTS, unit })
  }

  return (
    <div className="space-y-4">
      {/* Header row with unit toggle */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Ruler className="h-3.5 w-3.5 text-[#a57c45]" strokeWidth={1.6} />
          <span className="text-[10px] font-medium uppercase tracking-[0.24em] text-[#3d2419]">
            Tailored Measurements
          </span>
        </div>

        <div className="flex items-center gap-3">
          {hasFilledValues && (
            <button
              type="button"
              onClick={handleResetMeasurements}
              className="inline-flex items-center gap-1 text-[10px] uppercase tracking-[0.16em] text-[#6d5447] hover:text-[#3d2419]"
            >
              <RotateCcw className="h-2.5 w-2.5" strokeWidth={1.6} />
              Clear
            </button>
          )}
          <div className="inline-flex border border-[#3d2419]/25 bg-[#fdfbf8] p-0.5">
            {(['in', 'cm'] as const).map((u) => (
              <button
                key={u}
                type="button"
                onClick={() => handleUnitSwitch(u)}
                className={`px-2 py-0.5 text-[9px] font-medium uppercase tracking-[0.18em] transition-colors ${
                  unit === u
                    ? 'bg-[#3d2419] text-[#faf7f2]'
                    : 'text-[#6d5447] hover:text-[#3d2419]'
                }`}
              >
                {u}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Measurements Card */}
      <div className="space-y-5 border border-[#dfd1c2] bg-[#f7f2eb] p-3.5 sm:p-4">
        {!isTrouserOnly && (
          <div>
            <p className="mb-2.5 border-b border-[#dfd1c2] pb-1.5 text-[10px] font-medium uppercase tracking-[0.22em] text-[#3d2419]">
              {isShirt ? 'Shirt' : 'Coat'} ({unit.toUpperCase()})
            </p>
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
              {COAT_MEASUREMENT_FIELDS.map((field) => {
                const fieldLabel =
                  isShirt && field.key === 'jacketLength' ? 'Shirt Length' : field.label
                return (
                  <label key={field.key} className="block">
                    <span className="text-[9px] uppercase tracking-[0.14em] text-[#6d5447] sm:tracking-[0.16em]">
                      {fieldLabel} ({unit})
                    </span>
                    <input
                      type="text"
                      inputMode="decimal"
                      value={measurements[field.key]}
                      onChange={(e) =>
                        onChangeMeasurements({
                          ...measurements,
                          unit,
                          [field.key]: e.target.value,
                        })
                      }
                      placeholder={unit === 'in' ? field.hintIn : field.hintCm}
                      className="mt-1 w-full border border-[#dfd1c2] bg-white px-2.5 py-2 text-base text-[#3d2419] placeholder:text-[#a89b92] focus:border-[#3d2419] focus:outline-none sm:py-1.5 sm:text-xs"
                    />
                  </label>
                )
              })}
            </div>
          </div>
        )}

        {!isShirt && (
          <div>
            <p className="mb-2.5 border-b border-[#dfd1c2] pb-1.5 text-[10px] font-medium uppercase tracking-[0.22em] text-[#3d2419]">
              Trousers ({unit.toUpperCase()})
            </p>
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
              {TROUSER_MEASUREMENT_FIELDS.map((field) => (
                <label key={field.key} className="block">
                  <span className="text-[9px] uppercase tracking-[0.14em] text-[#6d5447] sm:tracking-[0.16em]">
                    {field.label} ({unit})
                  </span>
                  <input
                    type="text"
                    inputMode="decimal"
                    value={measurements[field.key]}
                    onChange={(e) =>
                      onChangeMeasurements({
                        ...measurements,
                        unit,
                        [field.key]: e.target.value,
                      })
                    }
                    placeholder={unit === 'in' ? field.hintIn : field.hintCm}
                    className="mt-1 w-full border border-[#dfd1c2] bg-white px-2.5 py-2 text-base text-[#3d2419] placeholder:text-[#a89b92] focus:border-[#3d2419] focus:outline-none sm:py-1.5 sm:text-xs"
                  />
                </label>
              ))}
            </div>
          </div>
        )}

        <label className="block border-t border-[#dfd1c2] pt-3">
          <span className="text-[9px] uppercase tracking-[0.18em] text-[#6d5447]">
            Custom Fit / Tailoring Note (Optional)
          </span>
          <input
            type="text"
            maxLength={120}
            value={measurements.note}
            onChange={(e) =>
              onChangeMeasurements({ ...measurements, unit, note: e.target.value })
            }
            placeholder="e.g. ease at waist, preferred hem break"
            className="mt-1 w-full border border-[#dfd1c2] bg-white px-2.5 py-1.5 text-xs text-[#3d2419] placeholder:text-[#a89b92] focus:border-[#3d2419] focus:outline-none"
          />
        </label>
      </div>
    </div>
  )
}
