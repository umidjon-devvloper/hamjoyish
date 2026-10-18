import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Scrim } from '@/components/Scrim';
import { Button, Icon } from '@/components/ui';
import { photos } from '@/lib/images';
import { usePrefs, type Interest } from '@/lib/prefs';
import { colors } from '@/lib/theme';

const OPTIONS: { id: Interest; label: string; img: number }[] = [
  { id: 'buy', label: 'Uy sotib olish', img: photos.kvartira },
  { id: 'rent', label: 'Ijaraga olish', img: photos.studiya },
  { id: 'daily', label: 'Kunlik ijara', img: photos.mehmonxona1 },
  { id: 'owner', label: 'Mulkimni joylash', img: photos.hovliZamonaviy },
  { id: 'job', label: 'Ish qidiraman', img: photos.ofis2 },
  { id: 'hire', label: 'Xodim qidiraman', img: photos.ofis1 },
];

export default function Interests() {
  const router = useRouter();
  const { prefs, update } = usePrefs();
  const [sel, setSel] = useState<Interest[]>(prefs.interests ?? ['buy', 'rent']);
  const toggle = (id: Interest) => setSel((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));

  const done = () => {
    update({ interests: sel });
    router.replace('/(tabs)');
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.progress} accessibilityLabel="3-qadam, jami 3">
          {[0, 1, 2].map((i) => (
            <View key={i} style={styles.progressBar} />
          ))}
        </View>
        <Text style={styles.title}>Sizni nima qiziqtiradi?</Text>
        <Text style={styles.sub}>Bir nechtasini tanlang — bosh sahifani shunga moslaymiz.</Text>
        <View style={styles.grid}>
          {OPTIONS.map((o) => {
            const on = sel.includes(o.id);
            return (
              <Pressable
                key={o.id}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: on }}
                accessibilityLabel={o.label}
                onPress={() => toggle(o.id)}
                style={[styles.tile, on && styles.tileOn]}
              >
                <View style={[styles.tileInner, on && { borderWidth: 3, borderColor: colors.green }]}>
                  <Image source={o.img} style={StyleSheet.absoluteFill} contentFit="cover" />
                  <Scrim from={0.3} max={0.78} />
                  <View style={[styles.check, on ? styles.checkOn : styles.checkOff]}>
                    {on ? <Icon name="check" size={14} color={colors.white} /> : null}
                  </View>
                  <Text style={styles.tileLabel}>{o.label}</Text>
                </View>
              </Pressable>
            );
          })}
        </View>
      </ScrollView>
      <View style={styles.footer}>
        <Button label={`Davom etish · ${sel.length} ta tanlandi`} onPress={done} disabled={sel.length === 0} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.ground },
  content: { paddingHorizontal: 20, paddingTop: 16, paddingBottom: 20 },
  progress: { flexDirection: 'row', gap: 6 },
  progressBar: { flex: 1, height: 5, borderRadius: 3, backgroundColor: colors.green },
  title: { marginTop: 26, marginBottom: 6, fontSize: 32, lineHeight: 34, letterSpacing: -1.3, fontWeight: '800', color: colors.ink },
  sub: { fontSize: 15, color: colors.muted, marginBottom: 20 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  tile: { width: '48.5%', height: 150, borderRadius: 27, padding: 3 },
  tileOn: { backgroundColor: colors.mint },
  tileInner: { flex: 1, borderRadius: 24, overflow: 'hidden', backgroundColor: colors.photo },
  check: { position: 'absolute', top: 10, right: 10, width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  checkOn: { backgroundColor: colors.green },
  checkOff: { backgroundColor: 'rgba(255,255,255,0.25)', borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.7)' },
  tileLabel: { position: 'absolute', left: 12, right: 12, bottom: 12, color: colors.white, fontWeight: '700', fontSize: 15, lineHeight: 18 },
  footer: { paddingHorizontal: 20, paddingTop: 8, paddingBottom: 12 },
});
