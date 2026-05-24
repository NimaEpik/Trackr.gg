import MaskedView from '@react-native-masked-view/masked-view';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { Dimensions, StyleSheet, Text, View } from 'react-native';
import { useEffect } from 'react';
import { useRouter } from 'expo-router'

const LOGO = require('../assets/images/GCUBE.png');

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const LOGO_SIZE = Math.min(SCREEN_WIDTH * 0.85, 380);
const BRAND_FONT_SIZE = Math.round(LOGO_SIZE * 0.15);
const BRAND_LINE_HEIGHT = Math.round(BRAND_FONT_SIZE * 1.15);

export default function Loading() {
  
  const router = useRouter();

  useEffect(() => {
    const timer = setTimeout(() => {
      router.replace('/option');
    }, 3000);

    return () => clearTimeout(timer);
  }, []);
  return (
    <View style={styles.container}>
      <LinearGradient
        colors={['#0F172A', '#111827', '#050816']}
        start={{ x: 0, y: 0.5 }}
        end={{ x: 1, y: 0.5 }}
        style={StyleSheet.absoluteFill}
      />

      <View style={styles.content}>
        <View style={styles.hero}>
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
  },
  hero: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  logo: {
    width: LOGO_SIZE,
    height: LOGO_SIZE,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: -20,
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
});
