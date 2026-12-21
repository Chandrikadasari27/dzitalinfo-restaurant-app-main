import { buildRestUrl, getClientCode } from '../config/apiConfig';
import { checkMobile, registerCustomer } from './authService';

const memoryOrders = new Map();

function extractList(payload) {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.data)) return payload.data;
  if (Array.isArray(payload?.records)) return payload.records;
  if (Array.isArray(payload?.items)) return payload.items;
  if (Array.isArray(payload?.groups)) return payload.groups;
  if (Array.isArray(payload?.registrations)) return payload.registrations;
  return [];
}

function ordersStorageKey(clientCode, mobile) {
  const cleanClient = String(clientCode || getClientCode() || 'default').trim();
  const cleanMobile = String(mobile || '').replace(/\D/g, '').slice(-10) || 'guest';
  return `dzital_orders_${cleanClient}_${cleanMobile}`;
}

export function readLocalOrders(clientCode = '', mobile = '') {
  const key = ordersStorageKey(clientCode, mobile);
  try {
    if (typeof localStorage !== 'undefined') {
      const raw = localStorage.getItem(key);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    }
  } catch {
    // ignore storage errors
  }
  return memoryOrders.get(key) || [];
}

export function saveLocalOrder(order, { clientCode = '', mobile = '' } = {}) {
  const activeClient = String(clientCode || order?.client_code || getClientCode() || '').trim();
  const cleanMobile = String(mobile || order?.mobile || '').replace(/\D/g, '').slice(-10);
  const key = ordersStorageKey(activeClient, cleanMobile);

  const existing = readLocalOrders(activeClient, cleanMobile);
  const orderRef = String(order?.order_ref || order?.orderRef || order?.id || '');
  const deduped = orderRef
    ? existing.filter(
        (o) => String(o?.order_ref || o?.orderRef || o?.id || '') !== orderRef
      )
    : existing;

  const updated = [order, ...deduped];
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(key, JSON.stringify(updated));
      return updated;
    }
  } catch {
    // ignore storage errors
  }
  memoryOrders.set(key, updated);
  return updated;
}

export function updateLocalOrderStatus(orderRef, status, { clientCode = '', mobile = '' } = {}) {
  const activeClient = String(clientCode || getClientCode() || '').trim();
  const cleanMobile = String(mobile || '').replace(/\D/g, '').slice(-10);
  const key = ordersStorageKey(activeClient, cleanMobile);

  const existing = readLocalOrders(activeClient, cleanMobile);
  const targetRef = String(orderRef || '');
  const updated = existing.map((o) =>
    String(o?.order_ref || o?.orderRef || o?.id || '') === targetRef
      ? { ...o, status }
      : o
  );

  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(key, JSON.stringify(updated));
      return updated;
    }
  } catch {
    // ignore storage errors
  }
  memoryOrders.set(key, updated);
  return updated;
}

async function fetchJsonPayload(params, options = {}) {
  const url = buildRestUrl(params);
  const res = await fetch(url, options);
  const text = await res.text();

  let parsed = null;
  try {
    parsed = text ? JSON.parse(text) : {};
  } catch {
    parsed = { message: text };
  }

  if (!res.ok) {
    const serverMsg =
      parsed && typeof parsed === 'object'
        ? parsed.error || parsed.message || ''
        : '';
    const err = new Error(
      serverMsg
        ? `Request failed (${res.status}): ${serverMsg}`
        : `Request failed (${res.status})`
    );
    err.status = res.status;
    err.data = parsed;
    throw err;
  }

  return parsed;
}

async function fetchJsonArray(params) {
  const parsed = await fetchJsonPayload(params);
  return extractList(parsed);
}

function isKotRowSuccessful(kotStatus, cancelApprovalStatus) {
  return (
    String(kotStatus ?? '').trim() === '1' &&
    String(cancelApprovalStatus ?? '0').trim() === '0'
  );
}

function groupKotRowsIntoOrders(rows = []) {
  const grouped = new Map();

  rows.forEach((row, idx) => {
    if (!row) return;
    const ref = String(row?.order_ref ?? row?.orderRef ?? row?.id ?? `ORD-${idx + 1}`).trim();
    const rowKotStatus = String(row?.kot_status ?? '0').trim();
    const rowCancelStatus = String(
      row?.cancel_approval_status ??
        row?.cancelApprovalStatus ??
        row?.cancel_status ??
        '0'
    ).trim();

    const itemQty = Number(row?.item_qty ?? row?.qty ?? 1) || 1;
    const itemPrice = Number(row?.item_price ?? row?.price ?? 0) || 0;
    const lineTotal =
      row?.total_amount != null
        ? Number(row.total_amount) || 0
        : itemQty * itemPrice;

    const itemEntry = {
      item_name: row?.item_name ?? row?.name ?? 'Item',
      item_qty: itemQty,
      item_price: itemPrice,
      group_name: row?.group_name ?? row?.group ?? '',
      remark_prod: row?.remark_prod ?? '',
    };

    if (!grouped.has(ref)) {
      grouped.set(ref, {
        id: String(row?.id ?? ref),
        order_ref: ref,
        table_name: row?.table_name ?? '',
        branch: row?.branch ?? '',
        mobile: row?.mobile ?? '',
        client_code: row?.client_code ?? '',
        payment_mode: row?.payment_mode ?? '',
        transaction_number: row?.transaction_number ?? '',
        created_at:
          row?.created_at ??
          row?.kot_date ??
          row?.created_date ??
          row?.order_date ??
          '',
        kot_status: rowKotStatus,
        cancel_approval_status: rowCancelStatus,
        status: isKotRowSuccessful(rowKotStatus, rowCancelStatus)
          ? 'Completed'
          : 'Pending',
        items: row?.item_name ? [itemEntry] : [],
        total: lineTotal,
      });
      return;
    }

    const current = grouped.get(ref);
    const nextKotStatus =
      String(current.kot_status) === '1' || rowKotStatus === '1' ? '1' : rowKotStatus;
    const nextCancelStatus =
      rowCancelStatus !== '0' ? rowCancelStatus : current.cancel_approval_status;

    if (row?.item_name) {
      current.items.push(itemEntry);
    }
    current.total = Number(current.total || 0) + lineTotal;
    current.kot_status = nextKotStatus;
    current.cancel_approval_status = nextCancelStatus;
    current.status = isKotRowSuccessful(nextKotStatus, nextCancelStatus)
      ? 'Completed'
      : 'Pending';
    if (!current.transaction_number && row?.transaction_number) {
      current.transaction_number = row.transaction_number;
    }
  });

  return Array.from(grouped.values());
}

export async function lookupRegistrationByMobile(mobile, clientCode = '') {
  const activeClient = String(clientCode || getClientCode() || '').trim();
  const result = await checkMobile(mobile, activeClient);
  return result.exists ? result.user || { mobile } : null;
}

export async function registerUser({ fullName, mobile, clientCode = '' }) {
  const cleanName = String(fullName || '').trim();
  const activeClient = String(clientCode || getClientCode() || '').trim();
  const created = await registerCustomer(cleanName, mobile, activeClient);

  if (!created.success) {
    const err = new Error(created.message || 'Registration failed');
    err.status = created.status;
    throw err;
  }

  const user = created.user || {};
  return {
    fullName: user.name || user.full_name || cleanName,
    mobile: user.mobile || mobile,
    raw: created,
  };
}

export async function getCategories({ branch = '', clientCode = '' } = {}) {
  const activeClient = String(clientCode || getClientCode() || '').trim();
  const baseParams = activeClient ? { client_code: activeClient } : {};

  try {
    const rows = await fetchJsonArray({
      transac: 'get',
      table: 'groups',
      condition: branch ? 'get_active_groups' : '',
      branch,
      ...baseParams,
    });

    return rows
      .map((entry) => {
        if (typeof entry === 'string') return entry.trim();
        return String(
          entry?.item_name ?? entry?.group_name ?? entry?.category ?? entry?.name ?? ''
        ).trim();
      })
      .filter(Boolean);
  } catch (err) {
    if (branch) {
      const fallbackRows = await fetchJsonArray({
        transac: 'get',
        table: 'groups',
        ...baseParams,
      });
      return fallbackRows
        .map((entry) => {
          if (typeof entry === 'string') return entry.trim();
          return String(
            entry?.item_name ?? entry?.group_name ?? entry?.category ?? entry?.name ?? ''
          ).trim();
        })
        .filter(Boolean);
    }
    throw err;
  }
}

export async function getMenuItems({ branch = '', clientCode = '' } = {}) {
  const activeClient = String(clientCode || getClientCode() || '').trim();
  const baseParams = activeClient ? { client_code: activeClient } : {};

  try {
    const rows = await fetchJsonArray({
      transac: 'get',
      table: 'items',
      condition: branch ? 'get_active_items' : '',
      branch,
      ...baseParams,
    });
    return normalizeItems(rows);
  } catch (err) {
    if (branch) {
      const fallbackRows = await fetchJsonArray({
        transac: 'get',
        table: 'items',
        ...baseParams,
      });
      return normalizeItems(fallbackRows);
    }
    throw err;
  }
}

export async function getActiveTables({ branch = '', clientCode = '' } = {}) {
  if (!branch) return [];

  const activeClient = String(clientCode || getClientCode() || '').trim();
  const params = {
    transac: 'get',
    table: 'get_active_table',
    condition: 'get_status_active_tables',
    branch,
  };
  if (activeClient) params.client_code = activeClient;

  const rows = await fetchJsonArray(params);
  return rows
    .filter((t) => String(t?.online_order ?? '0') === '1')
    .map((t, idx) => ({
      id: String(t?.id ?? idx + 1),
      name: String(t?.table_name ?? '').trim(),
      status: t?.table_booked_status === '1' ? 'Occupied' : 'Available',
      service_type_name: String(t?.service_type_name ?? 'Dine In').trim() || 'Dine In',
    }))
    .filter((t) => t.name);
}

function normalizeItems(rows) {
  return rows.map((item, idx) => ({
    ...item,
    id: String(item?.id ?? item?.item_id ?? idx),
    name: String(item?.item_name ?? item?.name ?? 'Dish').trim(),
    category: String(
      item?.group ?? item?.group_name ?? item?.category ?? 'General'
    ).trim(),
    price: Number(item?.item_price ?? item?.price ?? 0),
    time: String(item?.prep_time ?? item?.time ?? '15–20 min'),
  }));
}

export async function getOrderHistory({
  branch = '',
  mobile = '',
  clientCode = '',
} = {}) {
  const activeClient = String(clientCode || getClientCode() || '').trim();
  const cleanMobile = String(mobile || '').replace(/\D/g, '').slice(-10);
  const localCache = readLocalOrders(activeClient, cleanMobile);

  const query = {
    ...(branch ? { branch } : {}),
    ...(cleanMobile ? { mobile: cleanMobile } : {}),
    ...(activeClient ? { client_code: activeClient } : {}),
  };

  let rows = [];
  let isRawKotTable = false;

  try {
    rows = await fetchJsonArray({
      transac: 'get',
      table: 'kot_orders',
      ...query,
    });
  } catch {
    rows = [];
  }

  if (!rows.length) {
    try {
      rows = await fetchJsonArray({
        transac: 'get',
        table: 'kot',
        ...query,
      });
      isRawKotTable = true;
    } catch {
      return localCache;
    }
  }

  if (!rows.length) {
    return localCache;
  }

  const remoteNormalized = isRawKotTable
    ? groupKotRowsIntoOrders(rows)
    : rows.map((row, idx) => {
        const kotStatus = String(row?.kot_status ?? '0').trim();
        const cancelStatus = String(
          row?.cancel_approval_status ??
            row?.cancelApprovalStatus ??
            row?.cancel_status ??
            '0'
        ).trim();
        return {
          ...row,
          id: String(row?.id ?? row?.order_ref ?? idx),
          order_ref: String(row?.order_ref ?? row?.id ?? `ORD-${idx + 1}`),
          kot_status: kotStatus,
          cancel_approval_status: cancelStatus,
          status: isKotRowSuccessful(kotStatus, cancelStatus)
            ? 'Completed'
            : 'Pending',
          created_at: row?.created_at ?? row?.date ?? row?.order_date ?? '',
          items: Array.isArray(row?.items) ? row.items : [],
        };
      });

  const remoteByRef = new Map(
    remoteNormalized.map((r) => [String(r.order_ref), r])
  );

  const mergedLocal = localCache.map((local) => {
    const ref = String(local?.order_ref ?? local?.orderRef ?? local?.id ?? '');
    const remote = remoteByRef.get(ref);
    if (!remote) return local;
    return {
      ...local,
      ...remote,
      kot_status: remote.kot_status ?? local.kot_status ?? '0',
      cancel_approval_status:
        remote.cancel_approval_status ?? local.cancel_approval_status ?? '0',
      status: remote.status || local.status || 'Pending',
    };
  });

  const localRefs = new Set(
    mergedLocal.map((l) => String(l?.order_ref ?? l?.orderRef ?? l?.id ?? ''))
  );
  const remoteOnly = remoteNormalized
    .filter((r) => !localRefs.has(String(r.order_ref)))
    .map((r) => ({ ...r, status: r.status || 'Pending' }));

  return [...mergedLocal, ...remoteOnly];
}

export async function submitOrder({
  branch = '',
  username = 'staff1',
  tableName = 'Table 1',
  serviceTypeName = 'Dine In',
  mobile = '',
  customerName = '',
  clientCode = '',
  paymentMode = 'COD',
  selfOrder = false,
  cartItems = [],
}) {
  const now = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  const orderRef = `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}${Math.floor(10 + Math.random() * 90)}`;
  const cleanMobile = String(mobile || '').replace(/\D/g, '');
  const cleanName = String(customerName || '').trim();
  const cleanClientCode = String(clientCode || getClientCode() || '').trim();
  const cleanPaymentMode = String(paymentMode || 'COD').trim().toUpperCase();

  const queryParams = {
    transac: 'insert_kot',
    order_ref: orderRef,
    branch,
    username,
    payment_mode: cleanPaymentMode,
  };

  if (cleanMobile) queryParams.mobile = cleanMobile;
  if (cleanName) queryParams.customer_name = cleanName;
  if (cleanClientCode) queryParams.client_code = cleanClientCode;
  if (selfOrder) queryParams.self_order = '1';

  const url = buildRestUrl(queryParams);

  const payload = cartItems.map((item) => ({
    table_name: item.table_name || tableName,
    group_name: item.group_name || item.category || item.group || '',
    item_name: item.item_name || item.name,
    item_qty: Number(item.qty ?? item.item_qty ?? 1),
    item_price: Number(item.price ?? item.item_price ?? 0),
    remark_prod: item.remark_prod || item.remark || '',
    branch: item.branch || branch,
    service_type_name: item.service_type_name || serviceTypeName,
    payment_mode: item.payment_mode || cleanPaymentMode,
    ...(cleanClientCode ? { client_code: cleanClientCode } : {}),
    ...(cleanMobile ? { mobile: cleanMobile } : {}),
    ...(cleanName ? { customer_name: cleanName } : {}),
  }));

  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  const result = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(result?.message || result?.error || `Order failed (${res.status})`);
  }
  if (
    result?.status &&
    !['success', 'ok', 'inserted'].includes(String(result.status).toLowerCase())
  ) {
    throw new Error(result?.message || `Order failed (${result.status})`);
  }

  const initialStatus =
    cleanPaymentMode === 'PAID' || cleanPaymentMode === 'UPI' || cleanPaymentMode === 'CARD'
      ? 'Completed'
      : 'Pending';

  const localRecord = {
    id: orderRef,
    order_ref: orderRef,
    kot_status: initialStatus === 'Completed' ? '1' : '0',
    cancel_approval_status: '0',
    status: initialStatus,
    payment_mode: cleanPaymentMode,
    created_at: now.toISOString(),
    table_name: tableName,
    branch,
    client_code: cleanClientCode,
    mobile: cleanMobile,
    customer_name: cleanName,
    items: payload,
    total: payload.reduce(
      (sum, item) => sum + Number(item.item_qty || 1) * Number(item.item_price || 0),
      0
    ),
  };
  saveLocalOrder(localRecord, { clientCode: cleanClientCode, mobile: cleanMobile });

  return { ...result, orderRef, paymentMode: cleanPaymentMode, localRecord };
}