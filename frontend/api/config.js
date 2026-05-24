import Constants from 'expo-constants';
import { Platform } from 'react-native';

const API_PORT = 8000;
const API_PATH = '/api';

function buildUrl(host) {
  return `http://${host}:${API_PORT}${API_PATH}`;
}

function getDebuggerHost() {
  const raw =
    Constants.expoGoConfig?.hostUri ??
    Constants.expoGoConfig?.debuggerHost ??
    Constants.expoConfig?.hostUri ??
    Constants.manifest2?.extra?.expoClient?.debuggerHost;

  if (!raw) return null;
  // hostUri can be "192.168.1.5:8081" or "exp://192.168.1.5:8081"
  const withoutScheme = raw.replace(/^[a-z]+:\/\//i, '');
  const host = withoutScheme.split(':')[0];
  return host || null;
}

function isLoopback(host) {
  return host === 'localhost' || host === '127.0.0.1' || host === '::1';
}

function isTunnelHost(host) {
  return host.includes('exp.direct') || host.includes('tunnel') || host.includes('ngrok');
}

/**
 * Resolves the Laravel API base URL for the current runtime.
 * Emulator/simulator hosts are chosen before Metro LAN IP (debuggerHost).
 */
export function getApiBaseUrl() {
  if (process.env.EXPO_PUBLIC_API_URL) {
    return process.env.EXPO_PUBLIC_API_URL.replace(/\/$/, '');
  }

  const isPhysicalDevice = Constants.isDevice;
  const debuggerHost = getDebuggerHost();

  // Android emulator must use the host loopback alias, not the PC's LAN IP.
  if (Platform.OS === 'android' && !isPhysicalDevice) {
    return buildUrl('10.0.2.2');
  }

  // iOS simulator reaches the host via loopback.
  if (Platform.OS === 'ios' && !isPhysicalDevice) {
    return buildUrl('127.0.0.1');
  }

  // Expo Go on a real device: same machine as Metro (LAN IP from QR / dev server).
  if (debuggerHost && !isLoopback(debuggerHost) && !isTunnelHost(debuggerHost)) {
    return buildUrl(debuggerHost);
  }

  // Tunnel mode (exp.direct): Laravel is still on your PC — use the hostUri if available.
  if (debuggerHost && isTunnelHost(debuggerHost)) {
    return buildUrl('192.168.254.109');
  }

  // Last resort when Metro host is missing (update if your Wi‑Fi IP changes).
  return buildUrl('192.168.254.109');
}

export function getApiDebugLabel() {
  const device = Constants.isDevice ? 'physical' : 'emulator/simulator';
  return `${getApiBaseUrl()} (${Platform.OS}, ${device})`;
}
