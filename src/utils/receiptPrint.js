export function escHtml(v) {
  return String(v ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

export function formatMoney(v) {
  return Number(v || 0).toFixed(2);
}

export function formatTenantLabel(code = '') {
  const raw = String(code || '').trim();
  if (!raw) return '';
  const stripped = raw.replace(/^[a-z0-9]+_/i, '');
  return stripped || raw;
}

export function getKotTokensFromItems(items = []) {
  return Array.from(
    new Set(
      (Array.isArray(items) ? items : [])
        .map((i) => String(i?.day_srno || i?.kot_day_srno || '').trim())
        .filter((s) => s !== '' && s !== '0' && s !== '—')
    )
  );
}

export function buildThermalReceiptHtml({
  order,
  apiBase = '',
  branchDetails = null,
  companyDetails = null,
  clientCode = 'mvinnhotel',
  branch = '',
  customerName = '',
  customerMobile = '',
  prePrint = false,
}) {
  const rawItems = Array.isArray(order?.items)
    ? order.items
    : Array.isArray(order?.cartItems)
      ? order.cartItems
      : Array.isArray(order?.kot_items)
        ? order.kot_items
        : [];

  const gstEnabled =
    String(order?.gst_bill ?? branchDetails?.gst_bill ?? '').toLowerCase() === 'yes';

  const groupedMap = new Map();
  rawItems.forEach((item) => {
    const name = String(item?.item_name || item?.name || 'Item').trim();
    const qty = Number(item?.item_qty ?? item?.qty ?? 1);
    const price = Number(
      gstEnabled
        ? item?.item_taxable_price ?? item?.item_price ?? item?.price ?? 0
        : item?.item_price ?? item?.price ?? 0
    );
    const existing = groupedMap.get(name);
    if (!existing) {
      groupedMap.set(name, {
        item_name: name,
        item_qty: qty,
        price,
        total: Number(item?.total ?? qty * price),
      });
    } else {
      existing.item_qty += qty;
      existing.total += Number(item?.total ?? qty * price);
    }
  });
  const groupedItems = Array.from(groupedMap.values());

  const totalQty = groupedItems.reduce((s, i) => s + Number(i.item_qty || 0), 0);
  const subtotal = Number(
    order?.subtotal ??
      groupedItems.reduce((s, i) => s + Number(i.total || 0), 0)
  );
  const taxableVal = Number(order?.invoice_taxable ?? order?.taxable ?? subtotal);
  const taxVal = Number(
    order?.invoice_tax_amt ?? order?.tax_amount ?? (gstEnabled ? subtotal * 0.05 : 0)
  );
  const discountAmt = Number(order?.discount_amount ?? order?.discount ?? 0);
  const couponAmt = Number(order?.coupon_discount ?? 0);
  const addChargeAmt = Number(
    order?.invoice_additional_charges ?? order?.additional_charge_amount ?? 0
  );
  const addChargePct = Number(
    order?.invoice_additional_per ?? order?.additional_charge ?? 0
  );
  const grandTotal = Number(
    order?.grand_total ?? order?.total ?? subtotal - discountAmt - couponAmt + addChargeAmt
  );
  const received = Number(
    order?.paid_amount ?? order?.cash_received ?? order?.received_amount ?? grandTotal
  );
  const returnAmt = Number(order?.return_amount ?? 0);
  const paymentMode = order?.payment_mode || order?.paymentMode || 'Cash';
  const billRef = order?.bill_reference || '';
  const orderRef = order?.order_ref || order?.orderRef || order?.id || 'N/A';
  const tableName = order?.table_name || order?.tableName || 'TABLE';
  const serviceType = order?.service_type_name || order?.serviceTypeName || '';
  const dateStr = order?.created_at || order?.date || new Date().toLocaleString('en-IN');
  const tokens = getKotTokensFromItems(rawItems).join(', ');

  const uploadBase = apiBase ? apiBase.replace(/[^/]*$/, '') : '';
  const showLogo =
    (String(branchDetails?.show_logo_on_bill) === '1' ||
      branchDetails?.show_logo_on_bill === 1) &&
    branchDetails?.logo_image;
  const showQr =
    (String(branchDetails?.show_qr_on_bill) === '1' ||
      branchDetails?.show_qr_on_bill === 1) &&
    branchDetails?.qr_image;

  const tenantLabel = formatTenantLabel(clientCode);
  const branchName =
    branchDetails?.name || companyDetails?.company_name || branch || tenantLabel || 'RESTAURANT';
  const branchAddr = branchDetails?.address || companyDetails?.address || '';
  const guestName = customerName || order?.customer_name || '';
  const guestMobile = customerMobile || order?.customer_mobile || '';

  return `
    <html>
    <head>
      <style>
        @page { size: 80mm auto; margin: 4mm; }
        body { font-family: 'Courier New', monospace; width: 280px; margin: 0 auto; padding: 5px; color: #000; font-weight: bold; font-size: 15px; }
        .center { text-align: center; }
        table { width: 100%; border-collapse: collapse; margin-top: 8px; font-weight: bold; font-size: 14px; }
        th { border-bottom: 2px solid #000; padding: 4px 0; text-align: left; }
        td { padding: 3px 0; vertical-align: top; }
        .text-right { text-align: right; }
        .text-center { text-align: center; }
        .totals { border-top: 2px solid #000; margin-top: 8px; padding-top: 5px; font-weight: bold; font-size: 14px; }
        .flex-row { display: flex; justify-content: space-between; gap: 8px; margin-bottom: 3px; }
        .footer { margin-top: 12px; text-align: center; font-size: 13px; }
      </style>
    </head>
    <body>
      <div class="center">
        ${
          showLogo
            ? `<img src="${escHtml(uploadBase)}uploads/logo/${escHtml(branchDetails.logo_image)}" alt="Logo" style="display:block; margin:0 auto 6px; max-height:50px; max-width:180px; object-fit:contain;" />`
            : ''
        }
        ${prePrint ? `<div style="font-size: 18px; font-weight: bold;">*** PRE-BILL ***</div>` : ''}
        <div style="font-size: 20px; margin-top: 4px;">${escHtml(branchName)}</div>
        ${branchAddr ? `<div>${escHtml(branchAddr)}</div>` : ''}
        <div>Order: ${escHtml(orderRef)}</div>
        ${tokens ? `<div>KOT Tokens: ${escHtml(tokens)}</div>` : ''}
        <div class="totals" style="text-align: left; margin-top: 8px; font-size: 13px;">
          <div class="flex-row">
            <span>Date: ${escHtml(dateStr)}</span>
            <span>Table: ${escHtml(tableName)}${serviceType ? ` (${escHtml(serviceType)})` : ''}</span>
          </div>
          ${guestName ? `<p style="margin:2px 0;">Name: ${escHtml(guestName)}</p>` : ''}
          ${guestMobile ? `<p style="margin:2px 0;">Mobile: ${escHtml(guestMobile)}</p>` : ''}
        </div>
      </div>

      <table>
        <thead>
          <tr>
            <th>Item</th>
            ${!gstEnabled ? '<th class="text-center">Price</th>' : ''}
            <th class="text-center">Qty</th>
            <th class="text-right">Total</th>
          </tr>
        </thead>
        <tbody>
          ${
            groupedItems.length === 0
              ? `<tr><td colspan="${gstEnabled ? 3 : 4}" style="color:#555;">Summary only</td></tr>`
              : groupedItems
                  .map(
                    (i) => `
            <tr>
              <td>${escHtml(i.item_name)}</td>
              ${!gstEnabled ? `<td class="text-center">${formatMoney(i.price)}</td>` : ''}
              <td class="text-center">${i.item_qty}</td>
              <td class="text-right">${formatMoney(i.total)}</td>
            </tr>`
                  )
                  .join('')
          }
        </tbody>
      </table>

      <div class="totals">
        <div class="flex-row"><span>Total Qty:</span><span>${totalQty}</span></div>
        ${
          gstEnabled
            ? `<div class="flex-row"><span>Taxable:</span><span>${formatMoney(taxableVal)}</span></div><div class="flex-row"><span>Tax:</span><span>${formatMoney(taxVal)}</span></div>`
            : ''
        }
        <div class="flex-row"><span>Subtotal:</span><span>${formatMoney(subtotal)}</span></div>
        ${discountAmt > 0 ? `<div class="flex-row"><span>Discount:</span><span>-${formatMoney(discountAmt)}</span></div>` : ''}
        ${couponAmt > 0 ? `<div class="flex-row"><span>Coupon:</span><span>-${formatMoney(couponAmt)}</span></div>` : ''}
        ${
          addChargeAmt > 0
            ? `<div class="flex-row"><span>Additional Charge${addChargePct ? ` (${addChargePct}%)` : ''}:</span><span>+${formatMoney(addChargeAmt)}</span></div>`
            : ''
        }
        <div class="flex-row" style="font-size: 17px; margin-top: 4px;"><span>Grand Total:</span><span>${formatMoney(grandTotal)}</span></div>
        ${!prePrint && received > 0 ? `<div class="flex-row"><span>Received:</span><span>${formatMoney(received)}</span></div>` : ''}
        ${!prePrint && returnAmt > 0 ? `<div class="flex-row"><span>Return:</span><span>${formatMoney(returnAmt)}</span></div>` : ''}
      </div>

      <div class="footer">
        ${!prePrint ? `<p style="margin:3px 0;">Payment: ${escHtml(paymentMode)}</p>` : ''}
        ${!prePrint && paymentMode !== 'Cash' && billRef ? `<p style="margin:3px 0;"><b>Online Ref No:</b> ${escHtml(billRef)}</p>` : ''}
        ${companyDetails?.terms_and_conditions ? `<p style="margin:3px 0;">${escHtml(companyDetails.terms_and_conditions)}</p>` : ''}
        ${
          showQr
            ? `<img src="${escHtml(uploadBase)}uploads/qr/${escHtml(branchDetails.qr_image)}" alt="QR Code" style="display:block; margin:8px auto; width:110px; height:110px; object-fit:contain;" />`
            : ''
        }
        <p style="margin:6px 0 0;">${prePrint ? '*** ESTIMATE / PRE-BILL ONLY ***' : '✅ Thank you for dining with us!'}</p>
      </div>
    </body>
    </html>`;
}

export function printReceiptViaIframe(htmlContent) {
  if (typeof document === 'undefined') return Promise.resolve();
  return new Promise((resolve) => {
    const iframe = document.createElement('iframe');
    iframe.style.position = 'fixed';
    iframe.style.right = '0';
    iframe.style.bottom = '0';
    iframe.style.width = '0';
    iframe.style.height = '0';
    iframe.style.border = '0';
    document.body.appendChild(iframe);

    const doc = iframe.contentWindow?.document;
    if (!doc) {
      resolve();
      return;
    }
    doc.open();
    doc.write(htmlContent);
    doc.close();

    iframe.onload = () => {
      try {
        iframe.contentWindow.focus();
        iframe.contentWindow.print();
      } catch (e) {
        console.error('Iframe print error:', e);
      }
      setTimeout(() => {
        if (iframe.parentNode) document.body.removeChild(iframe);
      }, 1000);
      setTimeout(resolve, 300);
    };
  });
}

export function triggerRawBtReceipt({
  order,
  branchDetails = null,
  clientCode = 'mvinnhotel',
  branch = '',
  customerName = '',
  customerMobile = '',
}) {
  if (typeof window === 'undefined' || !order) return;
  const items = Array.isArray(order?.items)
    ? order.items
    : Array.isArray(order?.cartItems)
      ? order.cartItems
      : [];
  const sep = '--------------------------------\n';
  const orderRef = order?.order_ref || order?.orderRef || order?.id || 'N/A';
  const tableName = order?.table_name || order?.tableName || 'TABLE';
  const dateStr = order?.created_at || order?.date || new Date().toLocaleString('en-IN');
  const tenantLabel = formatTenantLabel(clientCode);

  let text = `       ${branchDetails?.name || branch || tenantLabel || 'RESTAURANT'}       \n`;
  if (branchDetails?.address) text += `     ${branchDetails.address}\n`;
  text += sep;
  text += `ORDER: ${orderRef}\n`;
  text += `TABLE: ${tableName}\n`;
  text += `DATE:  ${dateStr}\n`;
  if (customerName) text += `NAME:  ${customerName}\n`;
  if (customerMobile) text += `MOBILE: ${customerMobile}\n`;
  text += sep;
  text += `ITEM             QTY    TOTAL   \n`;
  text += sep;
  items.forEach((i) => {
    const nameStr = String(i?.item_name || i?.name || 'Item').padEnd(16, ' ');
    const qtyStr = String(i?.item_qty ?? i?.qty ?? 1).padEnd(6, ' ');
    const totStr = `₹${formatMoney(i?.total ?? Number(i?.item_qty ?? 1) * Number(i?.item_price ?? i?.price ?? 0))}`;
    text += `${nameStr}${qtyStr}${totStr}\n`;
  });
  text += sep;
  text += `GRAND TOTAL: ₹${formatMoney(order?.grand_total ?? order?.total ?? 0)}\n`;
  text += `Payment Mode: ${order?.payment_mode || 'Cash'}\n`;
  text += ` ✅ Thank you for dining with us! \n\n\n`;

  window.location.href = `rawbt:?text=${encodeURIComponent(text)}`;
}