# Vanshika Babbar — Client Assets & Content Checklist

All placeholder items in the application are flagged `[ASSET NEEDED]` or `Sample` so nothing unconfirmed is published. Replace the items below with client-approved assets before production launch.

---

## 1. "Try the Look" Front Page Assets (`lib/rack-seed.ts` & `/admin`)
1. **Full-Length Suit Photography (7 Looks Provided):**
   - **Provided & Integrated:** 7 transparent-background studio model cut-outs cropped cleanly to `312×555` (`9:16`) in `public/images/models/look-1.png` … `look-7.png`:
     - `01` The Riviera Rose (`look-1.png`)
     - `02` The Midnight Sovereign (`look-2.png`)
     - `03` The Wedding Morning (`look-3.png`)
     - `04` The Monsoon Linen (`look-4.png`)
     - `05` The Boardroom (`look-5.png`)
     - `06` Studio Day (`look-6.png`)
     - `07` The Milano (`look-7.png`)
   - **Optional Future Upgrade:** Higher-resolution `1080×1920` WebP cut-outs or 24–36 frame 360° turn sequences if desired.
2. **Garment Component Details & Pricing:**
   - Exact piece names (Jacket, Trousers, Waistcoat, Shirt, Shoes, Accessories), SKUs, available sizes, stock status, and verified **INR** & **AED** pricing.
3. **Hotspot Coordinates (`xPct`, `yPct`):**
   - Final garment-aligned `x%` / `y%` coordinates for Lapel, Jacket Body, Trousers, Shoes, and Accessories after cut-out photography is placed.
4. **Vanshika's Notes:**
   - Final handwritten-style one-line styling note per look.

---

## 2. "The Atelier Table" Configurator Assets (`lib/atelier-seed.ts`)
1. **3D Suit Model / Layered Renders:**
   - Modular GLB 3D suit model (jacket body, notch/peak/shawl lapels, vents, pockets, trousers, waistcoat, buttons, lining) compressed with Draco/KTX2, OR multi-angle layered PNG/WebP render sets.
2. **Italian Fabric Swatches & PBR Maps:**
   - High-resolution fabric albedo, normal, and roughness maps + macro weave close-ups.
   - Approved Italian mill names, GSM weights, compositions, one-line stories, and INR/AED tier pricing.
3. **Swatches & Garment Range Confirmation:**
   - Physical button (horn, corozo, mother-of-pearl, brass) & lining (Bemberg/cupro/paisley) thumbnails.
   - Confirmation on whether the Women's Bespoke Suit / Blazer option should be included at launch.

---

## 3. Brand Identity, Contact & Commerce Credentials (`.env.local` & `lib/brand-config.ts`)
1. **Official Logo & Brand Guidelines:** Replace temporary `VB` typographic monogram.
2. **Official Contact Details:**
   - `NEXT_PUBLIC_WHATSAPP_NUMBER` (digits with country code)
   - `NEXT_PUBLIC_CONTACT_PHONE`
   - `NEXT_PUBLIC_CONTACT_EMAIL`
   - `NEXT_PUBLIC_DUBAI_ADDRESS` & `NEXT_PUBLIC_DELHI_ADDRESS`
3. **Associated Brands / Mills (`/brands`):** Approved mill names and official logos/crests.
4. **Admin & Agency Security:** Set `ADMIN_PASSWORD`, `AGENCY_PASSWORD`, and `ADMIN_SESSION_SECRET` in `.env.local`.
5. **Payment Gateways (Optional Later Phase):** Stripe and/or Razorpay credentials once online checkout is approved.
