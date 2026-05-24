import AsyncStorage from '@react-native-async-storage/async-storage';
import api from './axios';

export async function clearSession() {
  await AsyncStorage.multiRemove(['token', 'user']);
}

export async function saveSession(token, user) {
  await AsyncStorage.setItem('token', token);
  if (user) {
    await AsyncStorage.setItem('user', JSON.stringify(user));
  }
}

/** Confirms the token works before leaving the login screen. */
export async function verifySession() {
  const { data } = await api.get('/user');
  return data.user ?? null;
}
