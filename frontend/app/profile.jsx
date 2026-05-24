import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { SafeAreaView } from 'react-native-safe-area-context';
import api from '../api/axios';

const COLORS = {
  bg: '#0D0D1A',
  border: '#2E2E45',
  white: '#FFFFFF',
  grey: '#AAAAAA',
  accent: '#2B2BFF',
};

export default function Profile() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const { data } = await api.get('/user');
        setName(data.user?.name ?? '');
        setEmail(data.user?.email ?? '');
      } catch {
        router.replace('/login');
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [router]);

  const handleLogout = async () => {
    try {
      await api.post('/logout');
    } catch {
      /* ignore */
    }
    await AsyncStorage.multiRemove(['token', 'user']);
    router.replace('/login');
  };

  return (
    <View style={styles.container}>
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>
            Trackr<Text style={styles.headerAccent}>.gg</Text>
          </Text>
          <View style={styles.headerBorder} />
        </View>

        <View style={styles.content}>
          {loading ? (
            <ActivityIndicator color={COLORS.accent} size="large" />
          ) : (
            <>
              <Text style={styles.name}>{name}</Text>
              <Text style={styles.email}>{email}</Text>
              <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout} activeOpacity={0.85}>
                <Text style={styles.logoutText}>Log Out</Text>
              </TouchableOpacity>
            </>
          )}
        </View>

        <View style={styles.bottomNav}>
          <View style={styles.bottomNavBorder} />
          <TouchableOpacity style={styles.navItem} onPress={() => router.replace('/home')} activeOpacity={0.85}>
            <Ionicons name="home-outline" size={22} color={COLORS.white} />
            <Text style={styles.navTextInactive}>Home</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.navItem} activeOpacity={1}>
            <Ionicons name="person" size={22} color={COLORS.accent} />
            <Text style={styles.navTextActive}>Profile</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  safeArea: { flex: 1 },
  header: {
    backgroundColor: COLORS.bg,
    paddingTop: 8,
    paddingBottom: 12,
    alignItems: 'center',
  },
  headerTitle: {
    fontFamily: 'SpaceGrotesk_700Bold',
    fontSize: 22,
    color: COLORS.white,
  },
  headerAccent: { color: COLORS.accent },
  headerBorder: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 1,
    backgroundColor: COLORS.border,
    opacity: 0.4,
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 28,
  },
  name: {
    fontFamily: 'SpaceGrotesk_700Bold',
    fontSize: 26,
    color: COLORS.white,
    marginBottom: 8,
  },
  email: {
    fontFamily: 'SpaceGrotesk_500Medium',
    fontSize: 16,
    color: COLORS.grey,
    marginBottom: 32,
  },
  logoutBtn: {
    backgroundColor: COLORS.accent,
    borderRadius: 14,
    paddingHorizontal: 28,
    paddingVertical: 14,
  },
  logoutText: {
    fontFamily: 'SpaceGrotesk_500Medium',
    fontSize: 16,
    color: COLORS.white,
  },
  bottomNav: {
    flexDirection: 'row',
    backgroundColor: COLORS.bg,
    paddingTop: 10,
    paddingBottom: 8,
  },
  bottomNavBorder: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 1,
    backgroundColor: COLORS.border,
    opacity: 0.4,
  },
  navItem: { flex: 1, alignItems: 'center', gap: 4, paddingVertical: 6 },
  navTextActive: {
    fontFamily: 'SpaceGrotesk_500Medium',
    fontSize: 12,
    color: COLORS.accent,
  },
  navTextInactive: {
    fontFamily: 'SpaceGrotesk_500Medium',
    fontSize: 12,
    color: COLORS.white,
  },
});
