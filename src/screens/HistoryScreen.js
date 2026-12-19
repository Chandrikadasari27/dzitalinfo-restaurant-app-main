import React, { useCallback, useEffect, useState } from 'react';
import HistoryOrdersSection from '../components/HistoryOrdersSection';
import { getClientCode } from '../config/apiConfig';
import { getOrderHistory, readLocalOrders } from '../services/restaurantApi';

export default function HistoryScreen({ user, selectedBranch = '' }) {
  const clientCode = getClientCode();
  const [orders, setOrders] = useState(() =>
    readLocalOrders(clientCode, user?.mobile)
  );
  const [pendingReceipt, setPendingReceipt] = useState(() => {
    const cached = readLocalOrders(clientCode, user?.mobile);
    return (
      cached.find(
        (o) => String(o?.status || 'pending').toLowerCase() === 'pending'
      ) || null
    );
  });
  const [isRefreshingOrders, setIsRefreshingOrders] = useState(false);

  const handleRefreshOrders = useCallback(async () => {
    setIsRefreshingOrders(true);
    try {
      const fetched = await getOrderHistory({
        branch: selectedBranch,
        mobile: user?.mobile,
        clientCode,
      });

      if (Array.isArray(fetched) && fetched.length > 0) {
        setOrders(fetched);
        const firstPending = fetched.find(
          (o) => String(o?.status || 'pending').toLowerCase() === 'pending'
        );
        if (firstPending) {
          setPendingReceipt(firstPending);
        }
      }
    } finally {
      setIsRefreshingOrders(false);
    }
  }, [selectedBranch, user?.mobile, clientCode]);

  useEffect(() => {
    handleRefreshOrders();
  }, [handleRefreshOrders]);

  return (
    <div style={{ padding: 16 }}>
      <h2 style={{ marginTop: 0 }}>Order History</h2>
      <HistoryOrdersSection
        orders={orders}
        pendingReceipt={pendingReceipt}
        clientCode={clientCode}
        branch={selectedBranch}
        customerName={user?.name || user?.fullName || ''}
        customerMobile={user?.mobile || ''}
        onRefresh={handleRefreshOrders}
        isRefreshing={isRefreshingOrders}
      />
    </div>
  );
}