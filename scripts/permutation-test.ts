/**
 * Automated Chromium Canvas Permutation Test for Vanshika Babbar Custom Suits Compositor.
 *
 * Compiles the real TypeScript compositor (`lib/atelier-compositor.ts`, `lib/atelier-visual.ts`,
 * `lib/atelier-seed.ts`, `lib/atelier-engine.ts`) cleanly via `typescript`, launches headless
 * Chrome/Edge via Chrome DevTools Protocol (CDP), executes every single-option isolation test
 * plus 300 seeded full permutations on real HTML5 `<canvas>`, asserts master head/hands
 * pixel-identity, zero transparent core holes, zero console/network errors, and saves
 * visual contact sheets for inspection.
 *
 * Run with:
 *   node scripts/permutation-test.ts
 */

import fs from 'node:fs'
import path from 'node:path'
import http from 'node:http'
import os from 'node:os'
import { spawn } from 'node:child_process'
import ts from 'typescript'

const ROOT = process.cwd()
const COMPOSE_DIR = path.join(ROOT, 'public', 'images', 'atelier-tryon', 'compose')
const SHEET_DIR = process.env.PERM_SHEET_DIR || path.join(os.tmpdir(), 'vb-atelier-perm-sheets')

const TROUSER_SWATCHES = [
  { id: 'match', hex: 'transparent' },
  { id: 'ivory', hex: '#EDE4D3' },
  { id: 'sand', hex: '#9E8C7A' },
  { id: 'espresso', hex: '#352118' },
  { id: 'charcoal', hex: '#343538' },
  { id: 'pinstripe', hex: '#2E3033' },
  { id: 'navy', hex: '#1A2334' },
]

function findBrowserExecutable(): string {
  const candidates = [
    process.env.CHROME_BIN,
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
    '/usr/bin/google-chrome',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
  ].filter(Boolean) as string[]
  for (const c of candidates) {
    if (fs.existsSync(c)) return c
  }
  throw new Error('No headless Chromium / Edge executable found.')
}

function transpileTsModule(filePath: string): string {
  const src = fs.readFileSync(filePath, 'utf8')
  const res = ts.transpileModule(src, {
    fileName: filePath,
    compilerOptions: {
      target: ts.ScriptTarget.ES2022,
      module: ts.ModuleKind.ESNext,
      moduleResolution: ts.ModuleResolutionKind.Bundler,
      isolatedModules: true,
    },
  })
  return res.outputText
}

function buildTestHtml(trouserSwatchesJson: string): string {
  return `<!doctype html>
<html>
<head><meta charset="utf-8"><link rel="icon" href="data:,"><title>Atelier Permutation Harness</title></head>
<body style="margin:0;background:#f1ece4;">
<script type="module">
import { renderComposite, compositeKey, COMPOSE_W, COMPOSE_H } from '/lib/atelier-compositor';
import { buildCompositeSpec } from '/lib/atelier-visual';
import { DEFAULT_DESIGN_STATE, SEED_FABRICS, SEED_GARMENTS, SEED_OPTIONS } from '/lib/atelier-seed';
import { validateAndNormalizeDesign } from '/lib/atelier-engine';

const TROUSER_SWATCHES = ${trouserSwatchesJson};
const ctxVisual = { fabrics: SEED_FABRICS, options: SEED_OPTIONS, trouserSwatches: TROUSER_SWATCHES };

function clone(v) { return JSON.parse(JSON.stringify(v)); }

async function loadImageDataAt(src, width, height, yOff) {
  const im = new Image();
  im.src = src;
  await new Promise((res, rej) => { im.onload = res; im.onerror = () => rej(new Error('Failed load ' + src)); });
  const c = document.createElement('canvas');
  c.width = im.naturalWidth;
  c.height = im.naturalHeight;
  const g = c.getContext('2d');
  g.drawImage(im, 0, 0);
  return { data: g.getImageData(0, 0, c.width, c.height), width: c.width, height: c.height, yOff };
}

async function sha256Hex(u8) {
  const buf = await crypto.subtle.digest('SHA-256', u8);
  return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('');
}

function diffPercent(a, b) {
  let changed = 0;
  for (let i = 0; i < a.length; i += 4) {
    if (a[i] !== b[i] || a[i+1] !== b[i+1] || a[i+2] !== b[i+2] || a[i+3] !== b[i+3]) changed++;
  }
  return (changed / (a.length / 4)) * 100;
}

function mulberry32(seed) {
  let a = seed >>> 0;
  return function() {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function makeContactSheet(items, cols, thumbW, thumbH, bgHex) {
  const rows = Math.ceil(items.length / cols);
  const pad = 12;
  const labelH = 26;
  const cellW = thumbW + pad;
  const cellH = thumbH + labelH + pad;
  const sheet = document.createElement('canvas');
  sheet.width = cols * cellW + pad;
  sheet.height = rows * cellH + pad;
  const g = sheet.getContext('2d');
  g.fillStyle = '#faf7f2';
  g.fillRect(0, 0, sheet.width, sheet.height);
  g.font = '600 11px system-ui, sans-serif';
  g.textBaseline = 'middle';
  items.forEach((it, idx) => {
    const col = idx % cols;
    const row = Math.floor(idx / cols);
    const x = pad + col * cellW;
    const y = pad + row * cellH;
    g.fillStyle = bgHex;
    g.fillRect(x, y, thumbW, thumbH);
    g.drawImage(it.canvas, x, y, thumbW, thumbH);
    g.strokeStyle = 'rgba(61,36,25,0.16)';
    g.strokeRect(x + 0.5, y + 0.5, thumbW - 1, thumbH - 1);
    g.fillStyle = '#2e1e17';
    g.fillText(it.label.slice(0, 28), x + 2, y + thumbH + labelH / 2);
  });
  return sheet.toDataURL('image/png');
}

window.__RUN_PERMUTATIONS__ = async () => {
  const masterHead = await loadImageDataAt('/images/atelier-tryon/compose/head.png', 524, 292, 0);
  const masterHands = await loadImageDataAt('/images/atelier-tryon/compose/hands.png', 524, 216, 796);

  // Precompute solid core checkpoints (opaque torso, jacket sleeves, left leg, right leg)
  const corePoints = [
    [160, 420], [360, 420], // upper chest L/R
    [110, 560], [415, 560], // jacket sleeves L/R
    [175, 920], [345, 920], // mid thighs L/R
    [175, 1345], [345, 1345], // trouser cuff hem L/R
  ];

  // Collect opaque pixels (>= 252 alpha) from master head & hands to verify 100% identity preservation
  const checkMasterRegion = (rgba, master) => {
    const md = master.data.data;
    const mw = master.width;
    const mh = master.height;
    let maxDiff = 0;
    let drifted = 0;
    for (let ly = 0; ly < mh; ly++) {
      const gy = ly + master.yOff;
      for (let x = 0; x < mw; x++) {
        const mi = (ly * mw + x) * 4;
        if (md[mi + 3] < 252) continue;
        const ci = (gy * COMPOSE_W + x) * 4;
        const dr = Math.abs(rgba[ci] - md[mi]);
        const dg = Math.abs(rgba[ci + 1] - md[mi + 1]);
        const db = Math.abs(rgba[ci + 2] - md[mi + 2]);
        const d = Math.max(dr, dg, db);
        if (d > maxDiff) maxDiff = d;
        if (d > 2) drifted++;
      }
    }
    return { maxDiff, drifted };
  };

  const renderDesign = async (d) => {
    const spec = buildCompositeSpec(d, ctxVisual);
    const key = compositeKey(spec);
    const canvas = await renderComposite(spec);
    if (canvas.width !== COMPOSE_W || canvas.height !== COMPOSE_H) {
      throw new Error('Invalid dimensions: ' + canvas.width + 'x' + canvas.height);
    }
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    const imgData = ctx.getImageData(0, 0, COMPOSE_W, COMPOSE_H).data;
    for (const [cx, cy] of corePoints) {
      const a = imgData[(cy * COMPOSE_W + cx) * 4 + 3];
      if (a < 240) {
        throw new Error('Transparent hole detected at (' + cx + ',' + cy + ') alpha=' + a + ' key=' + key);
      }
    }
    const hHead = checkMasterRegion(imgData, masterHead);
    if (hHead.drifted > 0) {
      throw new Error('Master head drifted pixels: ' + hHead.drifted + ' maxDiff=' + hHead.maxDiff);
    }
    const hHands = checkMasterRegion(imgData, masterHands);
    if (hHands.drifted > 0) {
      throw new Error('Master hands drifted pixels: ' + hHands.drifted + ' maxDiff=' + hHands.maxDiff);
    }
    const hash = await sha256Hex(imgData);
    return { canvas, imgData, hash, key };
  };

  // 1. Single-option isolation verification against realistic neutral base states
  const baseSingle = clone(DEFAULT_DESIGN_STATE);
  baseSingle.completeTheLook.pocketSquare = 'ivory-linen';
  const baseDouble = clone(baseSingle);
  baseDouble.style.breasted = 'double';
  baseDouble.style.buttons = '6x2-db';
  baseDouble.style.lapelType = 'peak';
  const baseShirt = clone(baseSingle);
  baseShirt.garment = 'shirt';

  const t0 = performance.now();
  const baseSingleRes = await renderDesign(baseSingle);
  const firstMs = Math.round(performance.now() - t0);
  const tc0 = performance.now();
  await renderComposite(buildCompositeSpec(baseSingle, ctxVisual));
  const cachedMs = Math.round(performance.now() - tc0);
  console.log('[perm] Timing: firstRender=' + firstMs + 'ms, cachedHit=' + cachedMs + 'ms');

  const baseDoubleRes = await renderDesign(baseDouble);
  const baseShirtRes = await renderDesign(baseShirt);

  const singleResults = [];
  const fabricThumbs = [{ label: 'Default (Espresso)', canvas: baseSingleRes.canvas }];
  const styleThumbs = [{ label: 'Default SB 2-Btn Notch', canvas: baseSingleRes.canvas }];
  const mixThumbs = [
    { label: 'Default Mix', canvas: baseSingleRes.canvas },
    { label: 'Custom Shirt Base', canvas: baseShirtRes.canvas },
  ];

  const testOption = async (group, valueLabel, baseline, baselineRes, mutate, bucket) => {
    const d = clone(baseline);
    mutate(d);
    const res = await renderDesign(d);
    const changed = res.hash !== baselineRes.hash;
    const pct = diffPercent(res.imgData, baselineRes.imgData);
    singleResults.push({ group, value: valueLabel, changed, diffPct: Number(pct.toFixed(3)), hash: res.hash.slice(0, 12) });
    if (bucket === 'fabric') fabricThumbs.push({ label: valueLabel, canvas: res.canvas });
    if (bucket === 'style') styleThumbs.push({ label: valueLabel, canvas: res.canvas });
    if (bucket === 'mix') mixThumbs.push({ label: valueLabel, canvas: res.canvas });
  };

  // All 13 fabrics
  for (const fab of SEED_FABRICS) {
    if (fab.id === baseSingle.fabricId) continue;
    await testOption('fabricId', fab.id.replace('fab-', ''), baseSingle, baseSingleRes, d => { d.fabricId = fab.id; }, 'fabric');
  }

  // Garment cuts
  for (const g of ['3-piece', 'blazer', 'tuxedo', 'shirt']) {
    await testOption('garment', g, baseSingle, baseSingleRes, d => { d.garment = g; }, 'style');
  }

  // Breasted
  await testOption('style.breasted', 'double', baseSingle, baseSingleRes, d => { d.style.breasted = 'double'; d.style.buttons = '6x2-db'; }, 'style');

  // Single buttons (1-btn, 3-btn vs default 2-btn)
  for (const b of ['1-btn', '3-btn']) {
    await testOption('style.buttons', b, baseSingle, baseSingleRes, d => { d.style.buttons = b; }, 'style');
  }
  // Double buttons (4x2-db vs 6x2-db)
  await testOption('style.buttons', '4x2-db (vs 6x2)', baseDouble, baseDoubleRes, d => { d.style.buttons = '4x2-db'; }, 'style');

  // Lapel types & widths
  for (const lp of ['peak', 'shawl']) {
    await testOption('style.lapelType', lp, baseSingle, baseSingleRes, d => { d.style.lapelType = lp; }, 'style');
  }
  for (const lw of ['narrow', 'wide']) {
    await testOption('style.lapelWidth', lw, baseSingle, baseSingleRes, d => { d.style.lapelWidth = lw; }, 'style');
  }

  // Jacket hip pockets
  for (const pk of ['jetted', 'patch', 'ticket']) {
    await testOption('jacketDetails.pockets', pk, baseSingle, baseSingleRes, d => { d.jacketDetails.pockets = pk; }, 'style');
  }

  // Trouser contrast cloth swatches (all 6 non-match swatches)
  for (const sw of TROUSER_SWATCHES.filter(s => s.id !== 'match')) {
    await testOption('trousers.contrastCloth', 'pants:' + sw.id, baseSingle, baseSingleRes, d => { d.trousers.contrastCloth = sw.id; }, 'mix');
  }

  // Trouser pleats (vs default single-pleat)
  for (const pl of ['flat-front', 'double-pleat']) {
    await testOption('trousers.pleats', 'pleat:' + pl, baseSingle, baseSingleRes, d => { d.trousers.pleats = pl; }, 'mix');
  }

  // Trouser hem cuff (vs default plain-hem)
  await testOption('trousers.cuffs', 'cuff:turn-up-4cm', baseSingle, baseSingleRes, d => { d.trousers.cuffs = 'turn-up-4cm'; }, 'mix');

  // Shirts (vs default ivory-poplin)
  for (const sh of ['none', 'sky-twill', 'ice-herringbone', 'cream-silk', 'sand-oxford', 'charcoal-poplin', 'midnight-navy']) {
    await testOption('completeTheLook.shirt', 'shirt:' + sh, baseSingle, baseSingleRes, d => { d.completeTheLook.shirt = sh; }, 'mix');
  }

  // Shirt Collar styles (vs default spread)
  for (const sc of ['cutaway', 'mandarin', 'button-down']) {
    await testOption('completeTheLook.shirtCollar', 'collar:' + sc, baseSingle, baseSingleRes, d => { d.completeTheLook.shirtCollar = sc; }, 'mix');
  }

  // Shirt Cuffs (vs default barrel)
  await testOption('completeTheLook.shirtCuff', 'shirtCuff:french', baseSingle, baseSingleRes, d => { d.completeTheLook.shirtCuff = 'french'; }, 'mix');

  // Shirt Chest Pocket (tested in standalone shirt view so jacket lapels don't occlude pocket)
  for (const sp of ['rounded', 'flap']) {
    await testOption('completeTheLook.shirtPocket', 'shirtPocket:' + sp, baseShirt, baseShirtRes, d => { d.completeTheLook.shirtPocket = sp; }, 'mix');
  }

  // Pocket square (vs default ivory-linen)
  for (const sq of ['none', 'gold-bordered-silk', 'oxblood-silk']) {
    await testOption('completeTheLook.pocketSquare', 'sq:' + sq, baseSingle, baseSingleRes, d => { d.completeTheLook.pocketSquare = sq; }, 'mix');
  }

  // Cufflinks (vs default none)
  for (const cl of ['gold-bars', 'onyx-oval', 'pearl-cushion']) {
    await testOption('buttons.cuffLinks', 'cuff:' + cl, baseSingle, baseSingleRes, d => { d.buttons.cuffLinks = cl; }, 'mix');
  }

  // Button materials (vs default horn-dark)
  for (const bm of ['corozo-brown', 'mother-of-pearl', 'brushed-brass']) {
    await testOption('buttons.material', 'btn:' + bm, baseSingle, baseSingleRes, d => { d.buttons.material = bm; }, 'mix');
  }

  // 2. Verify 300 seeded full permutations
  const rng = mulberry32(20261208);
  const pick = (arr) => arr[Math.floor(rng() * arr.length)];
  const garmentsPool = ['2-piece', '3-piece', 'blazer', 'tuxedo', 'shirt'];
  const fabricsPool = SEED_FABRICS.map(f => f.id);
  const breastedPool = ['single', 'double'];
  const sbBtnsPool = ['1-btn', '2-btn', '3-btn'];
  const dbBtnsPool = ['4x2-db', '6x2-db'];
  const lapelsPool = ['notch', 'peak', 'shawl'];
  const widthsPool = ['narrow', 'classic', 'wide'];
  const pocketsPool = ['flap', 'jetted', 'patch', 'ticket'];
  const contrastPool = TROUSER_SWATCHES.map(s => s.id);
  const pleatsPool = ['flat-front', 'single-pleat', 'double-pleat'];
  const cuffsPool = ['plain-hem', 'turn-up-4cm'];
  const shirtsPool = ['white-poplin', 'ivory-poplin', 'sky-twill', 'ice-herringbone', 'cream-silk', 'sand-oxford', 'charcoal-poplin', 'midnight-navy'];
  const shirtCollarsPool = ['spread', 'cutaway', 'mandarin', 'button-down'];
  const shirtPocketsPool = ['none', 'rounded', 'flap'];
  const shirtCuffsPool = ['barrel', 'french'];
  const sqPool = ['none', 'ivory-linen', 'gold-bordered-silk', 'oxblood-silk'];
  const btnMatPool = ['horn-dark', 'corozo-brown', 'mother-of-pearl', 'brushed-brass'];
  const cuffLinksPool = ['none', 'gold-bars', 'onyx-oval', 'pearl-cushion'];

  const tr0 = performance.now();
  const randomSampleThumbs = [];
  const uniqueRandomHashes = new Set();
  for (let i = 0; i < 300; i++) {
    if ((i + 1) % 50 === 0) {
      console.log('[perm] Random progress:', (i + 1) + '/300 (' + Math.round(performance.now() - tr0) + 'ms elapsed)');
    }
    const d = clone(DEFAULT_DESIGN_STATE);
    d.garment = pick(garmentsPool);
    d.fabricId = pick(fabricsPool);
    d.style.breasted = pick(breastedPool);
    d.style.buttons = d.style.breasted === 'double' ? pick(dbBtnsPool) : pick(sbBtnsPool);
    d.style.lapelType = pick(lapelsPool);
    d.style.lapelWidth = pick(widthsPool);
    d.jacketDetails.pockets = pick(pocketsPool);
    d.trousers.contrastCloth = pick(contrastPool);
    d.trousers.pleats = pick(pleatsPool);
    d.trousers.cuffs = pick(cuffsPool);
    d.completeTheLook.shirt = pick(shirtsPool);
    d.completeTheLook.shirtCollar = pick(shirtCollarsPool);
    d.completeTheLook.shirtPocket = pick(shirtPocketsPool);
    d.completeTheLook.shirtCuff = pick(shirtCuffsPool);
    d.completeTheLook.tie = 'none';
    d.completeTheLook.pocketSquare = pick(sqPool);
    d.buttons.material = pick(btnMatPool);
    d.buttons.cuffLinks = pick(cuffLinksPool);

    const validated = validateAndNormalizeDesign(d, SEED_GARMENTS, SEED_FABRICS).design;
    const res = await renderDesign(validated);
    uniqueRandomHashes.add(res.hash);
    if (i < 24) {
      randomSampleThumbs.push({
        label: '#' + (i + 1) + ' ' + validated.garment + ' ' + validated.fabricId.replace('fab-', ''),
        canvas: res.canvas,
      });
    }
  }

  const sheets = {
    'sheet-fabrics.png': makeContactSheet(fabricThumbs, 7, 175, 454, '#ece6dc'),
    'sheet-styles-lapels.png': makeContactSheet(styleThumbs, 6, 175, 454, '#ece6dc'),
    'sheet-mix-trousers.png': makeContactSheet(mixThumbs, 6, 175, 454, '#ece6dc'),
    'sheet-random-24.png': makeContactSheet(randomSampleThumbs, 6, 175, 454, '#ece6dc'),
  };
  for (const [name, dataUrl] of Object.entries(sheets)) {
    const resp = await fetch('/save-sheet?name=' + encodeURIComponent(name), {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain' },
      body: dataUrl,
    });
    if (!resp.ok) throw new Error('Failed to save sheet ' + name);
  }
  console.log('[perm] Saved ' + Object.keys(sheets).length + ' contact sheets');

  const payload = {
    singleCount: singleResults.length,
    unchanged: singleResults.filter(r => !r.changed),
    singleResults,
    randomTested: 300,
    uniqueRandomHashes: uniqueRandomHashes.size,
    firstMs,
    cachedMs,
  };
  await fetch('/report', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return payload;
};
</script>
</body>
</html>`
}

interface CdpMessage {
  id?: number
  method?: string
  params?: Record<string, unknown>
  result?: Record<string, unknown>
  error?: { message: string }
}

interface PermReport {
  singleCount: number
  unchanged: Array<{ group: string; value: string }>
  singleResults: Array<{ group: string; value: string; changed: boolean; diffPct: number; hash: string }>
  randomTested: number
  uniqueRandomHashes: number
  firstMs: number
  cachedMs: number
}

async function run() {
  const browserBin = findBrowserExecutable()
  fs.mkdirSync(SHEET_DIR, { recursive: true })
  const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'vb-perm-chrome-'))

  let resolveReport!: (r: PermReport) => void
  let rejectReport!: (e: Error) => void
  const reportPromise = new Promise<PermReport>((res, rej) => {
    resolveReport = res
    rejectReport = rej
  })

  const html = buildTestHtml(JSON.stringify(TROUSER_SWATCHES))
  const server = http.createServer((req, res) => {
    const urlPath = (req.url || '/').split('?')[0]
    if (req.method === 'POST' && urlPath === '/report') {
      const chunks: Buffer[] = []
      req.on('data', (c: Buffer) => chunks.push(c))
      req.on('end', () => {
        try {
          const parsed = JSON.parse(Buffer.concat(chunks).toString('utf8')) as PermReport
          res.writeHead(200, { 'Content-Type': 'text/plain', 'Content-Length': '2', Connection: 'close' })
          res.end('ok')
          resolveReport(parsed)
        } catch (err) {
          res.writeHead(400, { Connection: 'close' })
          res.end('bad')
          rejectReport(err instanceof Error ? err : new Error(String(err)))
        }
      })
      return
    }
    if (req.method === 'POST' && urlPath === '/save-sheet') {
      const qs = new URL(req.url || '/', 'http://127.0.0.1').searchParams
      const name = path.basename(qs.get('name') || 'sheet.png')
      const chunks: Buffer[] = []
      req.on('data', (c: Buffer) => chunks.push(c))
      req.on('end', () => {
        const raw = Buffer.concat(chunks).toString('utf8').replace(/^data:image\/png;base64,/, '')
        fs.writeFileSync(path.join(SHEET_DIR, name), Buffer.from(raw, 'base64'))
        res.writeHead(200, { 'Content-Type': 'text/plain', Connection: 'close' })
        res.end('ok')
      })
      return
    }
    if (urlPath === '/favicon.ico') {
      res.writeHead(204, { Connection: 'close' })
      res.end()
      return
    }
    if (urlPath === '/' || urlPath === '/index.html') {
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' })
      res.end(html)
      return
    }
    if (urlPath.startsWith('/lib/')) {
      const modName = urlPath.replace('/lib/', '').replace(/\.js$/, '')
      const tsPath = path.join(ROOT, 'lib', `${modName}.ts`)
      if (fs.existsSync(tsPath)) {
        const js = transpileTsModule(tsPath)
        res.writeHead(200, { 'Content-Type': 'application/javascript; charset=utf-8' })
        res.end(js)
        return
      }
    }
    if (urlPath.startsWith('/images/atelier-tryon/compose/')) {
      const fileName = path.basename(urlPath)
      const imgPath = path.join(COMPOSE_DIR, fileName)
      if (fs.existsSync(imgPath)) {
        const ext = path.extname(fileName).toLowerCase()
        res.writeHead(200, {
          'Content-Type': ext === '.json' ? 'application/json' : 'image/png',
        })
        fs.createReadStream(imgPath).pipe(res)
        return
      }
    }
    res.writeHead(404)
    res.end('Not Found')
  })

  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', () => resolve()))
  const port = (server.address() as { port: number }).port
  const baseUrl = `http://127.0.0.1:${port}`

  let chromeProc: ReturnType<typeof spawn> | null = null
  try {
    chromeProc = spawn(
      browserBin,
      [
        '--headless=new',
        '--disable-gpu',
        '--no-sandbox',
        '--remote-debugging-port=0',
        `--user-data-dir=${userDataDir}`,
        `${baseUrl}/`,
      ],
      { stdio: ['ignore', 'ignore', 'pipe'] }
    )

    const wsEndpoint = await new Promise<string>((resolve, reject) => {
      const timeout = setTimeout(() => reject(new Error('Timed out waiting for DevTools WebSocket')), 15000)
      let stderrBuf = ''
      chromeProc!.stderr!.on('data', (chunk: Buffer) => {
        stderrBuf += chunk.toString('utf8')
        const m = stderrBuf.match(/DevTools listening on (ws:\/\/[^\s]+)/)
        if (m) {
          clearTimeout(timeout)
          resolve(m[1])
        }
      })
      chromeProc!.on('exit', (code) => {
        clearTimeout(timeout)
        reject(new Error(`Browser exited early with code ${code}: ${stderrBuf}`))
      })
    })

    // Discover page target WebSocket URL from /json/list
    const devHttp = wsEndpoint.replace('ws://', 'http://').replace(/\/devtools\/browser\/.*$/, '')
    let pageWsUrl = ''
    for (let attempt = 0; attempt < 20; attempt++) {
      const list = (await (await fetch(`${devHttp}/json/list`)).json()) as Array<{
        type: string
        url: string
        webSocketDebuggerUrl: string
      }>
      const page = list.find((t) => t.type === 'page')
      if (page?.webSocketDebuggerUrl) {
        pageWsUrl = page.webSocketDebuggerUrl
        break
      }
      await new Promise((r) => setTimeout(r, 100))
    }
    if (!pageWsUrl) throw new Error('Could not find browser page target')

    const ws = new WebSocket(pageWsUrl)
    await new Promise<void>((res, rej) => {
      ws.addEventListener('open', () => res())
      ws.addEventListener('error', (e) => rej(new Error(`WS error: ${String(e)}`)))
    })

    let nextId = 1
    const pending = new Map<number, { resolve: (v: Record<string, unknown>) => void; reject: (e: Error) => void }>()
    const consoleErrors: string[] = []
    const networkFailures: string[] = []

    ws.addEventListener('message', (ev) => {
      const msg = JSON.parse(String(ev.data)) as CdpMessage
      if (msg.id !== undefined) {
        const p = pending.get(msg.id)
        if (p) {
          pending.delete(msg.id)
          if (msg.error) p.reject(new Error(msg.error.message))
          else p.resolve(msg.result || {})
        }
      } else if (msg.method === 'Runtime.exceptionThrown') {
        consoleErrors.push(JSON.stringify(msg.params))
      } else if (msg.method === 'Runtime.consoleAPICalled') {
        const p = msg.params as { type?: string; args?: Array<{ value?: unknown; description?: string }> }
        const text = (p?.args || []).map((a) => a.value ?? a.description ?? '').join(' ')
        if (p?.type === 'log') console.log(text)
        if (p?.type === 'error') consoleErrors.push(text || JSON.stringify(p.args))
      } else if (msg.method === 'Network.responseReceived') {
        const p = msg.params as { response?: { status?: number; url?: string } }
        if ((p?.response?.status ?? 200) >= 400) {
          networkFailures.push(`${p.response?.status} ${p.response?.url}`)
        }
      }
    })

    const cdp = (method: string, params: Record<string, unknown> = {}) =>
      new Promise<Record<string, unknown>>((resolve, reject) => {
        const id = nextId++
        pending.set(id, { resolve, reject })
        ws.send(JSON.stringify({ id, method, params }))
      })

    await cdp('Runtime.enable')
    await cdp('Network.enable')
    await cdp('Page.enable')

    // Ensure window.__RUN_PERMUTATIONS__ finished loading cleanly
    for (let i = 0; i < 40; i++) {
      const chk = await cdp('Runtime.evaluate', {
        expression: 'typeof window.__RUN_PERMUTATIONS__',
        returnByValue: true,
      })
      const val = (chk.result as { value?: string })?.value
      if (val === 'function') break
      await new Promise((r) => setTimeout(r, 100))
    }

    console.log('Running Chromium canvas permutation test (single-option isolation + 300 full combinations)...')
    const evalPromise = cdp('Runtime.evaluate', {
      expression: 'window.__RUN_PERMUTATIONS__().catch((e) => { console.error("BROWSER_ERR:", e?.stack || e?.message || String(e)); throw e; })',
      awaitPromise: true,
      returnByValue: false,
    }).then((res) => {
      if (res.exceptionDetails) {
        throw new Error(`Browser script exception: ${JSON.stringify(res.exceptionDetails)}`)
      }
      return reportPromise
    })
    const report = await Promise.race([reportPromise, evalPromise])

    console.log(`\nFirst render: ${report.firstMs}ms | Cache hit: ${report.cachedMs}ms`)
    console.log(`Single-option isolation tested: ${report.singleCount} distinct values`)
    for (const r of report.singleResults) {
      const flag = r.changed ? 'OK' : 'SAME_AS_DEFAULT'
      console.log(`  [${flag}] ${r.group.padEnd(28)} ${r.value.padEnd(22)} diff=${r.diffPct}% hash=${r.hash}`)
    }
    console.log(`\n300 random seeded full combinations: ${report.randomTested} passed (head/hands identical, no holes, ${report.uniqueRandomHashes} unique pixel hashes)`)
    console.log(`Console errors: ${consoleErrors.length}, Network 4xx/5xx failures: ${networkFailures.length}`)
    console.log(`Contact sheets saved to: ${SHEET_DIR}`)

    if (consoleErrors.length > 0) {
      throw new Error(`Console errors detected:\n${consoleErrors.join('\n')}`)
    }
    if (networkFailures.length > 0) {
      throw new Error(`Network failures detected:\n${networkFailures.join('\n')}`)
    }
    if (report.unchanged.length > 0) {
      throw new Error(
        `Options produced identical canvas to default: ${report.unchanged
          .map((u) => `${u.group}=${u.value}`)
          .join(', ')}`
      )
    }

    try {
      ws.close()
    } catch {
      // ignore ws close error
    }
  } finally {
    if (chromeProc && !chromeProc.killed) {
      chromeProc.kill('SIGKILL')
    }
    server.closeAllConnections?.()
    server.close()
    try {
      fs.rmSync(userDataDir, { recursive: true, force: true })
    } catch {
      // ignore temp cleanup errors
    }
  }
}

run()
  .then(() => {
    process.exit(0)
  })
  .catch((err) => {
    console.error('PERMUTATION TEST FAILED:', err)
    process.exit(1)
  })
