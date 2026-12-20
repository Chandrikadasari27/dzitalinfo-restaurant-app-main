import React, { useCallback, useEffect, useMemo, useState } from 'react';
import HistoryOrdersSection from '../components/HistoryOrdersSection';
import { API_BASE, getClientCode } from '../config/apiConfig';
import { getOrderHistory, readLocalOrders } from '../services/restaurantApi';

function mergeOrders(remoteOrders, localOrders) {
  const byRef = new Map();
  const pushOrder = (order, idx) => {
    if (!order) return;
    const key = String(
      order?.order_ref || order?.orderRef || order?.id || `local-${idx}`
    );
    if (!byRef.has(key)) {
      byRef.set(key, order);
    }
  };
  (Array.isArray(remoteOrders) ? remoteOrders : []).forEach(pushOrder);
  (Array.isArray(localOrders) ? localOrders : []).forEach(pushOrder);
  return Array.from(byRef.values());
}

export default function HistoryScreen({
  user,
  selectedBranch = '',
  theme,
  themeMode = 'light',
  clientCode: propClientCode,
  localOrders = [],
}) {
  const clientCode = propClientCode || getClientCode();
  const mobile = user?.mobile || '';
  const customerName = user?.name || user?.fullName || '';

  const isDark =
    themeMode === 'dark' ||
    String(theme?.background || '').toLowerCase() === '#0f172a' ||
    String(theme?.background || '').toLowerCase() === '#111827' ||
    String(theme?.background || '').toLowerCase() === '#0d1220';

  const [orders, setOrders] = useState(() =>
    mergeOrders(readLocalOrders(clientCode, mobile), localOrders)
  );
  const [pendingReceipt, setPendingReceipt] = useState(() => {
    const cached = mergeOrders(readLocalOrders(clientCode, mobile), localOrders);
    return (
      cached.find(
        (o) => String(o?.status || 'pending').toLowerCase() === 'pending'
      ) || null
    );
  });
  const [isRefreshingOrders, setIsRefreshingOrders] = useState(false);

  useEffect(() => {
    if (!Array.isArray(localOrders) || localOrders.length === 0) return;
    setOrders((prev) => mergeOrders(prev, localOrders));
  }, [localOrders]);

  const handleRefreshOrders = useCallback(async () => {
    setIsRefreshingOrders(true);
    try {
      const fetched = await getOrderHistory({
        branch: selectedBranch,
        mobile,
        clientCode,
      });

      const merged = mergeOrders(fetched, localOrders);
      if (merged.length > 0) {
        setOrders(merged);
        const firstPending = merged.find(
          (o) => String(o?.status || 'pending').toLowerCase() === 'pending'
        );
        if (firstPending) {
          setPendingReceipt(firstPending);
        }
      }
    } finally {
      setIsRefreshingOrders(false);
    }
  }, [selectedBranch, mobile, clientCode, localOrders]);

  useEffect(() => {
    handleRefreshOrders();
  }, [handleRefreshOrders]);

  const textColor = useMemo(() => (isDark ? '#f9fafb' : '#111827'), [isDark]);

  return (
    <div
      className="history-screen-scroll"
      style={{
        padding: 16,
        paddingBottom: 96,
        color: textColor,
        height: '100%',
        maxHeight: '100dvh',
        minHeight: 0,
        flex: '1 1 auto',
        overflowY: 'auto',
        overflowX: 'hidden',
        WebkitOverflowScrolling: 'touch',
        overscrollBehavior: 'contain',
        boxSizing: 'border-box',
      }}
    >
      <h2 style={{ marginTop: 0, color: textColor }}>Order History</h2>
      <HistoryOrdersSection
        orders={orders}
        pendingReceipt={pendingReceipt}
        clientCode={clientCode}
        branch={selectedBranch}
        customerName={customerName}
        customerMobile={mobile}
        apiBase={API_BASE}
        onRefresh={handleRefreshOrders}
        isRefreshing={isRefreshingOrders}
      />
    </div>
  );
}