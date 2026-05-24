import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import api from '../api/axios';
import { getApiErrorMessage } from '../api/errors';
import { updateGame } from '../api/games';
import { GENRES, PLATFORMS, STATUSES } from '../constants/gameOptions';
import { formatLastSynced } from '../utils/dates';

const COLORS = {
  bg: '#0D0D1A',
  border: '#2E2E45',
  card: '#2E2E45',
  inputBg: '#1E1E2E',
  white: '#FFFFFF',
  grey: '#AAAAAA',
  accent: '#2B2BFF',
  chevron: '#8E8E8E',
};

const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

export default function EditGame() {
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const gameId = Array.isArray(id) ? id[0] : id;

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [updatedAt, setUpdatedAt] = useState(null);

  const [title, setTitle] = useState('');
  const [genre, setGenre] = useState(GENRES[0]);
  const [platform, setPlatform] = useState(PLATFORMS[0]);
  const [status, setStatus] = useState(STATUSES[0]);
  const [rating, setRating] = useState(0);
  const [review, setReview] = useState('');
  const [coverUri, setCoverUri] = useState(null);
  const [coverMime, setCoverMime] = useState('image/jpeg');
  const [existingCoverUrl, setExistingCoverUrl] = useState(null);
  const [coverChanged, setCoverChanged] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(null);

  useEffect(() => {
    if (!gameId) return;
    api
      .get(`/games/${gameId}`)
      .then((res) => {
        const g = res.data.game;
        setTitle(g.title ?? '');
        setGenre(g.genre ?? GENRES[0]);
        setPlatform(g.platform ?? PLATFORMS[0]);
        setStatus(g.status ?? STATUSES[0]);
        setRating(g.rating ?? 0);
        setReview(g.review ?? '');
        setExistingCoverUrl(g.cover_image_url ?? null);
        setUpdatedAt(g.updated_at ?? null);
      })
      .catch(() => router.back())
      .finally(() => setLoading(false));
  }, [gameId, router]);

  const pickCover = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert('Permission needed', 'Allow photo library access to change cover art.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [3, 4],
      quality: 0.85,
    });

    if (!result.canceled && result.assets[0]) {
      const asset = result.assets[0];
      if (asset.fileSize && asset.fileSize > MAX_IMAGE_BYTES) {
        Alert.alert('File too large', 'Cover image must be 5MB or less.');
        return;
      }
      setCoverUri(asset.uri);
      setCoverMime(asset.mimeType ?? 'image/jpeg');
      setCoverChanged(true);
    }
  };

  const handleUpdate = async () => {
    if (!title.trim()) {
      Alert.alert('Error', 'Please enter a game title.');
      return;
    }

    setSaving(true);
    try {
      await updateGame(
        gameId,
        { title, genre, platform, status, rating, review },
        { coverChanged, coverUri, coverMime }
      );
      router.back();
    } catch (error) {
      Alert.alert('Error', getApiErrorMessage(error, 'Failed to update game.'));
    } finally {
      setSaving(false);
    }
  };

  const displayCover = coverChanged && coverUri ? coverUri : existingCoverUrl;

  const renderPickerModal = () => {
    if (!pickerOpen) return null;
    const options = pickerOpen === 'genre' ? GENRES : PLATFORMS;
    const value = pickerOpen === 'genre' ? genre : platform;
    const setValue = pickerOpen === 'genre' ? setGenre : setPlatform;

    return (
      <Modal visible transparent animationType="fade" onRequestClose={() => setPickerOpen(null)}>
        <Pressable style={styles.modalOverlay} onPress={() => setPickerOpen(null)}>
          <View style={styles.modalSheet}>
            <ScrollView>
              {options.map((option) => (
                <TouchableOpacity
                  key={option}
                  style={[styles.modalOption, value === option && styles.modalOptionActive]}
                  onPress={() => {
                    setValue(option);
                    setPickerOpen(null);
                  }}
                >
                  <Text
                    style={[styles.modalOptionText, value === option && styles.modalOptionTextActive]}
                  >
                    {option}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </Pressable>
      </Modal>
    );
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <View style={styles.loadingWrap}>
          <ActivityIndicator color={COLORS.accent} size="large" />
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn} hitSlop={12}>
            <Ionicons name="chevron-back" size={26} color={COLORS.chevron} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Edit Game</Text>
          <View style={styles.headerSpacer} />
          <View style={styles.headerBorder} />
        </View>

        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <Text style={styles.fieldLabel}>Game Cover</Text>
          <TouchableOpacity style={styles.coverWrap} onPress={pickCover} activeOpacity={0.9}>
            {displayCover ? (
              <Image source={{ uri: displayCover }} style={styles.coverImage} contentFit="cover" />
            ) : (
              <View style={[styles.coverImage, styles.coverPlaceholder]}>               
                <Ionicons name="camera" size={36} color={COLORS.accent} />
                <Text style={styles.changeCoverText}>Change Cover</Text>
              </View>
            )}
            {displayCover && (
              <View style={styles.coverOverlay}>
                <Ionicons name="camera" size={32} color={COLORS.accent} />
                <Text style={styles.changeCoverText}>Change Cover</Text>
              </View>
            )}
          </TouchableOpacity>

          <Text style={styles.fieldLabel}>Game Title</Text>
          <TextInput
            style={styles.input}
            value={title}
            onChangeText={setTitle}
            placeholderTextColor="#6B7280"
          />

          <View style={styles.row}>
            <View style={styles.half}>
              <Text style={styles.fieldLabel}>Genre</Text>
              <TouchableOpacity style={styles.select} onPress={() => setPickerOpen('genre')} activeOpacity={0.85}>
                <Text style={styles.selectText} numberOfLines={1}>
                  {genre}
                </Text>
                <Ionicons name="chevron-down" size={18} color={COLORS.grey} />
              </TouchableOpacity>
            </View>
            <View style={styles.half}>
              <Text style={styles.fieldLabel}>Platform</Text>
              <TouchableOpacity style={styles.select} onPress={() => setPickerOpen('platform')} activeOpacity={0.85}>
                <Text style={styles.selectText}>{platform}</Text>
                <Ionicons name="chevron-down" size={18} color={COLORS.grey} />
              </TouchableOpacity>
            </View>
          </View>

          <Text style={styles.fieldLabel}>Status</Text>
          <View style={styles.statusRow}>
            {STATUSES.map((s) => {
              const active = status === s;
              return (
                <TouchableOpacity
                  key={s}
                  style={[styles.statusBtn, active && styles.statusBtnActive]}
                  onPress={() => setStatus(s)}
                  activeOpacity={0.85}
                >
                  <Text style={[styles.statusBtnText, active && styles.statusBtnTextActive]}>{s}</Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <Text style={styles.fieldLabel}>Personal Rating</Text>
          <View style={styles.ratingRow}>
            <View style={styles.starsRow}>
              {[1, 2, 3, 4, 5].map((star) => (
                <TouchableOpacity key={star} onPress={() => setRating(star)} hitSlop={8}>
                  <Ionicons
                    name={star <= rating ? 'star' : 'star-outline'}
                    size={28}
                    color={COLORS.accent}
                  />
                </TouchableOpacity>
              ))}
            </View>
            <Text style={styles.ratingFraction}>{rating}/5</Text>
          </View>

          <Text style={styles.fieldLabel}>Review & Notes</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            value={review}
            onChangeText={setReview}
            multiline
            textAlignVertical="top"
            placeholderTextColor="#6B7280"
          />

          <TouchableOpacity
            style={[styles.updateBtn, saving && styles.btnDisabled]}
            onPress={handleUpdate}
            disabled={saving}
            activeOpacity={0.85}
          >
            {saving ? (
              <ActivityIndicator color={COLORS.white} />
            ) : (
              <Text style={styles.updateBtnText}>Update Game</Text>
            )}
          </TouchableOpacity>

          {updatedAt && (
            <Text style={styles.syncedText}>{formatLastSynced(updatedAt)}</Text>
          )}
        </ScrollView>
      </SafeAreaView>
      {renderPickerModal()}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  safeArea: { flex: 1 },
  loadingWrap: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.bg,
    paddingHorizontal: 12,
    paddingBottom: 14,
    paddingTop: 8,
  },
  backBtn: { width: 40, alignItems: 'flex-start' },
  headerTitle: {
    flex: 1,
    fontFamily: 'SpaceGrotesk_700Bold',
    fontSize: 18,
    color: COLORS.white,
    textAlign: 'center',
  },
  headerSpacer: { width: 40 },
  headerBorder: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 1,
    backgroundColor: COLORS.border,
    opacity: 0.4,
  },
  scrollContent: { paddingHorizontal: 20, paddingTop: 16, paddingBottom: 32 },
  fieldLabel: {
    fontFamily: 'SpaceGrotesk_500Medium',
    fontSize: 12,
    color: COLORS.grey,
    letterSpacing: 0.5,
    marginBottom: 8,
  },
  coverWrap: {
    borderRadius: 18,
    overflow: 'hidden',
    marginBottom: 20,
    position: 'relative',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  coverImage: { width: '100%', height: 210 },
  coverPlaceholder: {
    backgroundColor: COLORS.card,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 18,
  },
  coverOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.42)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  changeCoverText: {
    fontFamily: 'SpaceGrotesk_700Bold',
    fontSize: 16,
    color: COLORS.white,
    marginTop: 10,
  },
  input: {
    backgroundColor: COLORS.inputBg,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 14,
    fontFamily: 'SpaceGrotesk_500Medium',
    fontSize: 16,
    color: COLORS.white,
    marginBottom: 18,
  },
  row: { flexDirection: 'row', gap: 12, marginBottom: 0 },
  half: { flex: 1 },
  select: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.inputBg,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 14,
    marginBottom: 18,
    gap: 8,
  },
  selectText: {
    flex: 1,
    fontFamily: 'SpaceGrotesk_500Medium',
    fontSize: 14,
    color: COLORS.white,
  },
  statusRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 18,
  },
  statusBtn: {
    flex: 1,
    backgroundColor: COLORS.inputBg,
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
  },
  statusBtnActive: { backgroundColor: COLORS.accent },
  statusBtnText: {
    fontFamily: 'SpaceGrotesk_500Medium',
    fontSize: 13,
    color: COLORS.grey,
  },
  statusBtnTextActive: { color: COLORS.white },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 18,
  },
  starsRow: { flexDirection: 'row', gap: 4 },
  ratingFraction: {
    fontFamily: 'SpaceGrotesk_500Medium',
    fontSize: 16,
    color: COLORS.accent,
  },
  textArea: { minHeight: 120, marginBottom: 20 },
  updateBtn: {
    backgroundColor: COLORS.accent,
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: 'center',
  },
  updateBtnText: {
    fontFamily: 'SpaceGrotesk_700Bold',
    fontSize: 17,
    color: COLORS.white,
  },
  syncedText: {
    fontFamily: 'SpaceGrotesk_500Medium',
    fontSize: 13,
    color: COLORS.grey,
    textAlign: 'center',
    marginTop: 14,
  },
  btnDisabled: { opacity: 0.7 },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    backgroundColor: COLORS.inputBg,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    maxHeight: '50%',
    paddingVertical: 12,
  },
  modalOption: { paddingHorizontal: 20, paddingVertical: 14 },
  modalOptionActive: { backgroundColor: COLORS.card },
  modalOptionText: {
    fontFamily: 'SpaceGrotesk_500Medium',
    fontSize: 16,
    color: COLORS.grey,
  },
  modalOptionTextActive: { color: COLORS.white },
});
