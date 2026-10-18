import { Image } from 'expo-image';
import { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, Text, View } from 'react-native';
import { photos } from '@/lib/images';
import { colors } from '@/lib/theme';

/** Brand splash shown while the session and preferences load. */
export function Splash() {
  const progress = useRef(new Animated.Value(0.1)).current;

  useEffect(() => {
    const anim = Animated.timing(progress, { toValue: 1, duration: 1400, easing: Easing.out(Easing.cubic), useNativeDriver: false });
    anim.start();
    return () => anim.stop();
  }, [progress]);

  return (
    <View style={styles.container} accessibilityLabel="HamJoy yuklanmoqda">
      <View style={[styles.ring, { width: 620, height: 620, borderColor: 'rgba(242,227,179,0.10)' }]} />
      <View style={[styles.ring, { width: 420, height: 420, borderColor: 'rgba(242,227,179,0.16)' }]} />
      <View style={styles.glow} />
      <View style={styles.logoBox}>
        <Image source={photos.logo} style={styles.logo} contentFit="cover" />
      </View>
      <View style={{ alignItems: 'center', gap: 8 }}>
        <Text style={styles.brand}>HAMJOY</Text>
        <Text style={styles.tag}>UY-JOY · ISH</Text>
      </View>
      <View style={styles.bottom}>
        <View style={styles.track}>
          <Animated.View
            style={[styles.bar, { width: progress.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] }) }]}
          />
        </View>
        <Text style={styles.motto}>Uy ham, ish ham — bir joyda</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { ...StyleSheet.absoluteFillObject, zIndex: 10, backgroundColor: colors.deep, alignItems: 'center', justifyContent: 'center', gap: 22, overflow: 'hidden' },
  ring: { position: 'absolute', borderRadius: 999, borderWidth: 1 },
  glow: { position: 'absolute', width: 240, height: 240, borderRadius: 120, backgroundColor: 'rgba(63,163,107,0.14)' },
  logoBox: {
    width: 108, height: 108, borderRadius: 32, backgroundColor: colors.white, alignItems: 'center', justifyContent: 'center',
    borderWidth: 6, borderColor: 'rgba(242,227,179,0.18)',
  },
  logo: { width: 88, height: 88, borderRadius: 24 },
  brand: { color: colors.white, fontSize: 34, fontWeight: '800', letterSpacing: 2.7 },
  tag: { color: colors.goldSoft, fontSize: 12, fontWeight: '700', letterSpacing: 3.8 },
  bottom: { position: 'absolute', bottom: 54, alignItems: 'center', gap: 14 },
  track: { width: 120, height: 3, borderRadius: 2, backgroundColor: 'rgba(255,255,255,0.14)', overflow: 'hidden' },
  bar: { height: '100%', borderRadius: 2, backgroundColor: colors.goldSoft },
  motto: { fontSize: 13, color: 'rgba(255,255,255,0.7)' },
});
