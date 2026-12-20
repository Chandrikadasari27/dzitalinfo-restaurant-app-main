import { useCallback, useEffect, useState } from 'react';
import { buildRestUrl } from '../config/apiConfig';
import {
  getActiveTables,
  getCategories,
  getMenuItems,
  submitOrder,
} from '../services/restaurantApi';

function buildTableKey(serviceTypeName = 'Dine In', tableName = '') {
  return `${String(serviceTypeName || 'Dine In').trim()}::${String(tableName || '').trim()}`;
}

export function useRestaurantOrder({
  branch = '',
  username = 'staff1',
  tableName = 'Table 1',
  mobile = '',
  customerName = '',
  clientCode = '',
  retryToken = 0,
}) {
  const [resolvedBranch, setResolvedBranch] = useState(String(branch || '').trim());
  const [tables, setTables] = useState([]);
  const [tablesLoading, setTablesLoading] = useState(false);
  const [categories, setCategories] = useState([]);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [occupiedKeys, setOccupiedKeys] = useState({});

  const markTableOccupied = useCallback((tblName, serviceType = 'Dine In') => {
    const key = buildTableKey(serviceType, tblName);
    if (!key.endsWith('::')) {
      setOccupiedKeys((prev) => ({ ...prev, [key]: true }));
      setTables((prev) =>
        prev.map((tbl) => {
          const rowKey = buildTableKey(tbl.service_type_name, tbl.name);
          return rowKey === key ? { ...tbl, status: 'Occupied' } : tbl;
        })
      );
    }
  }, []);

  const clearTableOverride = useCallback((tblName, serviceType = 'Dine In') => {
    const key = buildTableKey(serviceType, tblName);
    if (key.endsWith('::')) return;
    setOccupiedKeys((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  }, []);

  const refreshTables = useCallback(async () => {
    setTablesLoading(true);
    try {
      let activeBranch = String(branch || '').trim();

      if (!activeBranch) {
        const res = await fetch(
          buildRestUrl({
            transac: 'get',
            table: 'branches',
            ...(clientCode ? { client_code: String(clientCode).trim() } : {}),
          })
        );
        const branchRows = await res.json().catch(() => []);
        const list = Array.isArray(branchRows) ? branchRows : branchRows?.data || [];
        activeBranch = String(list[0]?.name || list[0]?.branch_name || '').trim();
      }

      setResolvedBranch(activeBranch);

      if (!activeBranch) {
        setTables([]);
        return [];
      }

      const list = await getActiveTables({ branch: activeBranch, clientCode });
      const rawList = Array.isArray(list) ? list : [];

      const normalized = rawList.map((tbl) => {
        const key = buildTableKey(tbl.service_type_name, tbl.name);
        if (String(tbl.status || '').toLowerCase() === 'occupied') {
          return tbl;
        }
        if (occupiedKeys[key]) {
          return { ...tbl, status: 'Occupied' };
        }
        return tbl;
      });

      setTables(normalized);
      return normalized;
    } catch {
      setTables([]);
      return [];
    } finally {
      setTablesLoading(false);
    }
  }, [branch, clientCode, occupiedKeys]);

  useEffect(() => {
    refreshTables();
  }, [refreshTables, retryToken]);

  useEffect(() => {
    let active = true;
    const targetBranch = resolvedBranch || String(branch || '').trim();

    async function loadData() {
      setLoading(true);
      setError('');

      const [catResult, menuResult] = await Promise.allSettled([
        getCategories({ branch: targetBranch }),
        getMenuItems({ branch: targetBranch }),
      ]);

      if (!active) return;

      const loadedItems = menuResult.status === 'fulfilled' ? menuResult.value : [];
      setItems(loadedItems);

      let resolvedCats = [];
      if (catResult.status === 'fulfilled') {
        resolvedCats = catResult.value;
      }

      if (resolvedCats.length === 0 && loadedItems.length > 0) {
        resolvedCats = loadedItems
          .map((item) => item.category || item.group || item.group_name || '')
          .map((c) => String(c).trim())
          .filter(Boolean);
      }

      setCategories(Array.from(new Set(resolvedCats)));

      if (menuResult.status === 'rejected' && catResult.status === 'rejected') {
        setError(menuResult.reason?.message || catResult.reason?.message || 'Failed to load menu');
      } else if (menuResult.status === 'rejected') {
        setError(menuResult.reason?.message || 'Failed to load dishes');
      } else if (catResult.status === 'rejected' && loadedItems.length === 0) {
        setError(catResult.reason?.message || 'Categories failed (500)');
      }

      setLoading(false);
    }

    loadData();
    return () => {
      active = false;
    };
  }, [branch, resolvedBranch, retryToken]);

  async function handlePlaceOrder(cartItems, overrides = {}) {
    const resolvedMobile = String(overrides.mobile ?? mobile ?? '').replace(/\D/g, '');
    const resolvedCustomerName = String(overrides.customerName ?? customerName ?? '').trim();
    const resolvedClientCode = String(overrides.clientCode ?? clientCode ?? '').trim();
    const targetBranch = String(
      overrides.branch ?? resolvedBranch ?? branch ?? ''
    ).trim();
    const resolvedTableName = overrides.tableName ?? tableName;
    const resolvedServiceType = overrides.serviceTypeName ?? 'Dine In';
    const resolvedPaymentMode = overrides.paymentMode ?? 'COD';

    const result = await submitOrder({
      branch: targetBranch,
      username,
      tableName: resolvedTableName,
      serviceTypeName: resolvedServiceType,
      mobile: resolvedMobile,
      customerName: resolvedCustomerName,
      clientCode: resolvedClientCode,
      paymentMode: resolvedPaymentMode,
      cartItems,
    });

    markTableOccupied(resolvedTableName, resolvedServiceType);

    return result;
  }

  return {
    resolvedBranch,
    tables,
    tablesLoading,
    refreshTables,
    categories,
    items,
    loading,
    error,
    handlePlaceOrder,
    markTableOccupied,
    clearTableOverride,
  };
}