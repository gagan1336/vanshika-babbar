# Custom Suits Configurator — Visual Asset & Layer Production Specification (`ASSETS.md`)

**Brand:** Vanshika Babbar (Dubai & New Delhi)  
**Target Architecture:** 2D Multi-Layer Alpha-Composited Studio Viewport (v1) -> React Three Fiber Modular GLB + PBR Suit Pipeline (v2) using an identical `/data/configurator.json` data contract.

---

## Priority P0 — Live Virtual Fitting & Base Garment Silhouettes

| Asset ID | Category / Path | Dimensions & Format | Usage / Notes |
| --- | --- | --- | --- |
| Salon Backdrop | `/public/images/atelier-tryon/salon-bg.jpg` | `1376×768` (16:9 JPG) | Delivered: Sunlit limestone center wall + Walnut shelves |
| Model Poses (01–05) | `/public/images/atelier-tryon/model-[1..5].png` | `524×1360` RGBA transparent PNG | Delivered: Aligned torso/head silhouettes for Live Try-On |
| Ghost Jackets (01–05) | `/public/images/atelier-tryon/suit-[1..5].png` | `640×640` RGBA transparent PNG | Delivered: Ghost-mannequin fronts |
| Base Dress Form Views | `/assets/layers/base/form-[front,3q,back].webp` | `1200×1800` transparent WebP | `[ASSET NEEDED]` Studio wooden-neck bespoke bust for 2D layer stack |
| Base Trousers Silhouette | `/assets/layers/trousers-[flat,pleat1,pleat2]-[front,back].webp` | `1200×1800` transparent WebP | `[ASSET NEEDED]` Masked cloth region + shading multiply overlay |
| Base Jacket Silhouette | `/assets/layers/jacket-[sb,db]-[front,3q,back].webp` | `1200×1800` transparent WebP | `[ASSET NEEDED]` Separate mask (`multiply`) + specular shadow overlay |

---

## Priority P0 — 12 Sample Fabric Seamless Weaves & Macro Loupe Textures

| Fabric ID | Seamless PBR/2D Texture (512×512 Tile) | Card Swatch Thumb (256×256) | Macro Loupe 4× Weave Crop |
| --- | --- | --- | --- |
| `fab-espresso-super130` | `/assets/layers/fabrics/espresso-super130-tex.webp` | `...-thumb.webp` | `[ASSET NEEDED]` Super 130s twill macro |
| `fab-midnight-pinstripe` | `/assets/layers/fabrics/midnight-pinstripe-tex.webp` | `...-thumb.webp` | `[ASSET NEEDED]` 6mm stripe repeat |
| `fab-charcoal-chalkstripe` | `/assets/layers/fabrics/charcoal-chalk-tex.webp` | `...-thumb.webp` | `[ASSET NEEDED]` Soft flannel chalk stripe |
| `fab-sand-herringbone` | `/assets/layers/fabrics/sand-herringbone-tex.webp` | `...-thumb.webp` | `[ASSET NEEDED]` Mulberry silk chevron |
| `fab-cocoa-houndstooth` | `/assets/layers/fabrics/cocoa-houndstooth-tex.webp` | `...-thumb.webp` | `[ASSET NEEDED]` Micro cocoa houndstooth |
| `fab-taupe-pow` | `/assets/layers/fabrics/taupe-pow-tex.webp` | `...-thumb.webp` | `[ASSET NEEDED]` Glen overcheck tile |
| `fab-navy-windowpane` | `/assets/layers/fabrics/navy-windowpane-tex.webp` | `...-thumb.webp` | `[ASSET NEEDED]` Amber overcheck grid |
| `fab-slate-birdseye` | `/assets/layers/fabrics/slate-birdseye-tex.webp` | `...-thumb.webp` | `[ASSET NEEDED]` Micro birdseye weave |
| `fab-ivory-linen` | `/assets/layers/fabrics/ivory-linen-tex.webp` | `...-thumb.webp` | `[ASSET NEEDED]` Crisp slub linen weave |
| `fab-cashmere-camel` | `/assets/layers/fabrics/cashmere-camel-tex.webp` | `...-thumb.webp` | `[ASSET NEEDED]` Brushed cashmere pile |
| `fab-barathea-black` | `/assets/layers/fabrics/barathea-black-tex.webp` | `...-thumb.webp` | `[ASSET NEEDED]` Pebbled silk-wool barathea |
| `fab-burgundy-velvet` | `/assets/layers/fabrics/burgundy-velvet-tex.webp` | `...-thumb.webp` | `[ASSET NEEDED]` Cotton-silk velvet specular map |

---

## Priority P1 — Modular Style, Lapel, Pocket & Cuff Layer Cutouts (`garment × view × option`)

1. **Lapels (`view: lapel`, `zIndex: 30`–`31`):**
   - `lapel-notch-[narrow,classic,wide].webp` (`[ASSET NEEDED]`)
   - `lapel-peak-[narrow,classic,wide].webp` (`[ASSET NEEDED]`)
   - `lapel-shawl-satin-[tuxedo].webp` (`[ASSET NEEDED]`)
2. **Jacket Vents & Back Construction (`view: back`, `zIndex: 24`):**
   - `vent-double.webp`, `vent-single.webp`, `vent-none.webp` (`[ASSET NEEDED]`)
3. **Shoulders & Pockets (`view: front`, `zIndex: 22`–`28`):**
   - `shoulder-natural.webp`, `shoulder-roped.webp` (`[ASSET NEEDED]`)
   - `pocket-flap.webp`, `pocket-jetted.webp`, `pocket-patch.webp`, `pocket-ticket.webp` (`[ASSET NEEDED]`)
4. **Cuffs & Buttons (`view: cuff` / `front`, `zIndex: 25`–`32`):**
   - `cuff-working-4.webp`, `cuff-working-5.webp`, `cuff-kissing-4.webp` (`[ASSET NEEDED]`)
   - `btn-horn.webp`, `btn-corozo.webp`, `btn-mop.webp`, `btn-brass.webp` (`[ASSET NEEDED]`)
5. **Waistcoat Layers (`garment: suit_3pc | waistcoat`, `zIndex: 18`):**
   - `waistcoat-5btn-[vneck,uneck,lapel].webp`, `waistcoat-6btn-db.webp` (`[ASSET NEEDED]`)

---

## Priority P2 — Interior Lining, Monogram & Complete-the-Look Layers

- **Interior Opened-Jacket View (`view: interior`, `zIndex: 35`):**
  - `lining-[espresso,paisley-gold,ivory,burgundy].webp` + contrast Columbia piping & monogram thread overlay (`[ASSET NEEDED]`)
- **Shirt, Tie & Pocket Square Overlays (`zIndex: 14`–`34`):**
  - `shirt-[ivory,sky,silk].webp`, `tie-[espresso,navy,champagne].webp`, `square-[linen,silk].webp` (`[ASSET NEEDED]`)

---

## SQLite CMS Schema Alignment & Version 2 R3F Swap Path

- Tables in `/data/vanshika-babbar.sqlite` (`atelier_garments`, `atelier_fabrics`, `atelier_options`, `atelier_signature_looks`, `saved_designs`, `atelier_orders`) mirror `/data/configurator.json`.
- Version 2 upgrade path maps each option `layers[]` descriptor to modular `.glb` mesh node names (`mesh_lapel_peak`, `mesh_pocket_ticket`, etc.) and maps each `fabrics[].textureSrc` to PBR `albedoMap` + `normalMap` + `roughnessMap` without changing state, pricing, or checkout logic.
