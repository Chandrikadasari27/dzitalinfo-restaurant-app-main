const ENV_API_BASE =
  typeof process !== 'undefined'
    ? process.env?.EXPO_PUBLIC_API_BASE || process.env?.REACT_APP_API_BASE
    : '';

const ENV_UPLOADS_BASE =
  typeof process !== 'undefined'
    ? process.env?.EXPO_PUBLIC_UPLOADS_BASE || process.env?.REACT_APP_UPLOADS_BASE
    : '';

const ENV_CLIENT_CODE =
  typeof process !== 'undefined'
    ? process.env?.EXPO_PUBLIC_CLIENT_CODE || process.env?.REACT_APP_CLIENT_CODE
    : '';

export const API_CONFIG = {
  apiBase:
    ENV_API_BASE ||
    'https://dzitalinfo-products.com/dzitalinfo-hotel-restaurant-system/dzitalinfo-hotel-restaurant-system-api/api.php',
  uploadsBase:
    ENV_UPLOADS_BASE ||
    'https://dzitalinfo-products.com/dzitalinfo-hotel-restaurant-system/dzitalinfo-hotel-restaurant-system-api/uploads',
  authKey: 'dzital_key',
  authPswd: 'Hibujji@123',
  clientCode: ENV_CLIENT_CODE || 'mpdggnaz_dzitalinfo_hotel_restaurant_system',
};

export function buildRestUrl(params = {}) {
  const trimmedBase = String(API_CONFIG.apiBase || '').trim().replace(/\/+$/, '');
  const endpoint = trimmedBase.endsWith('.php') ? trimmedBase : `${trimmedBase}/api.php`;
  const url = new URL(endpoint);

  url.searchParams.set('module', 'rest');
  url.searchParams.set('key', API_CONFIG.authKey);
  url.searchParams.set('pswd', API_CONFIG.authPswd);

  if (API_CONFIG.clientCode) {
    url.searchParams.set('client_code', API_CONFIG.clientCode);
  }

  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && String(value) !== '') {
      url.searchParams.set(key, String(value));
    }
  });

  return url.toString();
}