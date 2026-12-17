import { buildRestUrl } from '../config/apiConfig';

function extractList(payload) {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.data)) return payload.data;
  if (Array.isArray(payload?.records)) return payload.records;
  if (Array.isArray(payload?.items)) return payload.items;
  if (Array.isArray(payload?.groups)) return payload.groups;
  return [];
}

async function fetchJsonArray(params) {
  const url = buildRestUrl(params);
  const res = await fetch(url);
  const text = await res.text();

  let parsed = null;
  try {
    parsed = text ? JSON.parse(text) : [];
  } catch {
    parsed = [];
  }

  if (!res.ok) {
    const serverMsg =
      parsed && typeof parsed === 'object'
        ? parsed.error || parsed.message || ''
        : '';
    const err = new Error(
      serverMsg ? `Request failed (${res.status}): ${serverMsg}` : `Request failed (${res.status})`
    );
    err.status = res.status;
    throw err;
  }

  return extractList(parsed);
}

export async function getCategories({ branch = '' } = {}) {
  try {
    const rows = await fetchJsonArray({
      transac: 'get',
      table: 'groups',
      condition: branch ? 'get_active_groups' : '',
      branch,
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
    // Fallback if filtered query hits a server 500 and branch was passed
    if (branch) {
      const fallbackRows = await fetchJsonArray({
        transac: 'get',
        table: 'groups',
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

export async function getMenuItems({ branch = '' } = {}) {
  try {
    const rows = await fetchJsonArray({
      transac: 'get',
      table: 'items',
      condition: branch ? 'get_active_items' : '',
      branch,
    });
    return normalizeItems(rows);
  } catch (err) {
    // Fallback if filtered query hits a server 500 and branch was passed
    if (branch) {
      const fallbackRows = await fetchJsonArray({
        transac: 'get',
        table: 'items',
      });
      return normalizeItems(fallbackRows);
    }
    throw err;
  }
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

export async function submitOrder({
  branch = '',
  username = 'staff1',
  tableName = 'Table 1',
  serviceTypeName = 'Dine In',
  cartItems = [],
}) {
  const orderRef = `ORD-${Date.now()}`;
  const url = buildRestUrl({
    transac: 'insert_kot',
    order_ref: orderRef,
    branch,
    username,
  });

  const payload = cartItems.map((item) => ({
    table_name: item.table_name || tableName,
    group_name: item.group_name || item.category || item.group || '',
    item_name: item.item_name || item.name,
    item_qty: Number(item.qty ?? item.item_qty ?? 1),
    item_price: Number(item.price ?? item.item_price ?? 0),
    remark_prod: item.remark_prod || item.remark || '',
    service_type_name: item.service_type_name || serviceTypeName,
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
  if (result?.status && result.status !== 'success') {
    throw new Error(result?.message || `Order failed (${result.status})`);
  }

  return { ...result, orderRef };
}