'use client'

export interface JacketIconProps {
  breasted?: 'single' | 'double'
  buttons?: 1 | 2 | 3 | 4 | 6
  lapel?: 'notch' | 'peak' | 'shawl'
  waistcoat?: boolean
  pocket?: 'flap' | 'jetted' | 'patch' | 'ticket'
  vent?: 'double' | 'single' | 'none'
  lining?: 'default' | 'striped' | 'contrast' | 'quilted'
  variant?: 'jacket' | 'shirt'
  className?: string
}

const SVG_BASE = {
  viewBox: '0 0 80 110',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.25,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
}

const SVG_WIDE = {
  viewBox: '0 0 120 110',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.25,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
}

function StrokeButton({ cx, cy }: { cx: number; cy: number }) {
  return (
    <g>
      <circle cx={cx} cy={cy} r={2} />
      <circle cx={cx} cy={cy} r={0.35} />
    </g>
  )
}

/**
 * Unified 80x110 (rendered 64x88) fine-line bespoke tailoring icon system.
 * Single consistent jacket silhouette; only the selected parameter changes.
 */
export function JacketIcon({
  breasted = 'single',
  buttons = 2,
  lapel = 'notch',
  waistcoat = false,
  pocket = 'flap',
  vent,
  lining,
  variant = 'jacket',
  className = 'h-[88px] w-[64px]',
}: JacketIconProps) {
  // Custom Dress Shirt variant (same 80x110 silhouette scale, no fill)
  if (variant === 'shirt') {
    return (
      <svg {...SVG_BASE} className={className} aria-hidden="true">
        <g transform="translate(0, 7)">
          {/* Collar & yoke */}
          <path d="M31 14 Q40 17 49 14" />
          <path d="M31 14 L16 20 L10 66 L19 68 L22 37" />
          <path d="M49 14 L64 20 L70 66 L61 68 L58 37" />
          {/* Shirt torso & rounded shirt tail hem */}
          <path d="M22 37 V77 Q22 83 40 83 Q58 83 58 77 V37" />
          {/* Spread collar points & center placket */}
          <path d="M31 14 L34 25 L40 28 L46 25 L49 14" />
          <path d="M38.5 28 V82 M41.5 28 V82" />
          {/* Cuffs */}
          <path d="M11 61 L20 62.5 M60 62.5 L69 61" />
          {/* Chest pocket */}
          <path d="M46 37 H55 V46 Q55 48 50.5 48 Q46 48 46 46 Z" />
          {/* Shirt placket buttons */}
          <StrokeButton cx={40} cy={35} />
          <StrokeButton cx={40} cy={46} />
          <StrokeButton cx={40} cy={57} />
          <StrokeButton cx={40} cy={68} />
        </g>
      </svg>
    )
  }

  // Open Jacket Interior view (for Internal Lining options)
  if (lining) {
    return (
      <svg {...SVG_BASE} className={className} aria-hidden="true">
        <g transform="translate(0, 7)">
          {/* Same jacket shoulders & sleeves */}
          <path d="M31 13 Q40 16 49 13" />
          <path d="M31 13 L17 19 L11 66 L20 68 L23 36 L22 82 H34 L34 32 L31 13" />
          <path d="M49 13 L63 19 L69 66 L60 68 L57 36 L58 82 H46 L46 32 L49 13" />
          {/* Back interior neck label frame */}
          <rect x="37" y="18" width="6" height="3" rx="0.6" />
          {/* Right interior lining facing patterns (stroke only, no fill) */}
          <path d="M46 31 H55 V76 H46" />
          {lining === 'striped' && (
            <path d="M47 36 L55 44 M46 44 L55 53 M46 53 L55 62 M46 62 L55 71" />
          )}
          {lining === 'contrast' && (
            <path d="M48 35 V72 M51.5 35 V72" strokeDasharray="2 2.5" />
          )}
          {lining === 'quilted' && (
            <>
              <path d="M47 36 L54 43 M54 36 L47 43 M47 46 L54 53 M54 46 L47 53 M47 56 L54 63 M54 56 L47 63 M47 66 L54 73 M54 66 L47 73" />
            </>
          )}
          {/* Interior welt pocket */}
          <path d="M26 42 H31" />
        </g>
      </svg>
    )
  }

  // Back View Silhouette (for Vents: double / single / none)
  if (vent) {
    return (
      <svg {...SVG_BASE} className={className} aria-hidden="true">
        <g transform="translate(0, 7)">
          {/* Back collar stand & outer contour */}
          <path d="M30 13 Q40 11 50 13" />
          <path d="M30 13 L17 19 L11 66 L20 68 L23 36 L22 82 H58 L57 36 L60 68 L69 66 L63 19 L50 13" />
          {/* Princess side seams & center back seam */}
          <path d="M28 24 Q30 48 27 65" />
          <path d="M52 24 Q50 48 53 65" />
          <path d="M40 13 V65" />
          {vent === 'none' && <path d="M40 65 V82" />}
          {vent === 'single' && (
            <>
              <path d="M40 65 L38 82" />
              <path d="M40 65 L42 82" />
            </>
          )}
          {vent === 'double' && (
            <>
              <path d="M40 65 V82" />
              <path d="M27 65 L26 82 M27 65 L29 82" />
              <path d="M53 65 L51 82 M53 65 L54 82" />
            </>
          )}
          {/* Sleeve back vents */}
          <path d="M13 62 L19 63.5 M61 63.5 L67 62" />
        </g>
      </svg>
    )
  }

  const isDb = breasted === 'double'

  return (
    <svg {...SVG_BASE} className={className} aria-hidden="true">
      <g transform="translate(0, 7)">
        {/* Shared outer silhouette: neck, shoulders, sleeves, cuffs */}
        <path d="M31 13 Q40 16 49 13" />
        <path d="M31 13 L17 19 L11 66 L20 68 L23 36" />
        <path d="M49 13 L63 19 L69 66 L60 68 L57 36" />
        <path d="M12 62 L19 63.5 M61 63.5 L68 62" />

        {/* Lower body & hem */}
        {isDb ? (
          <path d="M23 36 L22 82 H58 L57 36" />
        ) : (
          <path d="M23 36 L22 77 Q22 83 34 83 L40 77 L46 83 Q58 83 58 77 L57 36" />
        )}

        {/* Breast welt pocket */}
        <path d="M45 34 L53 35.5" />

        {/* Lapels & front closure */}
        {isDb ? (
          <>
            {lapel === 'shawl' ? (
              <path d="M31 13 C29 29 34 40 40 48 C46 40 51 29 49 13" />
            ) : (
              <path d="M31 13 L35 27 L27 29 L40 48 L53 29 L45 27 L49 13" />
            )}
            {/* Double-breasted front overlap panel */}
            <path d="M29 43 H51 V82" />
            {/* 4x2 or 6x2 buttons */}
            {buttons >= 6 && (
              <>
                <StrokeButton cx={33.5} cy={47.5} />
                <StrokeButton cx={46.5} cy={47.5} />
              </>
            )}
            <StrokeButton cx={33.5} cy={56.5} />
            <StrokeButton cx={46.5} cy={56.5} />
            <StrokeButton cx={33.5} cy={65.5} />
            <StrokeButton cx={46.5} cy={65.5} />
          </>
        ) : (
          <>
            {lapel === 'shawl' ? (
              <>
                <path d="M31 13 C29 28 34 39 40 49 C46 39 51 28 49 13" />
                <path d="M34 15 C33 27 36 36 40 44 C44 36 47 27 46 15" />
              </>
            ) : lapel === 'peak' ? (
              <path d="M31 13 L34 25 L26 23 L40 49 L54 23 L46 25 L49 13" />
            ) : (
              <path d="M31 13 L34 26 L28 29 L40 49 L52 29 L46 26 L49 13" />
            )}

            {/* Optional Waistcoat inside opening */}
            {waistcoat && (
              <>
                <path d="M34 25 L40 38 L46 25" />
                <path d="M35 37 V68 L40 63 L45 68 V37" />
                <StrokeButton cx={40} cy={41} />
              </>
            )}

            {/* Center front closure line */}
            <path d="M40 49 V77" />

            {/* 1, 2, or 3 single-breasted buttons */}
            {buttons === 1 && <StrokeButton cx={40} cy={53} />}
            {buttons === 2 && (
              <>
                <StrokeButton cx={40} cy={52} />
                <StrokeButton cx={40} cy={62} />
              </>
            )}
            {buttons === 3 && (
              <>
                <StrokeButton cx={40} cy={49} />
                <StrokeButton cx={40} cy={58} />
                <StrokeButton cx={40} cy={67} />
              </>
            )}
          </>
        )}

        {/* Side pockets on body */}
        {pocket === 'patch' ? (
          <>
            <path d="M25 57 H34 V68 Q34 71 29.5 71 Q25 71 25 68 Z" />
            <path d="M46 57 H55 V68 Q55 71 50.5 71 Q46 71 46 68 Z" />
          </>
        ) : pocket === 'jetted' ? (
          <>
            <path d="M25 61 H34.5 M25 63 H34.5" />
            <path d="M45.5 61 H55 M45.5 63 H55" />
          </>
        ) : pocket === 'ticket' ? (
          <>
            <path d="M25 62 H34.5 V66 H25 Z" />
            <path d="M45.5 62 H55 V66 H45.5 Z" />
            <path d="M45.5 55.5 H53 V58.5 H45.5 Z" />
          </>
        ) : (
          <>
            <path d="M25 60 H34.5 V64 H25 Z" />
            <path d="M45.5 60 H55 V64 H45.5 Z" />
          </>
        )}
      </g>
    </svg>
  )
}

/**
 * Wide 120x110 (rendered 96x88) Mix & Match icon matching exact stroke/silhouette family.
 */
export function MixFabricsIcon({
  contrast,
  className = 'h-[88px] w-[96px]',
}: {
  contrast: boolean
  className?: string
}) {
  return (
    <svg {...SVG_WIDE} className={className} aria-hidden="true">
      {/* Matched single-breasted jacket silhouette on left (unscaled, exact 1.25 stroke) */}
      <path d="M28.5 21 Q36 24 43.5 21" />
      <path d="M28.5 21 L16.5 26.5 L11 67.5 L19 69.5 L21.5 41.5" />
      <path d="M43.5 21 L55.5 26.5 L61 67.5 L53 69.5 L50.5 41.5" />
      <path d="M12 63.5 L18.5 65 M53.5 65 L60 63.5" />
      <path d="M21.5 41.5 L20.5 79 Q20.5 85 31 85 L36 79 L41 85 Q51.5 85 51.5 79 L50.5 41.5" />
      <path d="M28.5 21 L31 32 L25.5 34.5 L36 53 L46.5 34.5 L41 32 L43.5 21" />
      <path d="M40 39.5 L47 41" />
      <path d="M36 53 V79" />
      <StrokeButton cx={36} cy={56} />
      <StrokeButton cx={36} cy={65.5} />
      <path d="M23.5 63.5 H31.5 V67 H23.5 Z" />
      <path d="M40.5 63.5 H48.5 V67 H40.5 Z" />

      {/* Matched tailored trousers on right */}
      <path d="M73 23 H103 L106 88 H94.5 L88 50 L81.5 88 H70 Z" />
      <path d="M73 29 H103" />
      <path d="M88 29 V45" />
      <path d="M78.5 32 L75.5 85" />
      <path d="M97.5 32 L100.5 85" />
      {contrast && (
        <>
          <path d="M73 41 L85 53 M72 51 L83 62 M71 61 L82 72 M71 71 L80 80 M91 41 L104 54 M92 51 L104 63 M93 61 L105 73 M94 71 L104 81" />
        </>
      )}
    </svg>
  )
}

export function PleatIcon({
  pleat,
  className = 'h-[88px] w-[64px]',
}: {
  pleat: string
  className?: string
}) {
  return (
    <svg {...SVG_BASE} className={className} aria-hidden="true">
      <g transform="translate(0, 7)">
        <path d="M23 16 H57 L60 80 H45 L40 44 L35 80 H20 Z" />
        <path d="M23 23 H57" />
        <path d="M40 23 V37" />
        {pleat === 'single-pleat' && (
          <>
            <path d="M32 23 L30.5 41" />
            <path d="M48 23 L49.5 41" />
          </>
        )}
        {pleat === 'double-pleat' && (
          <>
            <path d="M29.5 23 L28 41 M34 23 L33 38" />
            <path d="M50.5 23 L52 41 M46 23 L47 38" />
          </>
        )}
      </g>
    </svg>
  )
}

export function ShirtToneIcon({
  swatchHex,
  className = 'h-[88px] w-[64px]',
}: {
  swatchHex?: string
  className?: string
}) {
  return (
    <svg {...SVG_BASE} className={className} aria-hidden="true">
      <g transform="translate(0, 7)">
        <path d="M31 14 Q40 17 49 14" />
        <path d="M31 14 L16 20 L10 66 L19 68 L22 37 V78 Q22 83 40 83 Q58 83 58 78 V37 L61 68 L70 66 L64 20 L49 14" />
        <path d="M31 14 L40 27 L49 14 M40 27 V82" />
        <path d="M11 61 L20 62.5 M60 62.5 L69 61" />
        <StrokeButton cx={40} cy={35} />
        <StrokeButton cx={40} cy={47} />
        <StrokeButton cx={40} cy={59} />
        {swatchHex && (
          <circle cx={52} cy={41} r={4.5} stroke="currentColor" strokeDasharray="1.5 1.5" />
        )}
      </g>
    </svg>
  )
}

export function CufflinkIcon({
  id,
  className = 'h-[88px] w-[64px]',
}: {
  id: string
  className?: string
}) {
  return (
    <svg {...SVG_BASE} className={className} aria-hidden="true">
      <g transform="translate(0, 7)">
        {/* Sleeve & French cuff line */}
        <path d="M22 20 L20 56 H60 L58 20" />
        <path d="M20 44 H60" />
        {id === 'gold-bars' ? (
          <rect x="33" y="48" width="14" height="7" rx="1.5" />
        ) : id === 'onyx-oval' ? (
          <ellipse cx="40" cy="51.5" rx="7" ry="4.5" />
        ) : id === 'pearl-cushion' ? (
          <rect x="34" y="47" width="12" height="9" rx="3.5" />
        ) : (
          <StrokeButton cx={40} cy={51.5} />
        )}
      </g>
    </svg>
  )
}

export function ButtonMaterialIcon({
  variant,
  className = 'h-[88px] w-[64px]',
}: {
  variant: string
  className?: string
}) {
  return (
    <svg {...SVG_BASE} className={className} aria-hidden="true">
      <g transform="translate(0, 7)">
        <circle cx="40" cy="48" r="19" />
        <circle cx="40" cy="48" r="14" />
        <circle cx="36" cy="44" r="1.5" />
        <circle cx="44" cy="44" r="1.5" />
        <circle cx="36" cy="52" r="1.5" />
        <circle cx="44" cy="52" r="1.5" />
        {variant === 'brass-antique' && <circle cx="40" cy="48" r="16.5" strokeDasharray="2 2" />}
        {variant === 'mother-of-pearl' && <path d="M29 38 L34 43 M46 53 L51 58" />}
        {variant === 'corozo-brown' && <path d="M28 52 Q40 46 52 52" strokeDasharray="1.5 2" />}
      </g>
    </svg>
  )
}

export function FitMethodIcon({
  mode,
  className = 'h-[88px] w-[64px]',
}: {
  mode: 'book-fitting' | 'enter-measurements' | 'share-photo'
  className?: string
}) {
  return (
    <svg {...SVG_BASE} className={className} aria-hidden="true">
      <g transform="translate(0, 7)">
        {mode === 'book-fitting' ? (
          <>
            <circle cx="40" cy="30" r="8" />
            <path d="M22 72 V50 C22 41 58 41 58 50 V72" />
            <path d="M28 55 H52" strokeDasharray="2.5 2.5" />
          </>
        ) : mode === 'enter-measurements' ? (
          <>
            <rect x="12" y="38" width="56" height="19" rx="2.5" />
            <path d="M21 38 V46 M29 38 V43 M37 38 V47 M45 38 V43 M53 38 V46 M61 38 V43" />
          </>
        ) : (
          <>
            <path d="M31 18 L18 24 L13 62 L21 64 L24 41 V76 H56 V41 L59 64 L67 62 L62 24 L49 18" />
            <path d="M31 18 L40 36 L49 18 M40 36 V76" />
          </>
        )}
      </g>
    </svg>
  )
}
