import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import { getApiBaseUrl } from './config';

export function getCurrentApiUrl() {
  return getApiBaseUrl();
}

const api = axios.create({
  timeout: 60000,
  headers: {
    Accept: 'application/json',
  },
  transformRequest: [
    (data, headers) => {
      if (data instanceof FormData) {
        clearMultipartContentType(headers);
        return data;
      }
      if (data && typeof data === 'object') {
        if (typeof headers.setContentType === 'function') {
          headers.setContentType('application/json');
        } else {
          headers['Content-Type'] = 'application/json';
        }
        return JSON.stringify(data);
      }
      return data;
    },
  ],
});

function clearMultipartContentType(headers) {
  if (typeof headers.setContentType === 'function') {
    headers.setContentType(false);
    return;
  }
  delete headers['Content-Type'];
  delete headers['content-type'];
}

api.interceptors.request.use(async (config) => {
  config.baseURL = getApiBaseUrl();

  const token = await AsyncStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  if (config.data instanceof FormData) {
    clearMultipartContentType(config.headers);
  }

  return config;
});

export default api;
