import MaskedView from '@react-native-masked-view/masked-view';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { Dimensions, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useRouter } from 'expo-router';

const LOGO = require('../assets/images/GCUBE.png');
const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
const CONTENT_WIDTH = SCREEN_WIDTH - 96;
const LOGO_SIZE = Math.min(SCREEN_WIDTH * 1, 380);
const BRAND_FONT_SIZE = Math.round(SCREEN_WIDTH * 0.14);
const BRAND_LINE_HEIGHT = Math.round(BRAND_FONT_SIZE * 1.1);
const TAGLINE_FONT_SIZE = Math.round(BRAND_FONT_SIZE * 0.50);
const BUTTON_FONT_SIZE = 28;
const BUTTON_VERTICAL_PADDING = 22;

export default function Option() {
  const router = useRouter();

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={['#0F172A', '#111827', '#050816']}
        start={{ x: 0, y: 0.5 }}
        end={{ x: 1, y: 0.5 }}
        style={StyleSheet.absoluteFill}
      />

      <View style={styles.content}>

        <Image source={LOGO} style={styles.logo} contentFit="contain" />

        <View style={styles.brandRow}>
          <Text style={[styles.brandText, styles.track]}>Track</Text>
          <Text style={[styles.brandText, styles.r]}>r</Text>
          <MaskedView
            style={styles.ggMaskWrapper}
            maskElement={
              <Text style={[styles.brandText, styles.ggMask]}>.gg</Text>
            }
          >
            <LinearGradient
              colors={['#3B82F6', '#7C3AED']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
            >
              <Text style={[styles.brandText, styles.ggMask, styles.ggHidden]}>
                .gg
              </Text>
            </LinearGradient>
          </MaskedView>
        </View>

        <Text style={styles.tagline} numberOfLines={1} adjustsFontSizeToFit>
          Your games. Your stats. Your journey.
        </Text>

        <View style={styles.buttons}>

        
          <TouchableOpacity style={styles.signInWrapper} activeOpacity={0.8} onPress={() => router.push('/login')}>
            <LinearGradient
              colors={['#2B2BFF', '#7B5CF5']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.gradientBorder}
            >
              <View style={styles.signInInner}>
                <Text style={styles.signInText}>Sign In</Text>
              </View>
            </LinearGradient>
          </TouchableOpacity>

          <TouchableOpacity style={styles.signUpWrapper} activeOpacity={0.8} onPress={() => router.push('/register')}>
            <LinearGradient
              colors={['#2B2BFF', '#7B5CF5']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.signUpGradient}
            >
              <Text style={styles.signUpText}>Sign Up</Text>
            </LinearGradient>
          </TouchableOpacity>

        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 48,
    paddingTop: Math.round(SCREEN_HEIGHT * 0.06),
    paddingBottom: Math.round(SCREEN_HEIGHT * 0.06),
    gap: 10,
  },
  logo: {
    width: LOGO_SIZE,
    height: LOGO_SIZE,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: -40,
  },
  brandText: {
    fontFamily: 'SpaceGrotesk_500Medium',
    fontSize: BRAND_FONT_SIZE,
    lineHeight: BRAND_LINE_HEIGHT,
    letterSpacing: -1,
  },
  track: {
    color: '#FFFFFF',
  },
  r: {
    color: '#D1D5DB',
  },
  ggMaskWrapper: {
    flexDirection: 'row',
    height: BRAND_LINE_HEIGHT,
  },
  ggMask: {
    backgroundColor: 'transparent',
  },
  ggHidden: {
    opacity: 0,
  },
  tagline: {
    fontFamily: 'PlusJakartaSans_400Regular',
    fontSize: TAGLINE_FONT_SIZE,
    lineHeight: Math.round(TAGLINE_FONT_SIZE * 1.35),
    color: '#94A3B8',
    textAlign: 'center',
    marginTop: 4,
    marginBottom: 36,
  },
  buttons: {
    width: '100%',
    gap: 14,
    marginTop: 4,
  },

  signInWrapper: {
    width: '100%',
    borderRadius: 50,
  },
  gradientBorder: {
    borderRadius: 50,
    padding: 1.5,
  },
  signInInner: {
    backgroundColor: '#1A1A2E',
    borderRadius: 50,
    paddingVertical: BUTTON_VERTICAL_PADDING,
    minHeight: 56,
    alignItems: 'center',
    justifyContent: 'center',
  },
  signInText: {
    fontFamily: 'SpaceGrotesk_500Medium',
    color: '#FFFFFF',
    fontSize: BUTTON_FONT_SIZE,
    lineHeight: BUTTON_FONT_SIZE,
  },

  signUpWrapper: {
    width: '100%',
    borderRadius: 50,
  },
  signUpGradient: {
    borderRadius: 50,
    paddingVertical: BUTTON_VERTICAL_PADDING,
    minHeight: 56,
    alignItems: 'center',
    justifyContent: 'center',
  },
  signUpText: {
    fontFamily: 'SpaceGrotesk_500Medium',
    color: '#FFFFFF',
    fontSize: BUTTON_FONT_SIZE,
    lineHeight: BUTTON_FONT_SIZE,
  },
});