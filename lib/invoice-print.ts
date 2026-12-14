export interface PrintableLineItem {
  title: string
  detail?: string
  qty?: number
  amountText: string
}

export interface PrintableRequestDocumentInput {
  /** 'receipt' = immediate Request Receipt for customer; 'invoice' = Admin official invoice issued after confirmation call */
  mode: 'receipt' | 'invoice'
  requestId: string
  invoiceNumber?: string | null
  leadCode?: string | null
  designCode?: string | null
  categoryLabel: string
  createdAt: string
  issuedAt?: string | null
  status: string
  paymentStatus?: string
  location: 'Dubai' | 'Delhi'
  customerName: string
  customerPhone: string
  customerEmail: string
  shippingAddress?: string
  items: PrintableLineItem[]
  totalDisplay: string
  notes?: string
  hasPendingPrices?: boolean
}

function esc(value: string | null | undefined): string {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

/**
 * Opens a formatted Vanshika Babbar Request Receipt or Official Tax/Concierge Invoice
 * in a clean print-to-PDF window with HTML-escaped client fields.
 */
export function openPrintableRequestDocument(doc: PrintableRequestDocumentInput): boolean {
  if (typeof window === 'undefined') return false
  const win = window.open('', '_blank', 'width=860,height=960')
  if (!win) return false

  const isInvoice = doc.mode === 'invoice'
  const heading = isInvoice ? 'Official Bespoke & Atelier Invoice' : 'Request Confirmation Receipt'
  const docTitle = isInvoice
    ? `Invoice ${doc.invoiceNumber || doc.requestId} — Vanshika Babbar`
    : `Request ${doc.requestId} — Vanshika Babbar`

  const rowsHtml = doc.items
    .map(
      (it) => `
      <tr>
        <td style="padding:10px 8px;border-bottom:1px solid #e7dfd4;">
          <div style="font-weight:500;color:#2e1e17;">${esc(it.title)}</div>
          ${it.detail ? `<div style="font-size:12px;color:#6e635b;margin-top:2px;">${esc(it.detail)}</div>` : ''}
        </td>
        <td style="padding:10px 8px;border-bottom:1px solid #e7dfd4;text-align:center;color:#4a3830;">
          ${it.qty ? esc(String(it.qty)) : '1'}
        </td>
        <td style="padding:10px 8px;border-bottom:1px solid #e7dfd4;text-align:right;font-weight:500;color:#2e1e17;">
          ${esc(it.amountText)}
        </td>
      </tr>`
    )
    .join('')

  const createdStr = new Date(doc.createdAt).toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
  const issuedStr = doc.issuedAt
    ? new Date(doc.issuedAt).toLocaleDateString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      })
    : createdStr

  const html = `<!doctype html>
<html>
<head>
  <meta charset="utf-8" />
  <title>${esc(docTitle)}</title>
  <style>
    @media print {
      .no-print { display: none !important; }
      body { padding: 18px !important; }
    }
  </style>
</head>
<body style="font-family:Georgia, 'Times New Roman', serif;color:#2e1e17;background:#fff;padding:42px;max-width:760px;margin:0 auto;">
  <div style="display:flex;justify-content:space-between;align-items:flex-start;border-bottom:2px solid #2e1e17;padding-bottom:20px;">
    <div>
      <p style="margin:0;font-family:system-ui,sans-serif;font-size:10px;letter-spacing:0.26em;text-transform:uppercase;color:#b59663;">
        Vanshika Babbar · Dubai &amp; New Delhi
      </p>
      <h1 style="margin:8px 0 4px;font-weight:400;font-size:28px;color:#2e1e17;">${esc(heading)}</h1>
      <p style="margin:0;font-family:system-ui,sans-serif;font-size:12px;color:#6e635b;">
        ${esc(doc.categoryLabel)} · ${esc(doc.location)} Salon Desk
      </p>
    </div>
    <div style="text-align:right;font-family:system-ui,sans-serif;font-size:12px;">
      ${doc.invoiceNumber ? `<div style="margin-bottom:4px;"><strong style="color:#2e1e17;">Invoice No:</strong> ${esc(doc.invoiceNumber)}</div>` : ''}
      <div style="margin-bottom:4px;"><strong style="color:#2e1e17;">Request ID:</strong> ${esc(doc.requestId)}</div>
      ${doc.designCode ? `<div style="margin-bottom:4px;"><strong style="color:#2e1e17;">Design Code:</strong> ${esc(doc.designCode)}</div>` : ''}
      ${doc.leadCode ? `<div style="margin-bottom:4px;"><strong style="color:#2e1e17;">CRM Ref:</strong> ${esc(doc.leadCode)}</div>` : ''}
      <div style="color:#6e635b;">${isInvoice ? 'Issued' : 'Requested'}: ${esc(isInvoice ? issuedStr : createdStr)}</div>
    </div>
  </div>

  <div style="display:grid;grid-template-columns:1fr 1fr;gap:24px;margin-top:24px;padding:16px;background:#faf7f2;border:1px solid #e7dfd4;font-family:system-ui,sans-serif;font-size:12.5px;">
    <div>
      <div style="font-size:10px;letter-spacing:0.2em;text-transform:uppercase;color:#85746a;margin-bottom:6px;">Client Details</div>
      <div style="font-weight:600;color:#2e1e17;">${esc(doc.customerName)}</div>
      <div style="color:#4a3830;margin-top:3px;">Tel / WhatsApp: ${esc(doc.customerPhone)}</div>
      <div style="color:#4a3830;margin-top:2px;">Email: ${esc(doc.customerEmail)}</div>
      ${doc.shippingAddress ? `<div style="color:#4a3830;margin-top:4px;">Address: ${esc(doc.shippingAddress)}</div>` : ''}
    </div>
    <div>
      <div style="font-size:10px;letter-spacing:0.2em;text-transform:uppercase;color:#85746a;margin-bottom:6px;">Confirmation &amp; Settlement</div>
      <div><strong>Request Status:</strong> ${esc(doc.status)}</div>
      ${doc.paymentStatus ? `<div style="margin-top:3px;"><strong>Invoice Status:</strong> ${esc(doc.paymentStatus)}</div>` : ''}
      <div style="margin-top:3px;color:#6e635b;">${esc(doc.location)} Bespoke Concierge</div>
    </div>
  </div>

  <table style="width:100%;border-collapse:collapse;margin-top:24px;font-family:system-ui,sans-serif;font-size:13px;">
    <thead>
      <tr style="border-bottom:1.5px solid #2e1e17;text-align:left;font-size:10px;letter-spacing:0.18em;text-transform:uppercase;color:#6e635b;">
        <th style="padding:8px;">Description &amp; Specifications</th>
        <th style="padding:8px;text-align:center;">Qty</th>
        <th style="padding:8px;text-align:right;">Amount</th>
      </tr>
    </thead>
    <tbody>
      ${rowsHtml}
    </tbody>
  </table>

  <div style="margin-top:20px;display:flex;justify-content:flex-end;font-family:system-ui,sans-serif;">
    <div style="min-width:260px;border-top:2px solid #2e1e17;padding-top:10px;text-align:right;">
      <span style="font-size:11px;letter-spacing:0.16em;text-transform:uppercase;color:#6e635b;">${isInvoice ? 'Invoice Total' : 'Estimated Total'}</span>
      <div style="font-family:Georgia,serif;font-size:24px;color:#2e1e17;margin-top:4px;">${esc(doc.totalDisplay)}</div>
    </div>
  </div>

  ${doc.notes ? `<div style="margin-top:22px;padding:14px;border:1px solid #e7dfd4;font-family:system-ui,sans-serif;font-size:12px;color:#4a3830;"><strong>Notes / Tailor Instructions:</strong><br/>${esc(doc.notes)}</div>` : ''}

  <div style="margin-top:28px;border-top:1px solid #e7dfd4;padding-top:14px;font-family:system-ui,sans-serif;font-size:11.5px;line-height:1.6;color:#6e635b;">
    ${
      isInvoice
        ? 'Settlement Instructions: This invoice reflects agreed items confirmed with you by telephone/WhatsApp. Remit payment offline via bank transfer, salon terminal, or cash upon private fitting as instructed by our concierge.'
        : 'Next Step: No online payment has been charged. Our master house specialist will call you to confirm availability, measurements/sizing, and send your official invoice.'
    }
    ${doc.hasPendingPrices ? '<br/>Note: Items listed with pending pricing will be confirmed individually before invoice settlement.' : ''}
  </div>

  <div class="no-print" style="margin-top:26px;text-align:center;">
    <button onclick="window.print()" style="background:#2e1e17;color:#faf7f2;border:none;padding:11px 22px;font-family:system-ui,sans-serif;font-size:11px;letter-spacing:0.2em;text-transform:uppercase;cursor:pointer;">
      Print / Save as PDF
    </button>
  </div>
</body>
</html>`

  win.document.write(html)
  win.document.close()
  return true
}
