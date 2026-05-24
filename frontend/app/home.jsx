import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { SafeAreaView } from 'react-native-safe-area-context';
import api from '../api/axios';
import { getApiDebugLabel } from '../api/config';
import { getApiErrorMessage } from '../api/errors';
import { clearSession } from '../api/session';
import { FILTER_TABS, getPlatformIcon, getStatusIcon } from '../constants/gameOptions';

const COLORS = {
  bg: '#0D0D1A',
  border: '#2E2E45',
  card: '#2E2E45',
  inputBg: '#1E1E2E',
  white: '#FFFFFF',
  grey: '#AAAAAA',
  accent: '#2B2BFF',
};

export default function Home() {
  const router = useRouter();
  const [name, setName] = useState('Gamer');
  const [games, setGames] = useState([]);
  const [activeTab, setActiveTab] = useState('All');
  const [loading, setLoading] = useState(true);
  const [apiOffline, setApiOffline] = useState(false);
  const [loadError, setLoadError] = useState(null);

  const loadData = useCallback(async () => {
    try {
      setApiOffline(false);
      setLoadError(null);
      const cached = await AsyncStorage.getItem('user');
      if (cached) {
        const user = JSON.parse(cached);
        if (user.name) setName(user.name);
      }

      const [userRes, gamesRes] = await Promise.all([
        api.get('/user'),
        api.get('/games'),
      ]);

      if (userRes.data.user?.name) {
        setName(userRes.data.user.name);
        await AsyncStorage.setItem('user', JSON.stringify(userRes.data.user));
      }

      setGames(gamesRes.data.games ?? []);
    } catch (error) {
      const status = error.response?.status;

      if (status === 401) {
        await clearSession();
        router.replace('/login');
        return;
      }

      const token = await AsyncStorage.getItem('token');
      if (!token) {
        router.replace('/login');
        return;
      }

      if (!error.response) {
        setApiOffline(true);
        setLoadError(getApiErrorMessage(error, 'Cannot reach the API.'));
      } else {
        setLoadError(getApiErrorMessage(error, 'Could not load your games.'));
      }
    } finally {
      setLoading(false);
    }
  }, [router]);

  useFocusEffect(
    useCallback(() => {
      setLoading(true);
      loadData();
    }, [loadData])
  );

  const playingCount = games.filter((g) => g.status === 'Playing').length;
  const filteredGames =
    activeTab === 'All' ? games : games.filter((g) => g.status === activeTab);
  const hasGames = games.length > 0;

  const goToAddGame = () => router.push('/addgame');

  const renderGameCard = ({ item }) => (
    <TouchableOpacity
      style={styles.gameCard}
      activeOpacity={0.85}
      onPress={() => router.push({ pathname: '/game-detail', params: { id: String(item.id) } })}
    >
      {item.cover_image_url ? (
        <Image source={{ uri: item.cover_image_url }} style={styles.coverImage} contentFit="cover" />
      ) : (
        <View style={[styles.coverImage, styles.coverPlaceholder]}>
          <Ionicons name="image-outline" size={28} color={COLORS.grey} />
        </View>
      )}
      <View style={styles.gameInfo}>
        <Text style={styles.gameTitle} numberOfLines={2}>
          {item.title}
        </Text>
        <View style={styles.badgeRow}>
          <View style={styles.platformBadge}>
            <Ionicons name={getPlatformIcon(item.platform)} size={14} color={COLORS.grey} />
            <Text style={styles.badgeText}>{item.platform}</Text>
          </View>
          <View style={styles.statusBadge}>
            <Ionicons name={getStatusIcon(item.status)} size={12} color={COLORS.grey} />
            <Text style={styles.badgeText}>{item.status}</Text>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>
            Trackr<Text style={styles.headerAccent}>.gg</Text>
          </Text>
          <View style={styles.headerBorder} />
        </View>

        {loading ? (
          <View style={styles.loadingWrap}>
            <ActivityIndicator color={COLORS.accent} size="large" />
          </View>
        ) : (
          <>
            {loadError ? (
              <View style={styles.offlineBanner}>
                <Ionicons
                  name={apiOffline ? 'cloud-offline-outline' : 'alert-circle-outline'}
                  size={18}
                  color="#FCA5A5"
                />
                <View style={styles.offlineTextWrap}>
                  <Text style={styles.offlineText}>{loadError}</Text>
                  <Text style={styles.offlineMeta}>{getApiDebugLabel()}</Text>
                  <TouchableOpacity style={styles.retryBtn} onPress={loadData} activeOpacity={0.85}>
                    <Text style={styles.retryText}>Retry</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ) : null}
            <View style={styles.greetingSection}>
              <Text style={styles.greeting}>Hey, {name}!</Text>
              <Text style={styles.greetingSub}>
                You have {playingCount} {playingCount === 1 ? 'game' : 'games'} currently active.
              </Text>
            </View>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.tabsRow}
              style={styles.tabsScroll}
            >
              {FILTER_TABS.map((tab) => {
                const isActive = activeTab === tab;
                return (
                  <TouchableOpacity
                    key={tab}
                    onPress={() => setActiveTab(tab)}
                    activeOpacity={0.85}
                    style={styles.tabTouchable}
                  >
                    {isActive ? (
                      <LinearGradient
                        colors={['#2B2BFF', '#7B5CF5']}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 0 }}
                        style={styles.tabActive}
                      >
                        <Text style={styles.tabTextActive}>{tab}</Text>
                      </LinearGradient>
                    ) : (
                      <View style={styles.tabInactive}>
                        <Text style={styles.tabTextInactive}>{tab}</Text>
                      </View>
                    )}
                  </TouchableOpacity>
                );
              })}
            </ScrollView>

            {!hasGames ? (
              <ScrollView contentContainerStyle={styles.emptyScroll} showsVerticalScrollIndicator={false}>
                <View style={styles.emptyState}>
                  <Text style={styles.emptyTitle}>No games yet.</Text>
                  <Text style={styles.emptyBody}>
                    Start building your backlog. Track what you&apos;re playing, what you&apos;ve finished, and
                    what&apos;s next.
                  </Text>
                  <TouchableOpacity style={styles.emptyButton} onPress={goToAddGame} activeOpacity={0.85}>
                    <Ionicons name="add" size={22} color={COLORS.white} />
                    <Text style={styles.emptyButtonText}>Add your first game</Text>
                  </TouchableOpacity>
                </View>
              </ScrollView>
            ) : filteredGames.length === 0 ? (
              <View style={styles.filteredEmpty}>
                <Text style={styles.emptyTitle}>No games here.</Text>
                <Text style={styles.emptyBody}>Try another filter or add a new game.</Text>
              </View>
            ) : (
              <FlatList
                style={styles.gameList}
                data={filteredGames}
                keyExtractor={(item) => String(item.id)}
                renderItem={renderGameCard}
                contentContainerStyle={styles.listContent}
                showsVerticalScrollIndicator={false}
              />
            )}

            {hasGames && (
              <TouchableOpacity style={styles.fab} onPress={goToAddGame} activeOpacity={0.9}>
                <Ionicons name="add" size={28} color={COLORS.white} />
              </TouchableOpacity>
            )}
          </>
        )}

        <View style={styles.bottomNav}>
          <View style={styles.bottomNavBorder} />
          <TouchableOpacity style={styles.navItem} activeOpacity={1}>
            <Ionicons name="home" size={22} color={COLORS.accent} />
            <Text style={styles.navTextActive}>Home</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.navItem}
            activeOpacity={0.85}
            onPress={() => router.push('/profile')}
          >
            <Ionicons name="person-outline" size={22} color={COLORS.white} />
            <Text style={styles.navTextInactive}>Profile</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  safeArea: {
    flex: 1,
  },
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
  headerAccent: {
    color: COLORS.accent,
  },
  headerBorder: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 1,
    backgroundColor: COLORS.border,
    opacity: 0.4,
  },
  loadingWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  offlineBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginHorizontal: 20,
    marginTop: 12,
    padding: 12,
    borderRadius: 10,
    backgroundColor: 'rgba(239, 68, 68, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.35)',
  },
  offlineTextWrap: {
    flex: 1,
    gap: 6,
  },
  offlineText: {
    fontFamily: 'SpaceGrotesk_500Medium',
    fontSize: 13,
    color: '#FCA5A5',
    lineHeight: 18,
  },
  offlineMeta: {
    fontFamily: 'SpaceGrotesk_500Medium',
    fontSize: 11,
    color: COLORS.grey,
  },
  retryBtn: {
    alignSelf: 'flex-start',
    marginTop: 4,
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 8,
    backgroundColor: COLORS.accent,
  },
  retryText: {
    fontFamily: 'SpaceGrotesk_700Bold',
    fontSize: 13,
    color: COLORS.white,
  },
  greetingSection: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 12,
  },
  greeting: {
    fontFamily: 'SpaceGrotesk_700Bold',
    fontSize: 26,
    color: COLORS.white,
    marginBottom: 6,
  },
  greetingSub: {
    fontFamily: 'SpaceGrotesk_500Medium',
    fontSize: 15,
    color: COLORS.grey,
  },
  tabsScroll: {
    flexGrow: 0,
    marginBottom: 12,
  },
  tabsRow: {
    paddingHorizontal: 20,
    gap: 10,
  },
  tabTouchable: {
    borderRadius: 20,
    overflow: 'hidden',
  },
  tabActive: {
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 20,
  },
  tabInactive: {
    backgroundColor: COLORS.inputBg,
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 20,
  },
  tabTextActive: {
    fontFamily: 'SpaceGrotesk_500Medium',
    fontSize: 14,
    color: COLORS.white,
  },
  tabTextInactive: {
    fontFamily: 'SpaceGrotesk_500Medium',
    fontSize: 14,
    color: COLORS.grey,
  },
  gameList: {
    flex: 1,
  },
  filteredEmpty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 28,
    paddingBottom: 100,
  },
  emptyScroll: {
    flexGrow: 1,
    paddingHorizontal: 28,
    paddingBottom: 100,
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 48,
  },
  emptyTitle: {
    fontFamily: 'SpaceGrotesk_700Bold',
    fontSize: 22,
    color: COLORS.white,
    textAlign: 'center',
    marginBottom: 12,
  },
  emptyBody: {
    fontFamily: 'SpaceGrotesk_500Medium',
    fontSize: 15,
    color: COLORS.grey,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 28,
  },
  emptyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLORS.bg,
    borderWidth: 1,
    borderColor: COLORS.white,
    borderRadius: 14,
    paddingHorizontal: 22,
    paddingVertical: 14,
  },
  emptyButtonText: {
    fontFamily: 'SpaceGrotesk_500Medium',
    fontSize: 16,
    color: COLORS.white,
  },
  listContent: {
    paddingHorizontal: 20,
    paddingBottom: 120,
    gap: 12,
  },
  gameCard: {
    flexDirection: 'row',
    backgroundColor: COLORS.card,
    borderRadius: 14,
    padding: 12,
    gap: 14,
  },
  coverImage: {
    width: 60,
    height: 80,
    borderRadius: 8,
  },
  coverPlaceholder: {
    backgroundColor: COLORS.inputBg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  gameInfo: {
    flex: 1,
    justifyContent: 'center',
    gap: 10,
  },
  gameTitle: {
    fontFamily: 'SpaceGrotesk_700Bold',
    fontSize: 17,
    color: COLORS.white,
  },
  badgeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  platformBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.inputBg,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.bg,
    borderWidth: 1,
    borderColor: COLORS.grey,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  badgeText: {
    fontFamily: 'SpaceGrotesk_500Medium',
    fontSize: 12,
    color: COLORS.grey,
  },
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 88,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: COLORS.accent,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
  },
  bottomNav: {
    flexDirection: 'row',
    backgroundColor: COLORS.bg,
    paddingTop: 10,
    paddingBottom: 8,
    borderTopWidth: 0,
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
  navItem: {
    flex: 1,
    alignItems: 'center',
    gap: 4,
    paddingVertical: 6,
  },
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
