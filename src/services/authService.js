import {
  buildActionUrl,
  buildRestUrl,
  DEFAULT_CLIENT_CODE,
  getClientCode,
  setClientCode,
} from '../config/apiConfig';

const USE_LOCAL_AUTH_FALLBACK = true;

const DEFAULT_DEMO_USERS = {
  '8121424852': { name: 'chandrika', mobile: '8121424852' },
};

const memoryUsers = new Map();

export function normalizeMobile(mobile) {
  return String(mobile || '').replace(/\D/g, '').slice(-10);
}

function storageKey(clientCode) {
  return `dzital_demo_users_${String(clientCode || DEFAULT_CLIENT_CODE).trim()}`;
}

function readLocalUsers(clientCode) {
  const key = storageKey(clientCode);
  let parsed = {};
  try {
    if (typeof localStorage !== 'undefined') {
      const raw = localStorage.getItem(key);
      parsed = raw ? JSON.parse(raw) : {};
    }
  } catch {
    parsed = memoryUsers.get(key) || {};
  }
  return { ...DEFAULT_DEMO_USERS, ...(parsed || {}) };
}

function writeLocalUsers(clientCode, users) {
  const key = storageKey(clientCode);
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(key, JSON.stringify(users));
      return;
    }
  } catch {
    // ignore storage errors
  }
  memoryUsers.set(key, users);
}

async function postAction(action, payload = {}, clientCode) {
  const activeClient = String(
    clientCode || payload.client_code || getClientCode() || DEFAULT_CLIENT_CODE
  ).trim();
  if (activeClient) {
    setClientCode(activeClient);
  }

  const url = buildActionUrl(action, { client_code: activeClient });
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      ...payload,
      client_code: activeClient,
    }),
  });

  const text = await response.text().catch(() => '');
  let data = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = null;
  }

  return { ok: response.ok && data !== null, status: response.status, data };
}

export async function checkMobile(mobile, clientCode) {
  const cleanMobile = normalizeMobile(mobile);
  const activeClient = String(
    clientCode || getClientCode() || DEFAULT_CLIENT_CODE
  ).trim();

  if (!USE_LOCAL_AUTH_FALLBACK) {
    const { ok, status, data } = await postAction(
      'check_mobile',
      { mobile: cleanMobile },
      activeClient
    );

    if (ok && typeof data?.exists === 'boolean') {
      return {
        exists: Boolean(data.exists),
        user: data.user || null,
        status,
        message: data.message || '',
      };
    }
  }

  const localUsers = readLocalUsers(activeClient);
  const localUser = localUsers[cleanMobile] || null;
  return {
    exists: Boolean(localUser),
    user: localUser,
    status: localUser ? 200 : 404,
    message: localUser ? 'Loaded from local session fallback.' : 'Not found.',
  };
}

export async function registerCustomer(name, mobile, clientCode) {
  const cleanName = String(name || '').trim();
  const cleanMobile = normalizeMobile(mobile);
  const activeClient = String(
    clientCode || getClientCode() || DEFAULT_CLIENT_CODE
  ).trim();

  if (!USE_LOCAL_AUTH_FALLBACK) {
    const { ok, status, data } = await postAction(
      'register',
      { name: cleanName, mobile: cleanMobile },
      activeClient
    );

    if (ok && data?.success) {
      return {
        success: true,
        status,
        user: data.user || { name: cleanName, mobile: cleanMobile },
        message: data.message || '',
      };
    }

    if (status === 409) {
      return {
        success: false,
        status,
        user: data?.user || null,
        message: data?.message || 'Mobile number already registered.',
      };
    }
  }

  const localUsers = readLocalUsers(activeClient);
  const user = { name: cleanName || 'Guest', mobile: cleanMobile };
  localUsers[cleanMobile] = user;
  writeLocalUsers(activeClient, localUsers);

  return {
    success: true,
    status: 200,
    user,
    message: 'Saved locally (no live DB response).',
  };
}

export async function sendOtp(
  mobile,
  { clientCode = DEFAULT_CLIENT_CODE, purpose = 'app_login' } = {}
) {
  const cleanMobile = normalizeMobile(mobile);
  if (!/^[6-9]\d{9}$/.test(cleanMobile)) {
    return { ok: false, message: 'Please enter a valid 10-digit mobile number.' };
  }

  const activeClient = String(
    clientCode || getClientCode() || DEFAULT_CLIENT_CODE
  ).trim();
  const url = buildRestUrl({
    transac: 'send_otp',
    mobile: cleanMobile,
    purpose,
    client_code: activeClient,
  });

  const res = await fetch(url);
  const data = await res.json().catch(() => ({}));
  return {
    ok: res.ok && data?.status !== 'error',
    data,
    message: data?.message || '',
  };
}

export async function verifyOtp(
  mobile,
  otp,
  { clientCode = DEFAULT_CLIENT_CODE, purpose = 'app_login' } = {}
) {
  const cleanMobile = normalizeMobile(mobile);
  const cleanOtp = String(otp || '').replace(/\D/g, '');
  const activeClient = String(
    clientCode || getClientCode() || DEFAULT_CLIENT_CODE
  ).trim();

  const url = buildRestUrl({
    transac: 'verify_otp',
    mobile: cleanMobile,
    otp: cleanOtp,
    purpose,
    client_code: activeClient,
  });

  const res = await fetch(url);
  const data = await res.json().catch(() => ({}));
  return {
    ok: res.ok && data?.status === 'verified',
    token: data?.token || '',
    data,
    message: data?.message || 'Invalid OTP',
  };
}