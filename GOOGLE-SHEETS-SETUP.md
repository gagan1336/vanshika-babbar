# Google Sheets Backend Setup (Initial Concierge & Invoice Workflow)

For initial operations with zero card-gateway billing, Vanshika Babbar captures every Request ID, customer phone/email, item/suit specification, confirmation-call status, and invoice record directly into Google Sheets and renders them live inside `/admin`.

## Step 1 — Create Your Google Sheet
1. Create a new Google Sheet named **`Vanshika Babbar Atelier Requests`**.
2. Open **`Extensions -> Apps Script`**.
3. Delete any starter code and paste the full contents of [`scripts/google-apps-script.js`](./scripts/google-apps-script.js).
4. *(Optional)* Set a strong string in `SHARED_SECRET` inside `Code.gs` (e.g. `vb-atelier-sheet-2026`).
5. Click **`Deploy -> New deployment`**, select type **`Web app`**:
   - Execute as: **`Me`**
   - Who has access: **`Anyone`**
6. Click **Deploy**, authorize the Google permissions prompt once, and copy the resulting **`Web app URL`** (`https://script.google.com/macros/s/.../exec`).

## Step 2 — Add Environment Variables
Add these two variables to your local `.env.local` **and** Vercel Project Settings (`Settings -> Environment Variables`):

```env
GOOGLE_SHEETS_WEBHOOK_URL=https://script.google.com/macros/s/YOUR_DEPLOYED_ID/exec
GOOGLE_SHEETS_SECRET=vb-atelier-sheet-2026   # optional — leave blank if SHARED_SECRET is ''
```

## Tabs Auto-Created in Your Sheet
- **`Collection_Requests`** — Ready-to-wear / Collection bag orders (`REQ-COL-...`), confirmation call status, invoice number (`VB-INV-...`), notes
- **`Custom_Suit_Requests`** — Bespoke 3D configurator orders & fitting bookings (`REQ-CUS-...`), linked design link (`AT-...`), status, invoice number
- **`Leads`** — Contact forms, appointments, styling bag requests, and auto-logged Collection call requests (`VB-...`)
- **`Saved_Designs`** — Permanent shareable bespoke suit URLs (`/design/AT-...`)

## How `/admin` Works With Google Sheets
- While `GOOGLE_SHEETS_WEBHOOK_URL` is unset (e.g. offline local tests), the app runs purely on local SQLite (`data/vanshika-babbar.sqlite`).
- Once `GOOGLE_SHEETS_WEBHOOK_URL` is set, every submission appends to Google Sheets immediately, `/admin` displays rows directly from Google Sheets, and clicking **Verify / Save Request** or **Issue & Print Invoice** updates the matching row in your Google Sheet as well as local storage.
