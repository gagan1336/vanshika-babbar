/**
 * Crisp editorial flat-lay garment thumbnails on warm #ece6da stone ground,
 * matching the colorways and silhouettes of the six Runway looks.
 */

export type GarmentThumbKind =
  | 'jacket'
  | 'db-jacket'
  | 'trouser'
  | 'shirt'
  | 'waistcoat'
  | 'shoe'
  | 'accessory';

export interface GarmentPalette {
  kind: GarmentThumbKind;
  fill: string;
  shade: string;
  stripe?: string;
}

const LOOK_SKU_PALETTES: Record<string, GarmentPalette> = {
  // Look 1: Warm Taupe Patch-Pocket Suit + Striped Shirt
  'VB-01-J': { kind: 'jacket', fill: '#948374', shade: '#746557' },
  'VB-01-S': { kind: 'shirt', fill: '#f3ede3', shade: '#dcd3c5', stripe: 'rgba(92,70,54,0.18)' },
  'VB-01-T': { kind: 'trouser', fill: '#948374', shade: '#736456' },
  // Look 2: Espresso Suede Safari Jacket + Ivory Shirt + Striped Tie + Stone Trousers
  'VB-02-J': { kind: 'jacket', fill: '#573623', shade: '#3c2315' },
  'VB-02-S': { kind: 'shirt', fill: '#f6f4ef', shade: '#dfd9ce' },
  'VB-02-T': { kind: 'trouser', fill: '#9d9180', shade: '#7d7263' },
  // Look 3: Sandstone Classic Suit + Crisp White Poplin Shirt
  'VB-03-J': { kind: 'jacket', fill: '#a49582', shade: '#857766' },
  'VB-03-S': { kind: 'shirt', fill: '#f7f5f0', shade: '#e0dcd3' },
  'VB-03-T': { kind: 'trouser', fill: '#a49582', shade: '#827462' },
  // Look 4: Chocolate Linen Four-Pocket Safari Suit + Striped Shirt
  'VB-04-J': { kind: 'jacket', fill: '#5b3e30', shade: '#3e271d' },
  'VB-04-S': { kind: 'shirt', fill: '#efe9de', shade: '#cfc5b7', stripe: 'rgba(75,53,42,0.18)' },
  'VB-04-T': { kind: 'trouser', fill: '#5b3e30', shade: '#3d261c' },
  // Look 5: Tobacco Brushed Cotton Suit + White Shirt
  'VB-05-J': { kind: 'jacket', fill: '#835129', shade: '#5e3819' },
  'VB-05-S': { kind: 'shirt', fill: '#f6f4ef', shade: '#dcd7cd' },
  'VB-05-T': { kind: 'trouser', fill: '#835129', shade: '#5d3719' },
  // Look 6: Charcoal 6x2 DB Executive Suit + Slate Silk Tie
  'VB-06-J': { kind: 'db-jacket', fill: '#3c3e42', shade: '#252629' },
  'VB-06-A': { kind: 'accessory', fill: '#2e3034', shade: '#181a1d' },
  'VB-06-T': { kind: 'trouser', fill: '#3c3e42', shade: '#232428' },
  // Look 7: Forest Emerald DB Blazer + Regimental Striped Silk Tie + Espresso Trousers
  'VB-07-J': { kind: 'db-jacket', fill: '#1f3a2b', shade: '#13251b' },
  'VB-07-A': { kind: 'accessory', fill: '#254239', shade: '#152822', stripe: 'rgba(168,138,78,0.45)' },
  'VB-07-T': { kind: 'trouser', fill: '#38261e', shade: '#241712' },
};

function inferKindAndFill(roleOrName: string): GarmentPalette {
  const s = roleOrName.toLowerCase();
  if (s.includes('double-breasted') || s.includes('db ') || s.includes('6x2')) {
    if (s.includes('green') || s.includes('emerald') || s.includes('forest')) {
      return { kind: 'db-jacket', fill: '#1f3a2b', shade: '#13251b' };
    }
    return { kind: 'db-jacket', fill: '#3c3e42', shade: '#252629' };
  }
  if (s.includes('trouser') || s.includes('pant')) {
    if (s.includes('ivory')) return { kind: 'trouser', fill: '#eae3d3', shade: '#cec4b1' };
    if (s.includes('cream')) return { kind: 'trouser', fill: '#e5d9c3', shade: '#c5b69c' };
    if (s.includes('taupe')) return { kind: 'trouser', fill: '#9c8d7a', shade: '#7a6c5b' };
    if (s.includes('espresso') || s.includes('chocolate')) return { kind: 'trouser', fill: '#38261e', shade: '#241712' };
    return { kind: 'trouser', fill: '#3c3e42', shade: '#232428' };
  }
  if (s.includes('waistcoat') || s.includes('vest')) {
    return { kind: 'waistcoat', fill: '#e6dcc8', shade: '#c7bba3' };
  }
  if (s.includes('shirt') || s.includes('polo') || s.includes('knit')) {
    if (s.includes('sepia') || s.includes('stripe')) {
      return { kind: 'shirt', fill: '#efe9de', shade: '#cfc5b7' };
    }
    if (s.includes('ivory')) return { kind: 'shirt', fill: '#efe9dd', shade: '#d4ccb9' };
    return { kind: 'shirt', fill: '#f6f4ef', shade: '#dcd7cd' };
  }
  if (s.includes('shoe') || s.includes('oxford') || s.includes('loafer')) {
    return { kind: 'shoe', fill: '#3d251a', shade: '#24150e' };
  }
  if (s.includes('tie') || s.includes('square') || s.includes('accessory')) {
    if (s.includes('emerald') || s.includes('regimental')) {
      return { kind: 'accessory', fill: '#254239', shade: '#152822' };
    }
    return { kind: 'accessory', fill: '#2e3034', shade: '#181a1d' };
  }
  if (s.includes('taupe')) return { kind: 'jacket', fill: '#9c8d7a', shade: '#7d6e5c' };
  if (s.includes('oat')) return { kind: 'jacket', fill: '#9e8c7a', shade: '#7e6d5d' };
  if (s.includes('safari') || s.includes('espresso')) return { kind: 'jacket', fill: '#4b352a', shade: '#332219' };
  if (s.includes('tobacco') || s.includes('camel') || s.includes('suede')) return { kind: 'jacket', fill: '#8e5b32', shade: '#69401e' };
  if (s.includes('emerald') || s.includes('forest')) return { kind: 'db-jacket', fill: '#1f3a2b', shade: '#13251b' };
  return { kind: 'jacket', fill: '#3c3e42', shade: '#252629' };
}

export function garmentThumbSvg(palette: GarmentPalette): string {
  const { kind, fill, shade, stripe } = palette;
  const stroke = '#14110f';
  const stripeDefs = stripe
    ? `<defs><pattern id="ps" width="12" height="12" patternUnits="userSpaceOnUse"><line x1="6" y1="0" x2="6" y2="12" stroke="${stripe}" stroke-width="1"/></pattern></defs>`
    : '';
  const stripeOverlay = (d: string) => (stripe ? `<path d="${d}" fill="url(#ps)"/>` : '');

  let body = '';
  if (kind === 'jacket' || kind === 'db-jacket') {
    const d =
      'M58,28 L86,20 L100,32 L114,20 L142,28 L168,48 L156,158 L138,158 L138,76 L132,178 L68,178 L62,76 L62,158 L44,158 L32,48 Z';
    const buttons =
      kind === 'db-jacket'
        ? '<circle cx="88" cy="108" r="2.8" fill="#a88a4e"/><circle cx="112" cy="108" r="2.8" fill="#a88a4e"/><circle cx="88" cy="128" r="2.8" fill="#a88a4e"/><circle cx="112" cy="128" r="2.8" fill="#a88a4e"/>'
        : '<circle cx="100" cy="110" r="2.8" fill="#a88a4e"/><circle cx="100" cy="130" r="2.8" fill="#a88a4e"/>';
    body = `
      ${stripeDefs}
      <path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="1.2" stroke-linejoin="round"/>
      ${stripeOverlay(d)}
      <path d="M86,20 L100,92 L114,20" fill="${shade}" stroke="${stroke}" stroke-width="1.1"/>
      <path d="M77,26 L94,88 L85,48 Z" fill="${shade}" stroke="${stroke}" stroke-width="1"/>
      <path d="M123,26 L106,88 L115,48 Z" fill="${shade}" stroke="${stroke}" stroke-width="1"/>
      <line x1="100" y1="92" x2="100" y2="178" stroke="${stroke}" stroke-width="1" opacity="0.65"/>
      <path d="M110,56 L126,56" stroke="#a88a4e" stroke-width="1.4"/>
      <rect x="70" y="128" width="18" height="16" rx="2" fill="none" stroke="${stroke}" stroke-width="1" opacity="0.55"/>
      <rect x="112" y="128" width="18" height="16" rx="2" fill="none" stroke="${stroke}" stroke-width="1" opacity="0.55"/>
      ${buttons}
    `;
  } else if (kind === 'trouser') {
    const d = 'M68,26 L132,26 L142,178 L112,178 L100,84 L88,178 L58,178 Z';
    body = `
      ${stripeDefs}
      <path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="1.2" stroke-linejoin="round"/>
      ${stripeOverlay(d)}
      <rect x="68" y="26" width="64" height="11" fill="${shade}" stroke="${stroke}" stroke-width="1"/>
      <line x1="100" y1="37" x2="100" y2="82" stroke="${stroke}" stroke-width="1" opacity="0.6"/>
      <line x1="78" y1="42" x2="73" y2="175" stroke="${stroke}" stroke-width="0.9" opacity="0.35"/>
      <line x1="122" y1="42" x2="127" y2="175" stroke="${stroke}" stroke-width="0.9" opacity="0.35"/>
      <rect x="58" y="170" width="30" height="8" fill="${shade}" opacity="0.45"/>
      <rect x="112" y="170" width="30" height="8" fill="${shade}" opacity="0.45"/>
    `;
  } else if (kind === 'shirt') {
    const d =
      'M62,32 L85,22 L100,32 L115,22 L138,32 L168,54 L154,154 L138,154 L138,76 L132,174 L68,174 L62,76 L62,154 L46,154 L32,54 Z';
    body = `
      ${stripeDefs}
      <path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="1.2" stroke-linejoin="round"/>
      ${stripeOverlay(d)}
      <path d="M84,22 L100,44 L74,40 Z" fill="${shade}" stroke="${stroke}" stroke-width="1"/>
      <path d="M116,22 L100,44 L126,40 Z" fill="${shade}" stroke="${stroke}" stroke-width="1"/>
      <line x1="100" y1="44" x2="100" y2="174" stroke="${stroke}" stroke-width="1" opacity="0.5"/>
      <circle cx="100" cy="64" r="2" fill="#fbf9f5" stroke="${stroke}" stroke-width="0.7"/>
      <circle cx="100" cy="88" r="2" fill="#fbf9f5" stroke="${stroke}" stroke-width="0.7"/>
      <circle cx="100" cy="112" r="2" fill="#fbf9f5" stroke="${stroke}" stroke-width="0.7"/>
    `;
  } else if (kind === 'waistcoat') {
    body = `
      <path d="M72,26 L88,26 L100,72 L112,26 L128,26 L136,154 L112,164 L100,152 L88,164 L64,154 Z"
        fill="${fill}" stroke="${stroke}" stroke-width="1.2" stroke-linejoin="round"/>
      <line x1="100" y1="72" x2="100" y2="152" stroke="${stroke}" stroke-width="1" opacity="0.65"/>
      <circle cx="100" cy="88" r="2.5" fill="#a88a4e"/>
      <circle cx="100" cy="108" r="2.5" fill="#a88a4e"/>
      <circle cx="100" cy="128" r="2.5" fill="#a88a4e"/>
    `;
  } else if (kind === 'shoe') {
    body = `
      <path d="M36,128 Q36,102 68,100 L96,74 Q112,72 122,94 Q158,96 168,120 L168,136 L36,136 Z"
        fill="${fill}" stroke="${stroke}" stroke-width="1.3"/>
      <path d="M36,136 L168,136 L166,144 L96,144 L96,138 L72,138 L72,144 L38,144 Z" fill="${shade}"/>
    `;
  } else {
    const d = 'M90,26 L110,26 L106,46 L116,154 L100,174 L84,154 L94,46 Z';
    body = `
      ${stripeDefs}
      <path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="1.2" stroke-linejoin="round"/>
      ${stripeOverlay(d)}
      <path d="M88,26 L112,26 L106,46 L94,46 Z" fill="${shade}" stroke="${stroke}" stroke-width="1"/>
    `;
  }

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><rect width="200" height="200" fill="#ece6da"/>${body}</svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export function getComponentThumb(
  sku: string | undefined,
  roleOrName: string,
  imageUrl?: string,
  lookSlug?: string
): string {
  void lookSlug;
  if (
    imageUrl &&
    !imageUrl.startsWith('/images/models/') &&
    !imageUrl.startsWith('/images/hd-') &&
    imageUrl.trim().length > 0
  ) {
    return imageUrl;
  }
  const bySku = sku ? LOOK_SKU_PALETTES[sku] : undefined;
  return garmentThumbSvg(bySku ?? inferKindAndFill(roleOrName));
}
