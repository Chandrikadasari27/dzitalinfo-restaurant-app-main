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

function statusBadgeStyle(status) {
  if (status === 'Completed') {
    return {
      background: '#ecfdf3',
      color: '#067647',
      border: '1px solid #abefc6',
    };
  }
  if (status === 'Accepted') {
    return {
      background: '#eff8ff',
      color: '#175cd3',
      border: '1px solid #b2ddff',
    };
  }
  return {
    background: '#fff7ed',
    color: '#c2410c',
    border: '1px solid #fed7aa',
  };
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
  const [exportNotice, setExportNotice] = useState('');

  const activePending = useMemo(() => {
    if (pendingReceipt) return pendingReceipt;
    return orders.find((o) => normalizeStatus(o) === 'Pending') || null;
  }, [pendingReceipt, orders]);

  const summary = useMemo(() => {
    const totalCount = orders.length;
    const pendingCount = orders.filter((o) => normalizeStatus(o) === 'Pending').length;
    const settledCount = orders.filter((o) => {
      const st = normalizeStatus(o);
      return st === 'Accepted' || st === 'Completed';
    }).length;
    const totalSpend = orders.reduce((sum, o) => sum + getOrderTotal(o), 0);
    return { totalCount, pendingCount, settledCount, totalSpend };
  }, [orders]);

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
    if (typeof document === 'undefined') return;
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
    setExportNotice('');
  }

  function handleExportPdfSummary() {
    if (typeof window === 'undefined') return;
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
    if (!printWin) {
      setExportNotice('Pop-up blocked. Allow pop-ups to export PDF.');
      return;
    }
    setExportNotice('');
    printWin.document.write(`
      <html>
        <head>
          <title>Orders Report - ${clientCode}</title>
          <style>
            body { font-family: Arial, sans-serif; padding: 24px; color: #111827; }
            h2 { margin: 0 0 6px; color: #ea580c; }
            p { margin: 0 0 16px; color: #4b5563; font-size: 13px; }
            table { width: 100%; border-collapse: collapse; font-size: 13px; }
            th, td { border: 1px solid #e5e7eb; padding: 8px; text-align: left; }
            th { background: #fff7ed; color: #9a3412; }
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

  function triggerPrint() {
    if (typeof window !== 'undefined') {
      window.print();
    }
  }

  const invoiceItems = invoiceOrder ? getOrderItems(invoiceOrder) : [];
  const invoiceSubtotal = invoiceOrder ? getOrderTotal(invoiceOrder) : 0;
  const invoiceTax = Number((invoiceSubtotal * 0.05).toFixed(2));
  const invoiceGrandTotal = invoiceSubtotal + invoiceTax;

  const cardStyle = {
    background: '#ffffff',
    border: '1px solid #e5e7eb',
    borderRadius: 14,
    padding: 16,
    boxShadow: '0 1px 2px rgba(15, 23, 42, 0.04)',
  };

  const primaryBtnStyle = {
    background: '#ea580c',
    color: '#ffffff',
    border: '1px solid #ea580c',
    borderRadius: 8,
    padding: '8px 14px',
    fontSize: 13,
    fontWeight: 600,
    cursor: 'pointer',
  };

  const secondaryBtnStyle = {
    background: '#ffffff',
    color: '#1f2937',
    border: '1px solid #d1d5db',
    borderRadius: 8,
    padding: '8px 14px',
    fontSize: 13,
    fontWeight: 500,
    cursor: 'pointer',
  };

  const inputStyle = {
    background: '#ffffff',
    color: '#111827',
    border: '1px solid #d1d5db',
    borderRadius: 8,
    padding: '8px 12px',
    fontSize: 13,
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* Summary Strip */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
          gap: 12,
        }}
      >
        <div style={cardStyle}>
          <div style={{ fontSize: 12, color: '#6b7280' }}>Total Orders</div>
          <div style={{ fontSize: 20, fontWeight: 700, color: '#111827', marginTop: 4 }}>
            {summary.totalCount}
          </div>
        </div>
        <div style={cardStyle}>
          <div style={{ fontSize: 12, color: '#6b7280' }}>Pending</div>
          <div style={{ fontSize: 20, fontWeight: 700, color: '#ea580c', marginTop: 4 }}>
            {summary.pendingCount}
          </div>
        </div>
        <div style={cardStyle}>
          <div style={{ fontSize: 12, color: '#6b7280' }}>Accepted / Completed</div>
          <div style={{ fontSize: 20, fontWeight: 700, color: '#111827', marginTop: 4 }}>
            {summary.settledCount}
          </div>
        </div>
        <div style={cardStyle}>
          <div style={{ fontSize: 12, color: '#6b7280' }}>Total Volume</div>
          <div style={{ fontSize: 20, fontWeight: 700, color: '#111827', marginTop: 4 }}>
            {formatCurrency(summary.totalSpend)}
          </div>
        </div>
      </div>

      {/* Step 5: Pending Receipt Card + Refresh */}
      <div
        style={{
          background: '#fffaf5',
          border: '1px solid #fdba74',
          borderRadius: 14,
          padding: 18,
          boxShadow: '0 1px 2px rgba(234, 88, 12, 0.06)',
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 12,
          }}
        >
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ fontSize: 16, fontWeight: 700, color: '#111827' }}>
                Pending Receipt
              </span>
              {activePending && (
                <span
                  style={{
                    ...statusBadgeStyle(normalizeStatus(activePending)),
                    borderRadius: 999,
                    padding: '2px 10px',
                    fontSize: 11,
                    fontWeight: 600,
                  }}
                >
                  {normalizeStatus(activePending)}
                </span>
              )}
            </div>
            <div style={{ fontSize: 13, color: '#4b5563', marginTop: 4 }}>
              {activePending
                ? `Ref: ${activePending.order_ref || activePending.orderRef || activePending.id || 'N/A'}`
                : 'No pending receipt right now'}
            </div>
          </div>

          <div style={{ display: 'flex', gap: 8 }}>
            {activePending && (
              <button
                type="button"
                onClick={() => setInvoiceOrder(activePending)}
                style={primaryBtnStyle}
              >
                Print Invoice
              </button>
            )}
            <button
              type="button"
              onClick={() => onRefresh && onRefresh()}
              disabled={isRefreshing}
              style={{
                ...secondaryBtnStyle,
                opacity: isRefreshing ? 0.7 : 1,
              }}
            >
              {isRefreshing ? 'Refreshing...' : 'Refresh'}
            </button>
          </div>
        </div>

        {activePending && (
          <div
            style={{
              marginTop: 12,
              paddingTop: 12,
              borderTop: '1px dashed #fed7aa',
              display: 'flex',
              flexWrap: 'wrap',
              gap: 20,
              fontSize: 13,
              color: '#374151',
            }}
          >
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
      <div style={cardStyle}>
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: 10,
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search ref, item, table..."
              style={{ ...inputStyle, minWidth: 200 }}
            />
            <label style={{ fontSize: 12, color: '#4b5563', display: 'flex', alignItems: 'center', gap: 6 }}>
              From
              <input
                type="date"
                value={fromDate}
                onChange={(e) => setFromDate(e.target.value)}
                style={inputStyle}
              />
            </label>
            <label style={{ fontSize: 12, color: '#4b5563', display: 'flex', alignItems: 'center', gap: 6 }}>
              To
              <input
                type="date"
                value={toDate}
                onChange={(e) => setToDate(e.target.value)}
                style={inputStyle}
              />
            </label>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              style={inputStyle}
            >
              <option value="ALL">All Statuses</option>
              <option value="Pending">Pending</option>
              <option value="Accepted">Accepted</option>
              <option value="Completed">Completed</option>
            </select>
          </div>

          <div style={{ display: 'flex', gap: 8 }}>
            <button type="button" onClick={handleExportCsv} style={secondaryBtnStyle}>
              Export CSV/Excel
            </button>
            <button type="button" onClick={handleExportPdfSummary} style={secondaryBtnStyle}>
              Export PDF
            </button>
          </div>
        </div>

        {exportNotice && (
          <div style={{ fontSize: 12, color: '#b45309', marginTop: 10 }}>
            {exportNotice}
          </div>
        )}
      </div>

      {/* Orders List + Step 7 Print Invoice */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {filteredOrders.length === 0 ? (
          <div style={{ ...cardStyle, color: '#6b7280', fontSize: 14 }}>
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
                key={`${ref}-${idx}`}
                style={{
                  ...cardStyle,
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: 12,
                }}
              >
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span style={{ fontWeight: 700, color: '#111827' }}>#{ref}</span>
                    <span
                      style={{
                        ...statusBadgeStyle(status),
                        borderRadius: 999,
                        padding: '2px 10px',
                        fontSize: 11,
                        fontWeight: 600,
                      }}
                    >
                      {status}
                    </span>
                  </div>
                  <div style={{ fontSize: 12, color: '#6b7280', marginTop: 4 }}>
                    Date: {dateObj ? dateObj.toLocaleString('en-IN') : order?.created_at || 'N/A'}
                    {order?.table_name ? ` • Table: ${order.table_name}` : ''}
                  </div>
                  {items.length > 0 && (
                    <div style={{ fontSize: 13, color: '#374151', marginTop: 6 }}>
                      {items
                        .map(
                          (i) =>
                            `${i.item_name || i.name || 'Item'} × ${i.item_qty ?? i.qty ?? 1}`
                        )
                        .join(', ')}
                    </div>
                  )}
                  <div style={{ fontWeight: 700, color: '#111827', marginTop: 6 }}>
                    Total: {formatCurrency(getOrderTotal(order))}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setInvoiceOrder(order)}
                  style={status === 'Pending' ? secondaryBtnStyle : primaryBtnStyle}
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
            background: 'rgba(17, 24, 39, 0.55)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 16,
            zIndex: 999,
          }}
        >
          <div
            style={{
              background: '#ffffff',
              color: '#111827',
              borderRadius: 14,
              padding: 24,
              width: '100%',
              maxWidth: 480,
              boxShadow: '0 20px 40px rgba(0, 0, 0, 0.2)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ margin: 0, color: '#ea580c' }}>Invoice</h3>
              <span
                style={{
                  ...statusBadgeStyle(normalizeStatus(invoiceOrder)),
                  borderRadius: 999,
                  padding: '2px 10px',
                  fontSize: 11,
                  fontWeight: 600,
                }}
              >
                {normalizeStatus(invoiceOrder)}
              </span>
            </div>

            <div style={{ fontSize: 13, color: '#4b5563', margin: '12px 0' }}>
              <div>
                Order Ref:{' '}
                <strong>
                  {invoiceOrder.order_ref || invoiceOrder.orderRef || invoiceOrder.id || 'N/A'}
                </strong>
              </div>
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
                  Guest: {customerName || 'Guest'}{' '}
                  {customerMobile ? `(${customerMobile})` : ''}
                </div>
              )}
            </div>

            <table
              style={{
                width: '100%',
                borderCollapse: 'collapse',
                fontSize: 13,
                marginBottom: 12,
              }}
            >
              <thead>
                <tr>
                  <th style={{ textAlign: 'left', borderBottom: '1px solid #e5e7eb', padding: 6 }}>
                    Item
                  </th>
                  <th style={{ textAlign: 'center', borderBottom: '1px solid #e5e7eb', padding: 6 }}>
                    Qty
                  </th>
                  <th style={{ textAlign: 'right', borderBottom: '1px solid #e5e7eb', padding: 6 }}>
                    Amount
                  </th>
                </tr>
              </thead>
              <tbody>
                {invoiceItems.length === 0 ? (
                  <tr>
                    <td colSpan={3} style={{ padding: 10, color: '#6b7280' }}>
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
                        <td style={{ textAlign: 'right', padding: 6 }}>
                          {formatCurrency(qty * price)}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>

            <div style={{ fontSize: 13, borderTop: '1px solid #e5e7eb', paddingTop: 10 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Subtotal</span>
                <span>{formatCurrency(invoiceSubtotal)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 4 }}>
                <span>Tax (5%)</span>
                <span>{formatCurrency(invoiceTax)}</span>
              </div>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontWeight: 700,
                  fontSize: 15,
                  color: '#111827',
                  marginTop: 8,
                }}
              >
                <span>Grand Total</span>
                <span>{formatCurrency(invoiceGrandTotal)}</span>
              </div>
            </div>

            <div
              style={{
                display: 'flex',
                justifyContent: 'flex-end',
                gap: 8,
                marginTop: 18,
              }}
            >
              <button type="button" onClick={() => setInvoiceOrder(null)} style={secondaryBtnStyle}>
                Close
              </button>
              <button type="button" onClick={triggerPrint} style={primaryBtnStyle}>
                Print Invoice
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}