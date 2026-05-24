import { getApiBaseUrl, getApiDebugLabel } from './config';

export function getApiErrorMessage(error, fallback) {
  if (!error.response) {
    const apiUrl = getApiBaseUrl();
    if (error.code === 'ECONNABORTED') {
      return `Request timed out reaching ${apiUrl}. Make sure Laravel is running.`;
    }
    if (error.message === 'Network Error' || error.code === 'ERR_NETWORK') {
      return (
        `Cannot reach the API at ${apiUrl}.\n\n` +
        `Detected: ${getApiDebugLabel()}\n\n` +
        'Quick fix:\n' +
        '1. Run start-dev.bat (keep the Laravel window open)\n' +
        '2. Or: cd backend && php artisan serve --host=0.0.0.0 --port=8000\n' +
        '3. Android emulator uses 10.0.2.2 — do not use tunnel mode for the API\n' +
        '4. Physical phone: same Wi‑Fi as PC; run allow-firewall.bat once as Admin\n' +
        '5. Reload Expo (shake device → Reload)'
      );
    }
    return error.message || fallback;
  }

  const data = error.response.data;
  if (!data) return fallback;
  if (typeof data.message === 'string') return data.message;
  if (typeof data.error === 'string') return data.error;
  if (data.errors && typeof data.errors === 'object') {
    return Object.values(data.errors).flat().join('\n');
  }
  return fallback;
}
