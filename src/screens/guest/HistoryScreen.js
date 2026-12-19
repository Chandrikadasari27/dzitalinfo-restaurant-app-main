import React, { useMemo, useState } from 'react';

function formatCurrency(val) {
  const num = Number(val || 0);
  return `₹${num.toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function parseOrderDate(order) {
  const raw =
    order?.created_at ||
    order?.date ||
    order?.order_date ||
    order?.timestamp ||
    '';
  const d = new Date(raw);
  return Number.isNaN(d.getTime()) ? null : d;
}

function toInputDate(dateObj) {
  if (!dateObj) return '';
  const pad = (n) => String(n).padStart(2, '0');
  return `${dateObj.getFullYear()}-${pad(dateObj.getMonth() + 1)}-${pad(dateObj.getDate())}`;
}

function normalizeStatus(order) {
  const s = String(order?.status || order?.order_status || 'pending')
    .trim()
    .toLowerCase();
  if (['completed', 'paid', 'settled', 'billed'].includes(s)) return 'Completed';
  if (['accepted', 'approved', 'confirmed', 'preparing', 'kot'].includes(s)) {
    return 'Accepted';
  }
  return 'Pending';
}

function getOrderItems(order) {
  if (Array.isArray(order?.items)) return order.items;
  if (Array.isArray(order?.cartItems)) return order.cartItems;
  return [];
}

function getOrderTotal(order) {
  if (order?.total != null) return Number(order.total) || 0;
  if (order?.grand_total != null) return Number(order.grand_total) || 0;
  return getOrderItems(order).reduce((sum, item) => {
    const qty = Number(item.item_qty ?? item.qty ?? 1);
    const price = Number(item.item_price ?? item.price ?? 0);
    return sum + qty * price;
  }, 0);
}

function escapeCsv(val) {
  const str = String(val ?? '');
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export default function HistoryOrdersSection({
  orders = [],
  pendingReceipt = null,
  clientCode = 'mpdggnaz_mvinnhotel',
  branch = '',
  customerName = '',
  customerMobile = '',
  onRefresh,
  isRefreshing = false,
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [invoiceOrder, setInvoiceOrder] = useState(null);

  const activePending = useMemo(() => {
    if (pendingReceipt) return pendingReceipt;
    return (
      orders.find((o) => normalizeStatus(o) === 'Pending') || null
    );
  }, [pendingReceipt, orders]);

  const filteredOrders = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const fromTime = fromDate ? new Date(`${fromDate}T00:00:00`).getTime() : null;
    const toTime = toDate ? new Date(`${toDate}T23:59:59.999`).getTime() : null;

    return orders.filter((order) => {
      const status = normalizeStatus(order);
      if (statusFilter !== 'ALL' && status !== statusFilter) return false;

      const d = parseOrderDate(order);
      if (fromTime !== null && (!d || d.getTime() < fromTime)) return false;
      if (toTime !== null && (!d || d.getTime() > toTime)) return false;

      if (!q) return true;
      const ref = String(order?.order_ref || order?.orderRef || order?.id || '').toLowerCase();
      const table = String(order?.table_name || order?.tableName || '').toLowerCase();
      const itemsText = getOrderItems(order)
        .map((i) => String(i.item_name || i.name || ''))
        .join(' ')
        .toLowerCase();

      return (
        ref.includes(q) ||
        table.includes(q) ||
        status.toLowerCase().includes(q) ||
        itemsText.includes(q)
      );
    });
  }, [orders, searchQuery, fromDate, toDate, statusFilter]);

  function handleExportCsv() {
    const headers = [
      'Order Ref',
      'Date',
      'Status',
      'Table',
      'Items',
      'Total',
      'Client Code',
    ];
    const rows = filteredOrders.map((order) => {
      const d = parseOrderDate(order);
      const dateStr = d ? d.toLocaleString('en-IN') : String(order?.created_at || '');
      const itemsStr = getOrderItems(order)
        .map((i) => `${i.item_name || i.name || 'Item'} x${i.item_qty ?? i.qty ?? 1}`)
        .join('; ');
      return [
        order?.order_ref || order?.orderRef || order?.id || '',
        dateStr,
        normalizeStatus(order),
        order?.table_name || order?.tableName || '',
        itemsStr,
        getOrderTotal(order).toFixed(2),
        order?.client_code || clientCode,
      ]
        .map(escapeCsv)
        .join(',');
    });

    const csvContent = [headers.map(escapeCsv).join(','), ...rows].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `orders_${clientCode}_${toInputDate(new Date())}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }

  function openInvoice(order) {
    setInvoiceOrder(order);
  }

  function triggerPrint() {
    window.print();
  }

  function handleExportPdfSummary() {
    const rowsHtml = filteredOrders
      .map((order) => {
        const d = parseOrderDate(order);
        const dateStr = d ? d.toLocaleString('en-IN') : '-';
        const ref = order?.order_ref || order?.orderRef || order?.id || '-';
        const status = normalizeStatus(order);
        const items = getOrderItems(order)
          .map((i) => `${i.item_name || i.name || 'Item'} (x${i.item_qty ?? i.qty ?? 1})`)
          .join(', ');
        return `<tr>
          <td>${ref}</td>
          <td>${dateStr}</td>
          <td>${status}</td>
          <td>${items || '-'}</td>
          <td style="text-align:right;">${formatCurrency(getOrderTotal(order))}</td>
        </tr>`;
      })
      .join('');

    const printWin = window.open('', '_blank', 'width=900,height=700');
    if (!printWin) return;
    printWin.document.write(`
      <html>
        <head>
          <title>Orders Report - ${clientCode}</title>
          <style>
            body { font-family: Arial, sans-serif; padding: 24px; color: #111; }
            h2 { margin: 0 0 6px; }
            p { margin: 0 0 16px; color: #555; font-size: 13px; }
            table { width: 100%; border-collapse: collapse; font-size: 13px; }
            th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
            th { background: #f5f5f5; }
          </style>
        </head>
        <body>
          <h2>Orders Statement</h2>
          <p>Client: ${clientCode} ${branch ? `| Branch: ${branch}` : ''} | Range: ${fromDate || 'Start'} to ${toDate || 'Now'}</p>
          <table>
            <thead>
              <tr>
                <th>Order Ref</th>
                <th>Date</th>
                <th>Status</th>
                <th>Details</th>
                <th style="text-align:right;">Total</th>
              </tr>
            </thead>
            <tbody>${rowsHtml}</tbody>
          </table>
        </body>
      </html>
    `);
    printWin.document.close();
    printWin.focus();
    printWin.print();
  }

  const invoiceItems = invoiceOrder ? getOrderItems(invoiceOrder) : [];
  const invoiceSubtotal = invoiceOrder ? getOrderTotal(invoiceOrder) : 0;
  const invoiceTax = Number((invoiceSubtotal * 0.05).toFixed(2));
  const invoiceGrandTotal = invoiceSubtotal + invoiceTax;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* Step 5: Pending Receipt Card + Refresh */}
      <div
        style={{
          border: '1px solid #f0b47a',
          background: '#fff8f2',
          borderRadius: 12,
          padding: 16,
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
          <div>
            <strong>Pending Receipt</strong>
            <div style={{ fontSize: 12, color: '#666' }}>
              {activePending
                ? `Ref: ${activePending.order_ref || activePending.orderRef || activePending.id || 'N/A'} • Status: ${normalizeStatus(activePending)}`
                : 'No pending receipt right now'}
            </div>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            {activePending && (
              <button
                type="button"
                onClick={() => openInvoice(activePending)}
                style={{ padding: '6px 12px', cursor: 'pointer' }}
              >
                Print Invoice
              </button>
            )}
            <button
              type="button"
              onClick={() => onRefresh && onRefresh()}
              disabled={isRefreshing}
              style={{ padding: '6px 12px', cursor: 'pointer' }}
            >
              {isRefreshing ? 'Refreshing...' : 'Refresh'}
            </button>
          </div>
        </div>

        {activePending && (
          <div style={{ marginTop: 10, fontSize: 13 }}>
            <div>
              <strong>Date:</strong>{' '}
              {parseOrderDate(activePending)?.toLocaleString('en-IN') ||
                activePending.created_at ||
                'Just now'}
            </div>
            <div>
              <strong>Total:</strong> {formatCurrency(getOrderTotal(activePending))}
            </div>
          </div>
        )}
      </div>

      {/* Step 6: Filters + CSV / PDF Exports */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: 10,
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search ref, item, table..."
            style={{ padding: '6px 10px' }}
          />
          <label style={{ fontSize: 12 }}>
            From{' '}
            <input
              type="date"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
            />
          </label>
          <label style={{ fontSize: 12 }}>
            To{' '}
            <input
              type="date"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
            />
          </label>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            style={{ padding: '6px 8px' }}
          >
            <option value="ALL">All Statuses</option>
            <option value="Pending">Pending</option>
            <option value="Accepted">Accepted</option>
            <option value="Completed">Completed</option>
          </select>
        </div>

        <div style={{ display: 'flex', gap: 8 }}>
          <button type="button" onClick={handleExportCsv} style={{ padding: '6px 12px', cursor: 'pointer' }}>
            Export CSV/Excel
          </button>
          <button type="button" onClick={handleExportPdfSummary} style={{ padding: '6px 12px', cursor: 'pointer' }}>
            Export PDF
          </button>
        </div>
      </div>

      {/* Orders List + Step 7 Print Invoice */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {filteredOrders.length === 0 ? (
          <div style={{ padding: 16, border: '1px solid #e5e7eb', borderRadius: 8 }}>
            No orders match the current filter.
          </div>
        ) : (
          filteredOrders.map((order, idx) => {
            const status = normalizeStatus(order);
            const ref = order?.order_ref || order?.orderRef || order?.id || `ORD-${idx + 1}`;
            const dateObj = parseOrderDate(order);
            const items = getOrderItems(order);

            return (
              <div
                key={ref + idx}
                style={{
                  border: '1px solid #e5e7eb',
                  borderRadius: 10,
                  padding: 14,
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'flex-start',
                  gap: 12,
                }}
              >
                <div>
                  <div style={{ fontWeight: 600 }}>
                    #{ref} — <span style={{ color: '#c25900' }}>{status}</span>
                  </div>
                  <div style={{ fontSize: 12, color: '#666' }}>
                    Date: {dateObj ? dateObj.toLocaleString('en-IN') : order?.created_at || 'N/A'}
                    {order?.table_name ? ` • Table: ${order.table_name}` : ''}
                  </div>
                  {items.length > 0 && (
                    <div style={{ fontSize: 13, marginTop: 6 }}>
                      {items
                        .map((i) => `${i.item_name || i.name || 'Item'} × ${i.item_qty ?? i.qty ?? 1}`)
                        .join(', ')}
                    </div>
                  )}
                  <div style={{ fontWeight: 600, marginTop: 6 }}>
                    Total: {formatCurrency(getOrderTotal(order))}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => openInvoice(order)}
                  style={{ padding: '6px 12px', cursor: 'pointer' }}
                >
                  {status === 'Pending' ? 'Preview / Print Invoice' : 'Print Bill'}
                </button>
              </div>
            );
          })
        )}
      </div>

      {/* Invoice Print Modal (opens for Pending, Accepted, or Completed) */}
      {invoiceOrder && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.45)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 16,
            zIndex: 999,
          }}
        >
          <div
            style={{
              background: '#fff',
              color: '#111',
              borderRadius: 12,
              padding: 24,
              width: '100%',
              maxWidth: 480,
            }}
          >
            <h3 style={{ marginTop: 0 }}>
              Invoice ({normalizeStatus(invoiceOrder)})
            </h3>
            <div style={{ fontSize: 13, color: '#444', marginBottom: 12 }}>
              <div>Order Ref: {invoiceOrder.order_ref || invoiceOrder.orderRef || invoiceOrder.id || 'N/A'}</div>
              <div>
                Date:{' '}
                {parseOrderDate(invoiceOrder)?.toLocaleString('en-IN') ||
                  invoiceOrder.created_at ||
                  'N/A'}
              </div>
              <div>Client Code: {invoiceOrder.client_code || clientCode}</div>
              {branch && <div>Branch: {branch}</div>}
              {(customerName || customerMobile) && (
                <div>
                  Guest: {customerName || 'Guest'} {customerMobile ? `(${customerMobile})` : ''}
                </div>
              )}
            </div>

            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13, marginBottom: 12 }}>
              <thead>
                <tr>
                  <th style={{ textAlign: 'left', borderBottom: '1px solid #ddd', padding: 6 }}>Item</th>
                  <th style={{ textAlign: 'center', borderBottom: '1px solid #ddd', padding: 6 }}>Qty</th>
                  <th style={{ textAlign: 'right', borderBottom: '1px solid #ddd', padding: 6 }}>Amount</th>
                </tr>
              </thead>
              <tbody>
                {invoiceItems.length === 0 ? (
                  <tr>
                    <td colSpan={3} style={{ padding: 8, color: '#666' }}>
                      Order summary item details not returned by backend.
                    </td>
                  </tr>
                ) : (
                  invoiceItems.map((item, idx) => {
                    const qty = Number(item.item_qty ?? item.qty ?? 1);
                    const price = Number(item.item_price ?? item.price ?? 0);
                    return (
                      <tr key={idx}>
                        <td style={{ padding: 6 }}>{item.item_name || item.name || 'Item'}</td>
                        <td style={{ textAlign: 'center', padding: 6 }}>{qty}</td>
                        <td style={{ textAlign: 'right', padding: 6 }}>{formatCurrency(qty * price)}</td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>

            <div style={{ fontSize: 13, borderTop: '1px solid #ddd', paddingTop: 10 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Subtotal</span>
                <span>{formatCurrency(invoiceSubtotal)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Tax (5%)</span>
                <span>{formatCurrency(invoiceTax)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700, marginTop: 6 }}>
                <span>Grand Total</span>
                <span>{formatCurrency(invoiceGrandTotal)}</span>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 18 }}>
              <button type="button" onClick={() => setInvoiceOrder(null)} style={{ padding: '6px 12px' }}>
                Close
              </button>
              <button type="button" onClick={triggerPrint} style={{ padding: '6px 12px' }}>
                Print Invoice
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}