import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';
import { useState } from 'react';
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
import { getApiErrorMessage } from '../api/errors';
import { createGame } from '../api/games';
import { GENRES, PLATFORMS, STATUSES } from '../constants/gameOptions';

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

export default function AddGame() {
  const router = useRouter();
  const [title, setTitle] = useState('');
  const [genre, setGenre] = useState(GENRES[0]);
  const [platform, setPlatform] = useState(PLATFORMS[0]);
  const [status, setStatus] = useState(STATUSES[0]);
  const [rating, setRating] = useState(0);
  const [review, setReview] = useState('');
  const [coverUri, setCoverUri] = useState(null);
  const [coverMime, setCoverMime] = useState('image/jpeg');
  const [pickerOpen, setPickerOpen] = useState(null);
  const [saving, setSaving] = useState(false);

  const pickCover = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert('Permission needed', 'Allow photo library access to upload cover art.');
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
    }
  };

  const handleSave = async () => {
    if (!title.trim()) {
      Alert.alert('Error', 'Please enter a game title.');
      return;
    }

    setSaving(true);
    try {
      await createGame(
        { title, genre, platform, status, rating, review },
        coverUri,
        coverMime
      );
      router.replace('/home');
    } catch (error) {
      Alert.alert('Error', getApiErrorMessage(error, 'Failed to save game. Please try again.'));
    } finally {
      setSaving(false);
    }
  };

  const renderPickerModal = () => {
    if (!pickerOpen) return null;
    const options = pickerOpen === 'genre' ? GENRES : pickerOpen === 'platform' ? PLATFORMS : STATUSES;
    const value = pickerOpen === 'genre' ? genre : pickerOpen === 'platform' ? platform : status;
    const setValue =
      pickerOpen === 'genre' ? setGenre : pickerOpen === 'platform' ? setPlatform : setStatus;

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

  return (
    <View style={styles.container}>
      <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn} hitSlop={12}>
            <Ionicons name="chevron-back" size={26} color={COLORS.chevron} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Add New Game</Text>
          <View style={styles.headerSpacer} />
          <View style={styles.headerBorder} />
        </View>

        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <Text style={styles.sectionLabel}>GAME VISUALS</Text>
          <TouchableOpacity style={styles.uploadCard} onPress={pickCover} activeOpacity={0.85}>
            {coverUri ? (
              <Image source={{ uri: coverUri }} style={styles.uploadPreview} contentFit="cover" />
            ) : (
              <>
                <Ionicons name="image-outline" size={40} color={COLORS.accent} />
                <Text style={styles.uploadTitle}>Upload Cover Art</Text>
                <Text style={styles.uploadHint}>Supports JPG, PNG (Max 5MB)</Text>
              </>
            )}
          </TouchableOpacity>

          <Text style={styles.fieldLabel}>GAME TITLE</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter game title"
            placeholderTextColor="#6B7280"
            value={title}
            onChangeText={setTitle}
          />

          <Text style={styles.fieldLabel}>GENRE</Text>
          <TouchableOpacity style={styles.select} onPress={() => setPickerOpen('genre')} activeOpacity={0.85}>
            <Text style={styles.selectText}>{genre}</Text>
            <Ionicons name="chevron-down" size={20} color={COLORS.grey} />
          </TouchableOpacity>

          <Text style={styles.fieldLabel}>PLATFORM</Text>
          <TouchableOpacity style={styles.select} onPress={() => setPickerOpen('platform')} activeOpacity={0.85}>
            <Text style={styles.selectText}>{platform}</Text>
            <Ionicons name="chevron-down" size={20} color={COLORS.grey} />
          </TouchableOpacity>

          <Text style={styles.fieldLabel}>CURRENT STATUS</Text>
          <TouchableOpacity style={styles.select} onPress={() => setPickerOpen('status')} activeOpacity={0.85}>
            <Text style={styles.selectText}>{status}</Text>
            <Ionicons name="chevron-down" size={20} color={COLORS.grey} />
          </TouchableOpacity>

          <Text style={styles.fieldLabel}>PERSONAL RATING</Text>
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
            <Text style={styles.ratingValue}>{rating > 0 ? `${rating}.0` : '0.0'}</Text>
          </View>

          <View style={styles.reviewLabelRow}>
            <Text style={styles.fieldLabel}>REVIEW & NOTES</Text>
            <Text style={styles.optional}>Optional</Text>
          </View>
          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder="What are your thoughts on this game so far?"
            placeholderTextColor="#6B7280"
            value={review}
            onChangeText={setReview}
            multiline
            textAlignVertical="top"
          />

          <TouchableOpacity
            style={[styles.saveButton, saving && styles.saveDisabled]}
            onPress={handleSave}
            disabled={saving}
            activeOpacity={0.85}
          >
            {saving ? (
              <ActivityIndicator color={COLORS.white} />
            ) : (
              <>
                <Ionicons name="add" size={22} color={COLORS.white} />
                <Text style={styles.saveText}>Save Game</Text>
              </>
            )}
          </TouchableOpacity>
        </ScrollView>
      </SafeAreaView>
      {renderPickerModal()}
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
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.bg,
    paddingHorizontal: 12,
    paddingBottom: 14,
    paddingTop: 8,
  },
  backBtn: {
    width: 40,
    alignItems: 'flex-start',
  },
  headerTitle: {
    flex: 1,
    fontFamily: 'SpaceGrotesk_700Bold',
    fontSize: 18,
    color: COLORS.white,
    textAlign: 'center',
  },
  headerSpacer: {
    width: 40,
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
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 32,
  },
  sectionLabel: {
    fontFamily: 'SpaceGrotesk_500Medium',
    fontSize: 12,
    color: COLORS.grey,
    letterSpacing: 0.5,
    marginBottom: 10,
  },
  uploadCard: {
    backgroundColor: COLORS.card,
    borderWidth: 1.5,
    borderColor: COLORS.accent,
    borderStyle: 'dashed',
    borderRadius: 14,
    minHeight: 160,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 22,
    overflow: 'hidden',
  },
  uploadPreview: {
    width: '100%',
    height: 200,
  },
  uploadTitle: {
    fontFamily: 'SpaceGrotesk_500Medium',
    fontSize: 16,
    color: COLORS.white,
    marginTop: 10,
  },
  uploadHint: {
    fontFamily: 'SpaceGrotesk_500Medium',
    fontSize: 13,
    color: COLORS.grey,
    marginTop: 4,
  },
  fieldLabel: {
    fontFamily: 'SpaceGrotesk_500Medium',
    fontSize: 12,
    color: COLORS.grey,
    letterSpacing: 0.5,
    marginBottom: 8,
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
  select: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.inputBg,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 14,
    marginBottom: 18,
  },
  selectText: {
    fontFamily: 'SpaceGrotesk_500Medium',
    fontSize: 16,
    color: COLORS.white,
    flex: 1,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 18,
  },
  starsRow: {
    flexDirection: 'row',
    gap: 4,
  },
  ratingValue: {
    fontFamily: 'SpaceGrotesk_500Medium',
    fontSize: 16,
    color: COLORS.grey,
  },
  reviewLabelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  optional: {
    fontFamily: 'SpaceGrotesk_500Medium',
    fontSize: 12,
    color: COLORS.grey,
  },
  textArea: {
    minHeight: 120,
    marginBottom: 24,
  },
  saveButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: COLORS.accent,
    borderRadius: 14,
    paddingVertical: 16,
  },
  saveDisabled: {
    opacity: 0.7,
  },
  saveText: {
    fontFamily: 'SpaceGrotesk_700Bold',
    fontSize: 17,
    color: COLORS.white,
  },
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
  modalOption: {
    paddingHorizontal: 20,
    paddingVertical: 14,
  },
  modalOptionActive: {
    backgroundColor: COLORS.card,
  },
  modalOptionText: {
    fontFamily: 'SpaceGrotesk_500Medium',
    fontSize: 16,
    color: COLORS.grey,
  },
  modalOptionTextActive: {
    color: COLORS.white,
  },
});
