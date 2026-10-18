import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button, Icon, SectionLabel, SheetHandle } from '@/components/ui';
import { getApi } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { useJob } from '@/lib/data';
import { usePrefs } from '@/lib/prefs';
import { colors, type } from '@/lib/theme';

export default function Apply() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const qc = useQueryClient();
  const { me } = useAuth();
  const { update } = usePrefs();
  const { data: job } = useJob(id);
  const [letter, setLetter] = useState('');
  const [sent, setSent] = useState(false);

  const send = useMutation({
    mutationFn: async () => {
      if (!job) return;
      if (job.isDemo) {
        update((p) => ({ demoApplied: p.demoApplied.includes(job.id) ? p.demoApplied : [job.id, ...p.demoApplied] }));
        return;
      }
      await getApi().applications.apply(job.id, letter.trim() || undefined);
    },
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ['applications'] });
      setSent(true);
    },
    onError: (err) => Alert.alert('Ariza yuborilmadi', (err as Error).message),
  });

  const name = me?.profile?.fullName || 'HamJoy profilim';

  return (
    <View style={styles.backdrop}>
      <View style={[styles.behind, { paddingTop: insets.top + 60 }]} pointerEvents="none">
        <Text style={styles.behindCompany}>{job?.company}</Text>
        <Text style={styles.behindTitle}>{job?.title}</Text>
      </View>
      <Pressable style={StyleSheet.absoluteFill} onPress={() => router.back()} accessibilityLabel="Yopish" />

      {sent ? (
        <View style={[styles.sheet, styles.done, { paddingBottom: insets.bottom + 16 }]} accessibilityLiveRegion="polite">
          <View style={styles.halo}>
            <View style={styles.tick}>
              <Icon name="check" size={34} color={colors.white} />
            </View>
          </View>
          <Text style={styles.doneTitle}>Ariza yuborildi</Text>
          <Text style={styles.doneText}>{job?.company} javob berishi bilan sizga bildirishnoma keladi.</Text>
          <View style={{ alignSelf: 'stretch', gap: 10, marginTop: 'auto' }}>
            <Button label="Arizalarimni koʻrish" onPress={() => router.replace('/applications')} />
            <Pressable onPress={() => router.dismissTo('/(tabs)')} style={styles.ghost}>
              <Text style={styles.ghostText}>Boshqa ishlar</Text>
            </Pressable>
          </View>
        </View>
      ) : (
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <View style={[styles.sheet, { paddingBottom: insets.bottom + 16 }]} accessibilityViewIsModal>
            <SheetHandle />
            <View style={styles.head}>
              <Text style={styles.title}>Ariza berish</Text>
              <Pressable onPress={() => router.back()} accessibilityLabel="Yopish" style={styles.close}>
                <Icon name="x" size={16} />
              </Pressable>
            </View>

            <SectionLabel>REZYUME</SectionLabel>
            <View style={[styles.cv, styles.cvOn]} accessibilityRole="radio" accessibilityState={{ selected: true }}>
              <View style={[styles.cvIcon, { backgroundColor: colors.mint }]}>
                <Text style={[styles.cvExt, { color: colors.green }]}>HJ</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.cvName}>{name}</Text>
                <Text style={type.small}>Tajriba va koʻnikmalar · profilingizdan</Text>
              </View>
              <View style={styles.radioOn} />
            </View>
            <Pressable
              onPress={() => Alert.alert('Tez orada', 'PDF rezyume yuklash keyingi yangilanishda qoʻshiladi.')}
              style={styles.cv}
              accessibilityRole="button"
            >
              <View style={[styles.cvIcon, { backgroundColor: '#FBE7E3' }]}>
                <Text style={[styles.cvExt, { color: '#9A2A1A' }]}>PDF</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.cvName}>PDF rezyume yuklash</Text>
                <Text style={type.small}>Tez orada</Text>
              </View>
              <View style={styles.radioOff} />
            </Pressable>

            <SectionLabel style={{ marginTop: 4 }}>QISQACHA XAT</SectionLabel>
            <TextInput
              value={letter}
              onChangeText={setLetter}
              placeholder="Nega aynan shu ish sizga qiziq?"
              placeholderTextColor={colors.dim}
              multiline
              maxLength={2000}
              style={styles.letter}
              accessibilityLabel="Qisqacha xat"
            />

            <Button label="Yuborish" tone="green" loading={send.isPending} onPress={() => send.mutate()} style={{ marginTop: 8 }} />
          </View>
        </KeyboardAvoidingView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, justifyContent: 'flex-end', backgroundColor: colors.deep },
  behind: { position: 'absolute', top: 0, left: 24, right: 24, gap: 8 },
  behindCompany: { fontWeight: '600', color: 'rgba(255,255,255,0.5)', fontSize: 15 },
  behindTitle: { fontSize: 28, fontWeight: '800', color: 'rgba(255,255,255,0.35)', letterSpacing: -0.8 },
  sheet: { borderTopLeftRadius: 32, borderTopRightRadius: 32, backgroundColor: colors.white, paddingHorizontal: 20, paddingTop: 10, gap: 14 },
  head: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  title: { fontSize: 24, fontWeight: '800', letterSpacing: -0.7, color: colors.ink },
  close: { width: 40, height: 40, borderRadius: 20, backgroundColor: colors.hairline, alignItems: 'center', justifyContent: 'center' },
  cv: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12, paddingHorizontal: 14, borderRadius: 20, borderWidth: 1, borderColor: colors.border },
  cvOn: { borderWidth: 1.5, borderColor: colors.green, backgroundColor: '#F3F9F5' },
  cvIcon: { width: 44, height: 52, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  cvExt: { fontSize: 11, fontWeight: '800' },
  cvName: { fontWeight: '700', color: colors.ink, fontSize: 15 },
  radioOn: { width: 22, height: 22, borderRadius: 11, borderWidth: 7, borderColor: colors.green },
  radioOff: { width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: '#CFCFC7' },
  letter: {
    minHeight: 110, paddingHorizontal: 16, paddingTop: 14, paddingBottom: 14, borderRadius: 20, borderWidth: 1, borderColor: colors.border,
    backgroundColor: colors.ground, fontSize: 15, color: colors.ink, textAlignVertical: 'top',
  },
  done: { height: 560, alignItems: 'center', paddingTop: 40, paddingHorizontal: 24 },
  halo: { width: 112, height: 112, borderRadius: 56, backgroundColor: colors.mint, alignItems: 'center', justifyContent: 'center' },
  tick: { width: 76, height: 76, borderRadius: 38, backgroundColor: colors.green, alignItems: 'center', justifyContent: 'center' },
  doneTitle: { marginTop: 8, fontSize: 28, fontWeight: '800', letterSpacing: -1, color: colors.ink },
  doneText: { color: colors.muted, textAlign: 'center', maxWidth: 290, fontSize: 15, lineHeight: 21 },
  ghost: { height: 54, alignItems: 'center', justifyContent: 'center' },
  ghostText: { fontWeight: '600', color: colors.ink, fontSize: 15 },
});
