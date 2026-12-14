/**
 * Google Apps Script — Copy-paste into Extensions -> Apps Script of your Google Sheet.
 *
 * After pasting:
 *  1. Optional: Set a secret below (matching GOOGLE_SHEETS_SECRET in .env.local / Vercel) or leave ''
 *  2. Click Deploy -> New deployment -> Web app
 *  3. Execute as: Me | Who has access: Anyone
 *  4. Authorize once and copy the /exec Web App URL into GOOGLE_SHEETS_WEBHOOK_URL
 */

const SHARED_SECRET = '';

const SHEET_HEADERS = {
  Collection_Requests: [
    'id',
    'requestId',
    'leadCode',
    'createdAt',
    'updatedAt',
    'customerName',
    'customerPhone',
    'customerEmail',
    'location',
    'shippingAddress',
    'itemsSummary',
    'itemsJson',
    'discountCode',
    'subtotalAmount',
    'totalAmount',
    'currency',
    'paymentStatus',
    'refundStatus',
    'invoiceNumber',
    'invoiceIssuedAt',
    'orderSource',
    'sourcePage',
    'utmSource',
    'utmMedium',
    'utmCampaign',
    'notes',
  ],
  Custom_Suit_Requests: [
    'id',
    'requestId',
    'designCode',
    'leadCode',
    'createdAt',
    'updatedAt',
    'orderType',
    'fitMethod',
    'location',
    'customerName',
    'customerPhone',
    'customerEmail',
    'summary',
    'designJson',
    'totalInr',
    'totalAed',
    'currency',
    'status',
    'verifiedPaymentStatus',
    'invoiceNumber',
    'invoiceIssuedAt',
    'notes',
  ],
  Leads: [
    'id',
    'leadCode',
    'createdAt',
    'updatedAt',
    'name',
    'phone',
    'email',
    'location',
    'service',
    'preferredDate',
    'message',
    'source',
    'sourcePage',
    'productSlug',
    'productName',
    'designCode',
    'utmSource',
    'utmMedium',
    'utmCampaign',
    'utmContent',
    'utmTerm',
    'referrer',
    'status',
    'internalNotes',
    'consultationOutcome',
    'verifiedSaleAmount',
    'verifiedPaymentStatus',
  ],
  Saved_Designs: [
    'id',
    'designCode',
    'createdAt',
    'updatedAt',
    'title',
    'priceInr',
    'priceAed',
    'clientName',
    'clientEmail',
    'clientPhone',
    'designJson',
  ],
};

function getOrCreateSheet(tabName) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(tabName);
  const expectedHeaders = SHEET_HEADERS[tabName] || [];
  if (!sheet) {
    sheet = ss.insertSheet(tabName);
    if (expectedHeaders.length > 0) {
      sheet.getRange(1, 1, 1, expectedHeaders.length).setValues([expectedHeaders]);
      sheet.getRange(1, 1, 1, expectedHeaders.length).setFontWeight('bold');
      sheet.setFrozenRows(1);
    }
  } else if (sheet.getLastRow() === 0 && expectedHeaders.length > 0) {
    sheet.getRange(1, 1, 1, expectedHeaders.length).setValues([expectedHeaders]);
    sheet.getRange(1, 1, 1, expectedHeaders.length).setFontWeight('bold');
    sheet.setFrozenRows(1);
  }
  return sheet;
}

function getHeaders(sheet) {
  const lastCol = Math.max(1, sheet.getLastColumn());
  return sheet.getRange(1, 1, 1, lastCol).getValues()[0].map(String);
}

function ensureColumn(sheet, colName) {
  const headers = getHeaders(sheet);
  let idx = headers.indexOf(colName);
  if (idx === -1) {
    idx = headers.length;
    sheet.getRange(1, idx + 1).setValue(colName).setFontWeight('bold');
  }
  return idx;
}

function jsonOut(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(
    ContentService.MimeType.JSON
  );
}

function doGet(e) {
  const params = (e && e.parameter) || {};
  if (SHARED_SECRET && params.secret !== SHARED_SECRET) {
    return jsonOut({ ok: false, error: 'Unauthorized' });
  }

  const action = params.action || 'read';
  const sheetName = params.sheet || 'Collection_Requests';
  if (action !== 'read') {
    return jsonOut({ ok: false, error: 'Unsupported action' });
  }

  const sheet = getOrCreateSheet(sheetName);
  const values = sheet.getDataRange().getValues();
  if (values.length <= 1) {
    return jsonOut({ ok: true, rows: [] });
  }

  const headers = values[0].map(String);
  const rows = [];
  for (let r = values.length - 1; r >= 1; r--) {
    const obj = {};
    for (let c = 0; c < headers.length; c++) {
      obj[headers[c]] = values[r][c];
    }
    rows.push(obj);
  }
  return jsonOut({ ok: true, rows: rows });
}

function doPost(e) {
  let body = {};
  try {
    body = JSON.parse((e && e.postData && e.postData.contents) || '{}');
  } catch (err) {
    return jsonOut({ ok: false, error: 'Invalid JSON body' });
  }

  if (SHARED_SECRET && body.secret !== SHARED_SECRET) {
    return jsonOut({ ok: false, error: 'Unauthorized' });
  }

  const sheetName = String(body.sheet || 'Collection_Requests');
  const sheet = getOrCreateSheet(sheetName);
  const action = String(body.action || 'append');

  if (action === 'append') {
    const rowObj = body.row || {};
    Object.keys(rowObj).forEach(function (k) {
      ensureColumn(sheet, k);
    });
    const headers = getHeaders(sheet);
    const values = headers.map(function (h) {
      const v = rowObj[h];
      return v === null || v === undefined ? '' : v;
    });
    sheet.appendRow(values);
    return jsonOut({ ok: true, rowNumber: sheet.getLastRow() });
  }

  if (action === 'update') {
    const keyColumn = String(body.keyColumn || 'requestId');
    const keyValue = String(body.keyValue || '');
    const updates = body.updates || {};
    if (!keyValue) {
      return jsonOut({ ok: false, error: 'Missing keyValue' });
    }

    const data = sheet.getDataRange().getValues();
    if (data.length <= 1) {
      return jsonOut({ ok: false, error: 'Row not found' });
    }

    const headers = data[0].map(String);
    const keyIdx = headers.indexOf(keyColumn);
    if (keyIdx === -1) {
      return jsonOut({ ok: false, error: 'Key column not found' });
    }

    let targetRow = -1;
    for (let r = 1; r < data.length; r++) {
      if (String(data[r][keyIdx]) === keyValue) {
        targetRow = r + 1; // 1-indexed
        break;
      }
    }
    if (targetRow === -1) {
      return jsonOut({ ok: false, error: 'Matching row not found' });
    }

    Object.keys(updates).forEach(function (k) {
      const cIdx = ensureColumn(sheet, k);
      const val = updates[k];
      sheet.getRange(targetRow, cIdx + 1).setValue(val === null || val === undefined ? '' : val);
    });

    return jsonOut({ ok: true, updatedRow: targetRow });
  }

  return jsonOut({ ok: false, error: 'Unknown action' });
}
