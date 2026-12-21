import React, { useEffect, useMemo, useState } from 'react';
import {
  buildThermalReceiptHtml,
  printReceiptViaIframe,
  triggerRawBtReceipt,
} from '../utils/receiptPrint';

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

function getOrderRef(order) {
  return order?.order_ref || order?.orderRef || order?.id || '';
}

function normalizeStatus(order) {
  const kotStatus = String(order?.kot_status ?? '').trim();
  const cancelApprovalStatus = String(
    order?.cancel_approval_status ??
      order?.cancelApprovalStatus ??
      order?.cancel_status ??
      '0'
  ).trim();

  if (kotStatus === '1' && cancelApprovalStatus === '0') {
    return 'Completed';
  }

  return 'Pending';
}

function getDisplayStatusLabel(order) {
  return normalizeStatus(order) === 'Completed' ? 'Successful' : 'Pending';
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

function escapeHtml(val) {
  return String(val ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function injectStatusIntoReceiptHtml(html, order) {
  const label = getDisplayStatusLabel(order);
  const isSuccess = normalizeStatus(order) === 'Completed';
  const txn =
    order?.transaction_number ||
    order?.transactionNumber ||
    order?.bill_no ||
    '';

  const badgeBg = isSuccess ? '#ecfdf3' : '#fff7ed';
  const badgeColor = isSuccess ? '#067647' : '#c2410c';
  const badgeBorder = isSuccess ? '#abefc6' : '#fed7aa';

  const banner = `
    <div style="margin:8px 0 10px;padding:6px 8px;border-radius:6px;background:${badgeBg};color:${badgeColor};border:1px solid ${badgeBorder};font-family:monospace,sans-serif;font-size:12px;text-align:center;">
      <strong>ORDER STATUS: ${escapeHtml(label.toUpperCase())}</strong>
      ${txn ? `<div style="font-size:10px;margin-top:2px;">Txn: ${escapeHtml(txn)}</div>` : ''}
    </div>
  `;

  if (/<body[^>]*>/i.test(html)) {
    return html.replace(/(<body[^>]*>)/i, `$1${banner}`);
  }
  return `${banner}${html}`;
}

function statusBadgeStyle(status, isDark) {
  if (status === 'Completed') {
    return isDark
      ? {
          background: 'rgba(74, 222, 128, 0.16)',
          color: '#4ADE80',
          border: '1px solid rgba(74, 222, 128, 0.35)',
        }
      : {
          background: '#ecfdf3',
          color: '#067647',
          border: '1px solid #abefc6',
        };
  }
  return isDark
    ? {
        background: 'rgba(249, 115, 22, 0.18)',
        color: '#FDBA74',
        border: '1px solid rgba(249, 115, 22, 0.4)',
      }
    : {
        background: '#fff7ed',
        color: '#c2410c',
        border: '1px solid #fed7aa',
      };
}

function useResolvedDark(themeMode, isDarkProp) {
  const [systemDark, setSystemDark] = useState(() => {
    if (typeof window === 'undefined') return false;
    const attrDark =
      document?.documentElement?.getAttribute('data-theme') === 'dark';
    const mediaDark = window.matchMedia?.(
      '(prefers-color-scheme: dark)'
    ).matches;
    return Boolean(attrDark || mediaDark);
  });

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const update = () => {
      const attrDark =
        document?.documentElement?.getAttribute('data-theme') === 'dark';
      setSystemDark(Boolean(attrDark || mq.matches));
    };
    update();
    mq.addEventListener?.('change', update);
    const obs =
      typeof MutationObserver !== 'undefined'
        ? new MutationObserver(update)
        : null;
    obs?.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme', 'class'],
    });
    return () => {
      mq.removeEventListener?.('change', update);
      obs?.disconnect();
    };
  }, []);

  if (typeof isDarkProp === 'boolean') return isDarkProp;
  if (themeMode === 'dark') return true;
  if (themeMode === 'light') return false;
  return systemDark;
}

export default function HistoryOrdersSection({
  orders = [],
  pendingReceipt = null,
  showPendingAfterCheckout = false,
  themeMode,
  isDark: isDarkProp,
  clientCode = 'mpdggnaz_mvinnhotel',
  branch = '',
  customerName = '',
  customerMobile = '',
  apiBase = '',
  branchDetails = null,
  companyDetails = null,
  onRefresh,
  isRefreshing = false,
}) {
  const resolvedIsDark = useResolvedDark(themeMode, isDarkProp);
  const [searchQuery, setSearchQuery] = useState('');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [invoiceOrder, setInvoiceOrder] = useState(null);
  const [exportNotice, setExportNotice] = useState('');

  const activePending = useMemo(() => {
    if (pendingReceipt && normalizeStatus(pendingReceipt) === 'Pending') {
      return pendingReceipt;
    }
    if (!showPendingAfterCheckout) return null;
    return orders.find((o) => normalizeStatus(o) === 'Pending') || null;
  }, [pendingReceipt, showPendingAfterCheckout, orders]);

  const summary = useMemo(() => {
    const totalCount = orders.length;
    const pendingCount = orders.filter(
      (o) => normalizeStatus(o) === 'Pending'
    ).length;
    const settledCount = orders.filter(
      (o) => normalizeStatus(o) === 'Completed'
    ).length;
    const totalSpend = orders.reduce((sum, o) => sum + getOrderTotal(o), 0);
    return { totalCount, pendingCount, settledCount, totalSpend };
  }, [orders]);

  useEffect(() => {
    if (statusFilter === 'Pending' && summary.pendingCount === 0) {
      setStatusFilter('ALL');
    }
  }, [statusFilter, summary.pendingCount]);

  const filteredOrders = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const fromTime = fromDate ? new Date(`${fromDate}T00:00:00`).getTime() : null;
    const toTime = toDate
      ? new Date(`${toDate}T23:59:59.999`).getTime()
      : null;

    return orders.filter((order) => {
      const status = normalizeStatus(order);
      if (statusFilter !== 'ALL' && status !== statusFilter) return false;

      const d = parseOrderDate(order);
      if (fromTime !== null && (!d || d.getTime() < fromTime)) return false;
      if (toTime !== null && (!d || d.getTime() > toTime)) return false;

      if (!q) return true;
      const ref = String(getOrderRef(order)).toLowerCase();
      const table = String(
        order?.table_name || order?.tableName || ''
      ).toLowerCase();
      const itemsText = getOrderItems(order)
        .map((i) => String(i.item_name || i.name || ''))
        .join(' ')
        .toLowerCase();

      return (
        ref.includes(q) ||
        table.includes(q) ||
        status.toLowerCase().includes(q) ||
        getDisplayStatusLabel(order).toLowerCase().includes(q) ||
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
      const dateStr = d
        ? d.toLocaleString('en-IN')
        : String(order?.created_at || '');
      const itemsStr = getOrderItems(order)
        .map(
          (i) =>
            `${i.item_name || i.name || 'Item'} x${i.item_qty ?? i.qty ?? 1}`
        )
        .join('; ');
      return [
        getOrderRef(order),
        dateStr,
        getDisplayStatusLabel(order),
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
        const ref = getOrderRef(order) || '-';
        const statusLabel = getDisplayStatusLabel(order);
        const items = getOrderItems(order)
          .map(
            (i) =>
              `${i.item_name || i.name || 'Item'} (x${i.item_qty ?? i.qty ?? 1})`
          )
          .join(', ');
        return `<tr>
          <td>${ref}</td>
          <td>${dateStr}</td>
          <td>${statusLabel}</td>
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

  const invoiceHtml = useMemo(() => {
    if (!invoiceOrder) return '';
    const baseHtml = buildThermalReceiptHtml({
      order: invoiceOrder,
      apiBase,
      branchDetails,
      companyDetails,
      clientCode,
      branch,
      customerName,
      customerMobile,
    });
    return injectStatusIntoReceiptHtml(baseHtml, invoiceOrder);
  }, [
    invoiceOrder,
    apiBase,
    branchDetails,
    companyDetails,
    clientCode,
    branch,
    customerName,
    customerMobile,
  ]);

  async function triggerPrint() {
    if (!invoiceOrder) return;
    await printReceiptViaIframe(invoiceHtml);
  }

  function triggerBluetoothPrint() {
    if (!invoiceOrder) return;
    triggerRawBtReceipt({
      order: invoiceOrder,
      branchDetails,
      clientCode,
      branch,
      customerName,
      customerMobile,
    });
  }

  const palette = resolvedIsDark
    ? {
        surface: '#131A26',
        surfaceAlt: '#1A2232',
        border: '#253146',
        text: '#F1F5F9',
        textMuted: '#9AA6B8',
        pendingBg: 'rgba(249, 115, 22, 0.10)',
        pendingBorder: 'rgba(249, 115, 22, 0.45)',
        pendingDivider: 'rgba(253, 186, 116, 0.25)',
        pendingText: '#F1F5F9',
        pendingMuted: '#9AA6B8',
        btnSecBg: '#1A2232',
        btnSecText: '#F1F5F9',
        btnSecBorder: '#384763',
        shadow: '0 8px 24px rgba(2, 6, 23, 0.35)',
      }
    : {
        surface: '#FFFFFF',
        surfaceAlt: '#F8FAFC',
        border: '#E5E7EB',
        text: '#111827',
        textMuted: '#6B7280',
        pendingBg: '#FFF7ED',
        pendingBorder: '#FDBA74',
        pendingDivider: '#FED7AA',
        pendingText: '#111827',
        pendingMuted: '#4B5563',
        btnSecBg: '#FFFFFF',
        btnSecText: '#1F2937',
        btnSecBorder: '#D1D5DB',
        shadow: '0 1px 2px rgba(15, 23, 42, 0.04)',
      };

  const cardStyle = {
    background: palette.surface,
    border: `1px solid ${palette.border}`,
    borderRadius: 14,
    padding: 16,
    boxShadow: palette.shadow,
  };

  const primaryBtnStyle = {
    background: resolvedIsDark ? '#F97316' : '#EA580C',
    color: '#FFFFFF',
    border: `1px solid ${resolvedIsDark ? '#F97316' : '#EA580C'}`,
    borderRadius: 8,
    padding: '8px 14px',
    fontSize: 13,
    fontWeight: 600,
    cursor: 'pointer',
  };

  const secondaryBtnStyle = {
    background: palette.btnSecBg,
    color: palette.btnSecText,
    border: `1px solid ${palette.btnSecBorder}`,
    borderRadius: 8,
    padding: '8px 14px',
    fontSize: 13,
    fontWeight: 500,
    cursor: 'pointer',
  };

  const inputStyle = {
    background: palette.surfaceAlt,
    color: palette.text,
    border: `1px solid ${palette.border}`,
    borderRadius: 8,
    padding: '8px 12px',
    fontSize: 13,
  };

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: 16,
        paddingBottom: 24,
      }}
    >
      {/* Summary Strip */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
          gap: 12,
        }}
      >
        <div style={cardStyle}>
          <div style={{ fontSize: 12, color: palette.textMuted }}>
            Total Orders
          </div>
          <div
            style={{
              fontSize: 20,
              fontWeight: 700,
              color: palette.text,
              marginTop: 4,
            }}
          >
            {summary.totalCount}
          </div>
        </div>
        <div style={cardStyle}>
          <div style={{ fontSize: 12, color: palette.textMuted }}>Pending</div>
          <div
            style={{
              fontSize: 20,
              fontWeight: 700,
              color: '#F97316',
              marginTop: 4,
            }}
          >
            {summary.pendingCount}
          </div>
        </div>
        <div style={cardStyle}>
          <div style={{ fontSize: 12, color: palette.textMuted }}>
            Successful
          </div>
          <div
            style={{
              fontSize: 20,
              fontWeight: 700,
              color: palette.text,
              marginTop: 4,
            }}
          >
            {summary.settledCount}
          </div>
        </div>
        <div style={cardStyle}>
          <div style={{ fontSize: 12, color: palette.textMuted }}>
            Total Volume
          </div>
          <div
            style={{
              fontSize: 20,
              fontWeight: 700,
              color: palette.text,
              marginTop: 4,
            }}
          >
            {formatCurrency(summary.totalSpend)}
          </div>
        </div>
      </div>

      {/* Pending Receipt Card + Refresh */}
      {activePending && (
        <div
          style={{
            background: palette.pendingBg,
            border: `1px solid ${palette.pendingBorder}`,
            borderRadius: 14,
            padding: 18,
            boxShadow: palette.shadow,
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
                <span
                  style={{
                    fontSize: 16,
                    fontWeight: 700,
                    color: palette.pendingText,
                  }}
                >
                  Pending Receipt
                </span>
                <span
                  style={{
                    ...statusBadgeStyle(
                      normalizeStatus(activePending),
                      resolvedIsDark
                    ),
                    borderRadius: 999,
                    padding: '2px 10px',
                    fontSize: 11,
                    fontWeight: 600,
                  }}
                >
                  {getDisplayStatusLabel(activePending)}
                </span>
              </div>
              <div
                style={{
                  fontSize: 13,
                  color: palette.pendingMuted,
                  marginTop: 4,
                }}
              >
                Ref: {getOrderRef(activePending) || 'N/A'}
              </div>
            </div>

            <div style={{ display: 'flex', gap: 8 }}>
              <button
                type="button"
                onClick={() => setInvoiceOrder(activePending)}
                style={primaryBtnStyle}
              >
                Print Invoice
              </button>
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

          <div
            style={{
              marginTop: 12,
              paddingTop: 12,
              borderTop: `1px dashed ${palette.pendingDivider}`,
              display: 'flex',
              flexWrap: 'wrap',
              gap: 20,
              fontSize: 13,
              color: palette.pendingText,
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
        </div>
      )}

      {/* Filters + CSV / PDF Exports */}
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
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: 8,
              alignItems: 'center',
            }}
          >
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search ref, item, table..."
              style={{ ...inputStyle, minWidth: 200 }}
            />
            <label
              style={{
                fontSize: 12,
                color: palette.textMuted,
                display: 'flex',
                alignItems: 'center',
                gap: 6,
              }}
            >
              From
              <input
                type="date"
                value={fromDate}
                onChange={(e) => setFromDate(e.target.value)}
                style={inputStyle}
              />
            </label>
            <label
              style={{
                fontSize: 12,
                color: palette.textMuted,
                display: 'flex',
                alignItems: 'center',
                gap: 6,
              }}
            >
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
              {summary.pendingCount > 0 && <option value="Pending">Pending</option>}
              <option value="Completed">Successful</option>
            </select>
          </div>

          <div style={{ display: 'flex', gap: 8 }}>
            <button
              type="button"
              onClick={() => onRefresh && onRefresh()}
              disabled={isRefreshing}
              style={secondaryBtnStyle}
            >
              {isRefreshing ? 'Refreshing...' : 'Refresh'}
            </button>
            <button
              type="button"
              onClick={handleExportCsv}
              style={secondaryBtnStyle}
            >
              Export CSV/Excel
            </button>
            <button
              type="button"
              onClick={handleExportPdfSummary}
              style={secondaryBtnStyle}
            >
              Export PDF
            </button>
          </div>
        </div>

        {exportNotice && (
          <div style={{ fontSize: 12, color: '#F59E0B', marginTop: 10 }}>
            {exportNotice}
          </div>
        )}
      </div>

      {/* Orders List + Print Invoice */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {filteredOrders.length === 0 ? (
          <div style={{ ...cardStyle, color: palette.textMuted, fontSize: 14 }}>
            No orders match the current filter.
          </div>
        ) : (
          filteredOrders.map((order, idx) => {
            const status = normalizeStatus(order);
            const statusLabel = getDisplayStatusLabel(order);
            const ref = getOrderRef(order) || `ORD-${idx + 1}`;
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
                    <span style={{ fontWeight: 700, color: palette.text }}>
                      #{ref}
                    </span>
                    <span
                      style={{
                        ...statusBadgeStyle(status, resolvedIsDark),
                        borderRadius: 999,
                        padding: '2px 10px',
                        fontSize: 11,
                        fontWeight: 600,
                      }}
                    >
                      {statusLabel}
                    </span>
                  </div>
                  <div
                    style={{
                      fontSize: 12,
                      color: palette.textMuted,
                      marginTop: 4,
                    }}
                  >
                    Date:{' '}
                    {dateObj
                      ? dateObj.toLocaleString('en-IN')
                      : order?.created_at || 'N/A'}
                    {order?.table_name ? ` • Table: ${order.table_name}` : ''}
                  </div>
                  {items.length > 0 && (
                    <div
                      style={{
                        fontSize: 13,
                        color: palette.text,
                        marginTop: 6,
                      }}
                    >
                      {items
                        .map(
                          (i) =>
                            `${i.item_name || i.name || 'Item'} × ${i.item_qty ?? i.qty ?? 1}`
                        )
                        .join(', ')}
                    </div>
                  )}
                  <div
                    style={{
                      fontWeight: 700,
                      color: palette.text,
                      marginTop: 6,
                    }}
                  >
                    Total: {formatCurrency(getOrderTotal(order))}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setInvoiceOrder(order)}
                  style={status === 'Pending' ? secondaryBtnStyle : primaryBtnStyle}
                >
                  {status === 'Pending'
                    ? 'Preview / Print Invoice'
                    : 'Print Bill'}
                </button>
              </div>
            );
          })
        )}
      </div>

      {/* Thermal Invoice Preview Modal */}
      {invoiceOrder && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(2, 6, 23, 0.72)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 16,
            zIndex: 999,
          }}
        >
          <div
            style={{
              background: palette.surface,
              color: palette.text,
              border: `1px solid ${palette.border}`,
              borderRadius: 14,
              padding: 18,
              width: '100%',
              maxWidth: 380,
              maxHeight: '92dvh',
              display: 'flex',
              flexDirection: 'column',
              boxShadow: '0 20px 40px rgba(0, 0, 0, 0.35)',
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: 10,
              }}
            >
              <h3 style={{ margin: 0, color: '#F97316', fontSize: 16 }}>
                Thermal Invoice Preview
              </h3>
              <span
                style={{
                  ...statusBadgeStyle(
                    normalizeStatus(invoiceOrder),
                    resolvedIsDark
                  ),
                  borderRadius: 999,
                  padding: '2px 10px',
                  fontSize: 11,
                  fontWeight: 600,
                }}
              >
                {getDisplayStatusLabel(invoiceOrder)}
              </span>
            </div>

            <iframe
              title="Thermal Receipt Preview"
              srcDoc={invoiceHtml}
              style={{
                width: '100%',
                minHeight: 380,
                flex: '1 1 auto',
                border: `1px dashed ${palette.border}`,
                borderRadius: 8,
                background: '#FFFFFF',
              }}
            />

            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                justifyContent: 'flex-end',
                gap: 8,
                marginTop: 14,
              }}
            >
              <button
                type="button"
                onClick={() => setInvoiceOrder(null)}
                style={secondaryBtnStyle}
              >
                Close
              </button>
              <button
                type="button"
                onClick={triggerBluetoothPrint}
                style={secondaryBtnStyle}
              >
                📶 RawBT
              </button>
              <button
                type="button"
                onClick={triggerPrint}
                style={primaryBtnStyle}
              >
                Print Invoice
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}