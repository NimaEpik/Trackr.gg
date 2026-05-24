import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import api from '../api/axios';
import { getApiErrorMessage } from '../api/errors';
import { getPlatformIcon } from '../constants/gameOptions';
import { formatLastUpdated } from '../utils/dates';

const COLORS = {
  bg: '#0D0D1A',
  border: '#2E2E45',
  card: '#1E1E2E',
  inputBg: '#1E1E2E',
  white: '#FFFFFF',
  grey: '#AAAAAA',
  accent: '#2B2BFF',
  danger: '#EF4444',
  chevron: '#8E8E8E',
};

function StatusBadge({ status }) {
  const isPlaying = status === 'Playing';
  return (
    <View
      style={[
        styles.badge,
        isPlaying ? styles.statusPlaying : styles.statusOther,
      ]}
    >
      <Text style={[styles.badgeText, isPlaying && styles.statusPlayingText]}>{status}</Text>
    </View>
  );
}

export default function GameDetail() {
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const gameId = Array.isArray(id) ? id[0] : id;

  const [game, setGame] = useState(null);
  const [loading, setLoading] = useState(true);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const loadGame = useCallback(async () => {
    if (!gameId) return;
    try {
      const { data } = await api.get(`/games/${gameId}`);
      setGame(data.game);
    } catch {
      router.replace('/home');
    } finally {
      setLoading(false);
    }
  }, [gameId, router]);

  useFocusEffect(
    useCallback(() => {
      setLoading(true);
      loadGame();
    }, [loadGame])
  );

  const handleDelete = async () => {
    if (!gameId) return;
    setDeleting(true);
    try {
      await api.delete(`/games/${gameId}`);
      setDeleteOpen(false);
      router.replace('/home');
    } catch (error) {
      Alert.alert('Error', getApiErrorMessage(error, 'Failed to delete game.'));
    } finally {
      setDeleting(false);
    }
  };

  if (loading || !game) {
    return (
      <View style={styles.container}>
        <View style={styles.loadingWrap}>
          <ActivityIndicator color={COLORS.accent} size="large" />
        </View>
      </View>
    );
  }

  const rating = game.rating ?? 0;

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        <View style={styles.coverWrap}>
          {game.cover_image_url ? (
            <Image source={{ uri: game.cover_image_url }} style={styles.cover} contentFit="cover" />
          ) : (
            <View style={[styles.cover, styles.coverPlaceholder]}>
              <Ionicons name="image-outline" size={48} color={COLORS.grey} />
            </View>
          )}
          <SafeAreaView style={styles.coverNav} edges={['top']}>
            <TouchableOpacity onPress={() => router.back()} style={styles.backBtn} hitSlop={12}>
              <Ionicons name="chevron-back" size={28} color={COLORS.chevron} />
            </TouchableOpacity>
          </SafeAreaView>
        </View>

        <View style={styles.body}>
          <Text style={styles.title}>{game.title}</Text>

          <View style={styles.badgeRow}>
            <View style={styles.badge}>
              <Ionicons name={getPlatformIcon(game.platform)} size={14} color={COLORS.grey} />
              <Text style={styles.badgeText}>{game.platform}</Text>
            </View>
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{game.genre}</Text>
            </View>
            <StatusBadge status={game.status} />
          </View>

          <Text style={styles.sectionLabel}>Personal Rating</Text>
          <View style={styles.ratingRow}>
            <View style={styles.starsRow}>
              {[1, 2, 3, 4, 5].map((star) => (
                <Ionicons
                  key={star}
                  name={star <= rating ? 'star' : 'star-outline'}
                  size={26}
                  color={COLORS.accent}
                />
              ))}
            </View>
            <Text style={styles.ratingFraction}>{rating}/5</Text>
          </View>

          <View style={styles.reviewSection}>
            <View style={styles.reviewAccent} />
            <View style={styles.reviewContent}>
              <Text style={styles.reviewTitle}>Review & Notes</Text>
              <Text style={styles.reviewText}>
                {game.review?.trim() ? game.review : 'No review added yet.'}
              </Text>
            </View>
          </View>

          <View style={styles.updatedRow}>
            <Ionicons name="calendar-outline" size={18} color={COLORS.grey} />
            <Text style={styles.updatedText}>
              Last Updated: {formatLastUpdated(game.updated_at)}
            </Text>
          </View>
        </View>
      </ScrollView>

      <SafeAreaView edges={['bottom']} style={styles.bottomBar}>
        <TouchableOpacity
          style={styles.editBtn}
          activeOpacity={0.85}
          onPress={() => router.push({ pathname: '/edit-game', params: { id: String(gameId) } })}
        >
          <Text style={styles.editBtnText}>Edit</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.deleteBtn}
          activeOpacity={0.85}
          onPress={() => setDeleteOpen(true)}
        >
          <Text style={styles.deleteBtnText}>Delete</Text>
        </TouchableOpacity>
      </SafeAreaView>

      <Modal visible={deleteOpen} transparent animationType="fade" onRequestClose={() => setDeleteOpen(false)}>
        <Pressable style={styles.modalOverlay} onPress={() => setDeleteOpen(false)}>
          <Pressable style={styles.modalCard} onPress={(e) => e.stopPropagation()}>
            <View style={styles.modalHeader}>
              <View style={styles.modalTitleRow}>
                <Ionicons name="trash-outline" size={22} color={COLORS.danger} />
                <Text style={styles.modalTitle}>Confirm Deletion</Text>
              </View>
              <TouchableOpacity onPress={() => setDeleteOpen(false)} hitSlop={12}>
                <Ionicons name="close" size={24} color={COLORS.grey} />
              </TouchableOpacity>
            </View>

            <View style={styles.modalPreview}>
              {game.cover_image_url ? (
                <Image source={{ uri: game.cover_image_url }} style={styles.modalCover} contentFit="cover" />
              ) : (
                <View style={[styles.modalCover, styles.coverPlaceholder]}>
                  <Ionicons name="image-outline" size={24} color={COLORS.grey} />
                </View>
              )}
              <View style={styles.modalPreviewText}>
                <Text style={styles.modalGameTitle}>{game.title}</Text>
                <Text style={styles.modalGameMeta}>
                  {game.genre} • {game.platform}
                </Text>
              </View>
            </View>

            <Text style={styles.modalQuestion}>Are you sure you want to delete this game?</Text>
            <Text style={styles.modalWarning}>
              This action will remove all progress tracking and notes. This cannot be undone once confirmed.
            </Text>

            <TouchableOpacity
              style={[styles.confirmDeleteBtn, deleting && styles.btnDisabled]}
              onPress={handleDelete}
              disabled={deleting}
              activeOpacity={0.85}
            >
              {deleting ? (
                <ActivityIndicator color={COLORS.white} />
              ) : (
                <Text style={styles.confirmDeleteText}>Delete Game</Text>
              )}
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.cancelBtn}
              onPress={() => setDeleteOpen(false)}
              activeOpacity={0.85}
            >
              <Text style={styles.cancelBtnText}>Cancel</Text>
            </TouchableOpacity>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  loadingWrap: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  scrollContent: { paddingBottom: 100 },
  coverWrap: { position: 'relative' },
  cover: { width: '100%', height: 200 },
  coverPlaceholder: {
    backgroundColor: COLORS.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
  coverNav: { position: 'absolute', top: 0, left: 0, right: 0 },
  backBtn: { paddingLeft: 12, paddingTop: 4 },
  body: { paddingHorizontal: 20, paddingTop: 20 },
  title: {
    fontFamily: 'SpaceGrotesk_700Bold',
    fontSize: 28,
    color: COLORS.white,
    marginBottom: 14,
  },
  badgeRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 24 },
  badge: {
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
  badgeText: {
    fontFamily: 'SpaceGrotesk_500Medium',
    fontSize: 12,
    color: COLORS.grey,
  },
  statusPlaying: {
    backgroundColor: COLORS.accent,
    borderColor: COLORS.accent,
  },
  statusOther: {
    backgroundColor: COLORS.inputBg,
    borderColor: COLORS.grey,
  },
  statusPlayingText: { color: COLORS.white },
  sectionLabel: {
    fontFamily: 'SpaceGrotesk_500Medium',
    fontSize: 14,
    color: COLORS.grey,
    marginBottom: 10,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 24,
  },
  starsRow: { flexDirection: 'row', gap: 4 },
  ratingFraction: {
    fontFamily: 'SpaceGrotesk_500Medium',
    fontSize: 16,
    color: COLORS.accent,
  },
  reviewSection: {
    flexDirection: 'row',
    marginBottom: 20,
  },
  reviewAccent: {
    width: 4,
    backgroundColor: COLORS.accent,
    borderRadius: 2,
    marginRight: 12,
  },
  reviewContent: { flex: 1 },
  reviewTitle: {
    fontFamily: 'SpaceGrotesk_700Bold',
    fontSize: 18,
    color: COLORS.white,
    marginBottom: 8,
  },
  reviewText: {
    fontFamily: 'SpaceGrotesk_500Medium',
    fontSize: 15,
    color: COLORS.grey,
    lineHeight: 22,
  },
  updatedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 16,
  },
  updatedText: {
    fontFamily: 'SpaceGrotesk_500Medium',
    fontSize: 14,
    color: COLORS.grey,
  },
  bottomBar: {
    flexDirection: 'row',
    gap: 12,
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 8,
    backgroundColor: COLORS.bg,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  editBtn: {
    flex: 1,
    backgroundColor: COLORS.bg,
    borderWidth: 1,
    borderColor: COLORS.accent,
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
  },
  editBtnText: {
    fontFamily: 'SpaceGrotesk_500Medium',
    fontSize: 16,
    color: COLORS.accent,
  },
  deleteBtn: {
    flex: 1,
    backgroundColor: COLORS.bg,
    borderWidth: 1,
    borderColor: COLORS.danger,
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
  },
  deleteBtnText: {
    fontFamily: 'SpaceGrotesk_500Medium',
    fontSize: 16,
    color: COLORS.danger,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.75)',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  modalCard: {
    backgroundColor: COLORS.card,
    borderRadius: 16,
    padding: 20,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  modalTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  modalTitle: {
    fontFamily: 'SpaceGrotesk_700Bold',
    fontSize: 18,
    color: COLORS.white,
  },
  modalPreview: {
    flexDirection: 'row',
    gap: 12,
    backgroundColor: COLORS.bg,
    borderRadius: 12,
    padding: 12,
    marginBottom: 16,
  },
  modalCover: { width: 48, height: 64, borderRadius: 8 },
  modalPreviewText: { flex: 1, justifyContent: 'center' },
  modalGameTitle: {
    fontFamily: 'SpaceGrotesk_700Bold',
    fontSize: 16,
    color: COLORS.white,
    marginBottom: 4,
  },
  modalGameMeta: {
    fontFamily: 'SpaceGrotesk_500Medium',
    fontSize: 13,
    color: COLORS.grey,
  },
  modalQuestion: {
    fontFamily: 'SpaceGrotesk_500Medium',
    fontSize: 16,
    color: COLORS.white,
    marginBottom: 8,
  },
  modalWarning: {
    fontFamily: 'SpaceGrotesk_500Medium',
    fontSize: 14,
    color: COLORS.grey,
    lineHeight: 20,
    marginBottom: 20,
  },
  confirmDeleteBtn: {
    backgroundColor: COLORS.danger,
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    marginBottom: 10,
  },
  confirmDeleteText: {
    fontFamily: 'SpaceGrotesk_700Bold',
    fontSize: 16,
    color: COLORS.white,
  },
  cancelBtn: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    backgroundColor: 'transparent',
  },
  cancelBtnText: {
    fontFamily: 'SpaceGrotesk_500Medium',
    fontSize: 16,
    color: COLORS.white,
  },
  btnDisabled: { opacity: 0.7 },
});
