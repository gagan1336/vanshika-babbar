import type { AtelierFabric, SuitDesignState } from './atelier-types'

/**
 * Generates a self-contained SVG preview of the configured suit
 * for saved designs, cart thumbnails, admin previews, and spec sheets.
 */
export function generateSuitSnapshotSvg(
  design: SuitDesignState,
  fabric?: AtelierFabric
): string {
  const main = fabric?.swatchHex || '#2E1E17'
  const sec = fabric?.secondaryHex || '#432D23'
  const liningMap: Record<string, string> = {
    full: '#332018',
    half: '#432D23',
    'no-lining': 'transparent',
    'silk-espresso': '#332018',
    'paisley-gold': '#A78753',
    'plain-ivory': '#E9E1D3',
    'bold-burgundy': '#5E2028',
  }
  const lining = liningMap[design.lining.style] || '#332018'
  const btnColor =
    design.buttons.material === 'mother-of-pearl'
      ? '#DDD6CC'
      : design.buttons.material === 'brushed-brass'
      ? '#B59663'
      : design.buttons.material === 'corozo-brown'
      ? '#6B4A35'
      : '#1A1310'

  const shirtHexMap: Record<string, string> = {
    none: '#FAF7F2',
    'white-poplin': '#FAF8F5',
    'ivory-poplin': '#F2E9D8',
    'sky-twill': '#CBDDF0',
    'ice-herringbone': '#DCE6EE',
    'cream-silk': '#EFE4CE',
    'sand-oxford': '#E3D4BC',
    'charcoal-poplin': '#33363C',
    'midnight-navy': '#1F2A3E',
  }
  const shirtColor = shirtHexMap[design.completeTheLook.shirt] || '#FAF8F5'
  const tieColor = 'none'

  const isDB = design.style.breasted === 'double'
  const isTrousersOnly = design.garment === 'trousers'
  const isShirtOnly = design.garment === 'shirt'
  const hasTrousers =
    design.garment !== 'blazer' && design.garment !== 'waistcoat'
  const hasWaistcoat =
    design.garment === '3-piece' || design.garment === 'waistcoat'

  const patternId = `pat-${(fabric?.pattern || 'Solid').replace(/\s+/g, '-').toLowerCase()}`
  let patternDef = `<pattern id="${patternId}" width="12" height="12" patternUnits="userSpaceOnUse"><rect width="12" height="12" fill="${main}"/></pattern>`
  if (fabric?.pattern === 'Pinstripe' || fabric?.pattern === 'Chalk Stripe') {
    const sw = fabric.pattern === 'Chalk Stripe' ? 1.3 : 0.7
    patternDef = `<pattern id="${patternId}" width="14" height="14" patternUnits="userSpaceOnUse"><rect width="14" height="14" fill="${main}"/><line x1="7" y1="0" x2="7" y2="14" stroke="${sec}" stroke-width="${sw}" stroke-opacity="0.55"/></pattern>`
  } else if (fabric?.pattern === 'Windowpane') {
    patternDef = `<pattern id="${patternId}" width="24" height="24" patternUnits="userSpaceOnUse"><rect width="24" height="24" fill="${main}"/><path d="M24 0 L0 0 0 24" fill="none" stroke="${sec}" stroke-width="0.9" stroke-opacity="0.5"/></pattern>`
  } else if (fabric?.pattern === 'Prince of Wales Check') {
    patternDef = `<pattern id="${patternId}" width="22" height="22" patternUnits="userSpaceOnUse"><rect width="22" height="22" fill="${main}"/><path d="M0 11 H22 M11 0 V22" stroke="${sec}" stroke-width="0.7" stroke-opacity="0.45"/><path d="M0 4 H22 M4 0 V22" stroke="#FAF7F2" stroke-width="0.3" stroke-opacity="0.18"/></pattern>`
  } else if (fabric?.pattern === 'Herringbone' || fabric?.pattern === 'Houndstooth') {
    patternDef = `<pattern id="${patternId}" width="10" height="10" patternUnits="userSpaceOnUse"><rect width="10" height="10" fill="${main}"/><path d="M0 5 L5 0 L10 5" fill="none" stroke="${sec}" stroke-width="1" stroke-opacity="0.45"/></pattern>`
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 280 380" width="280" height="380">
  <defs>${patternDef}</defs>
  <rect width="280" height="380" fill="#19100C"/>
  <ellipse cx="140" cy="355" rx="68" ry="10" fill="#0D0806" opacity="0.7"/>
  <!-- Dress form neck stand -->
  <rect x="131" y="28" width="18" height="24" rx="2" fill="#3B2B23" stroke="#B59663" stroke-opacity="0.45"/>
  <ellipse cx="140" cy="28" rx="12" ry="4" fill="#B59663" opacity="0.7"/>
  ${
    hasTrousers
      ? `<g>
        <path d="M98 205 L182 205 L176 346 L146 346 L140 245 L134 346 L104 346 Z" fill="url(#${patternId})" stroke="#0E0907" stroke-opacity="0.35"/>
      </g>`
      : ''
  }
  ${
    !isTrousersOnly
      ? `<g>
        <!-- Shirt & Tie -->
        ${
          shirtColor !== 'none'
            ? `<polygon points="118,52 162,52 140,148" fill="${shirtColor}"/>`
            : `<polygon points="118,52 162,52 140,148" fill="#2A1D17"/>`
        }
        ${
          tieColor !== 'none'
            ? `<polygon points="136,56 144,56 146,130 140,142 134,130" fill="${tieColor}"/>`
            : ''
        }
        ${
          hasWaistcoat
            ? `<polygon points="116,74 140,126 164,74 162,195 118,195" fill="url(#${patternId})" stroke="#B59663" stroke-opacity="0.35"/>`
            : ''
        }
        <!-- Jacket / Standalone Shirt Body -->
        ${
          isShirtOnly
            ? `<path d="M84 62 Q112 48 124 54 L140 82 L156 54 Q168 48 196 62 L212 184 L190 192 L180 112 L182 206 H98 L100 112 L90 192 L68 184 Z" fill="${shirtColor}" stroke="#0D0806" stroke-opacity="0.35"/>`
            : `<path d="M84 62 Q112 48 124 54 L140 135 L156 54 Q168 48 196 62 L212 184 L190 192 L180 112 L182 238 Q140 244 98 238 L100 112 L90 192 L68 184 Z" fill="url(#${patternId})" stroke="#0D0806" stroke-opacity="0.45"/>
        <!-- Lining peek -->
        <path d="M126 142 L140 135 L140 228 L131 228 Z" fill="${lining}" opacity="0.75"/>
        <!-- Lapels -->
        <polygon points="122,55 104,96 140,142 132,96" fill="url(#${patternId})" stroke="#B59663" stroke-opacity="0.35"/>
        <polygon points="158,55 176,96 140,142 148,96" fill="url(#${patternId})" stroke="#B59663" stroke-opacity="0.35"/>
        <!-- Buttons -->
        ${
          isDB
            ? `<circle cx="127" cy="158" r="3.5" fill="${btnColor}"/><circle cx="153" cy="158" r="3.5" fill="${btnColor}"/><circle cx="127" cy="182" r="3.5" fill="${btnColor}"/><circle cx="153" cy="182" r="3.5" fill="${btnColor}"/>`
            : `<circle cx="140" cy="152" r="3.5" fill="${btnColor}"/><circle cx="140" cy="176" r="3.5" fill="${btnColor}"/>`
        }
        ${
          design.completeTheLook.pocketSquare !== 'none'
            ? `<polygon points="160,104 174,104 170,96 162,99" fill="#FAF7F2" opacity="0.9"/>`
            : ''
        }`
        }
      </g>`
      : ''
  }
  ${
    design.personalisation.monogramText
      ? `<text x="140" y="368" text-anchor="middle" fill="#B59663" font-family="Georgia, serif" font-size="10" letter-spacing="3">${design.personalisation.monogramText
          .replace(/[<>&"]/g, '')
          .slice(0, 8)
          .toUpperCase()}</text>`
      : ''
  }
</svg>`
}
