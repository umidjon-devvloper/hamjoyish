import Ionicons from '@expo/vector-icons/Ionicons';
import { useMutation } from '@tanstack/react-query';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ActivityIndicator, Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { monogram } from '@/components/cards';
import { BackButton, Button, EmptyState, Icon, RoundButton, FocusStatusBar } from '@/components/ui';
import { getApi } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { useJob, useMyApplications } from '@/lib/data';
import { usePrefs } from '@/lib/prefs';
import { useSaved } from '@/lib/saved';
import { colors, radius, type } from '@/lib/theme';

export default function JobDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { me } = useAuth();
  const { prefs } = usePrefs();
  const { isSaved, toggle } = useSaved();
  const { data: job, isLoading } = useJob(id);
  const { data: apps } = useMyApplications(prefs.demoApplied);
  const applied = (apps ?? []).some((a) => a.jobId === id);

  const chat = useMutation({
    mutationFn: async () => await getApi().chats.start(id),
    onSuccess: (c) => router.push(`/chat/${c.id}`),
    onError: (err) => Alert.alert('Chat ochilmadi', (err as Error).message),
  });

  if (isLoading) {
    return (
      <View style={[styles.container, { alignItems: 'center', justifyContent: 'center' }]}>
        <ActivityIndicator color={colors.green} />
      </View>
    );
  }
  if (!job) {
    return (
      <View style={[styles.container, { paddingTop: insets.top + 12, paddingHorizontal: 20 }]}>
        <BackButton />
        <EmptyState icon="alert-circle" title="Vakansiya topilmadi" />
      </View>
    );
  }

  const isOwn = Boolean(me && job.userId === me.user.id);
  const saved = isSaved(job.id);
  const write = () => (job.isDemo ? Alert.alert('Namuna vakansiya', 'Bu namuna — HR bilan chat ochilmaydi.') : chat.mutate());

  return (
    <View style={styles.container}>
      <FocusStatusBar style="light" />
      <ScrollView contentContainerStyle={{ paddingBottom: 120 + insets.bottom }} showsVerticalScrollIndicator={false}>
        <View style={[styles.hero, { paddingTop: insets.top + 8 }]}>
          <View style={styles.ring1} />
          <View style={styles.ring2} />
          <View style={styles.heroTop}>
            <BackButton tone="glass" />
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={saved ? 'Saqlanganlardan olib tashlash' : 'Saqlash'}
              accessibilityState={{ selected: saved }}
              onPress={() => toggle(job.id)}
              style={styles.heroBtn}
            >
              <Ionicons name={saved ? 'bookmark' : 'bookmark-outline'} size={20} color={saved ? colors.goldSoft : colors.white} />
            </Pressable>
          </View>
          <View style={styles.heroBody}>
            <View style={styles.logo}>
              <Text style={styles.logoText}>{monogram(job.company)}</Text>
            </View>
            <Text style={styles.company}>
              {job.company}
              {job.verified ? ' · Tasdiqlangan' : ''}
            </Text>
            <Text style={styles.title}>{job.title}</Text>
            <Text style={[styles.salary, type.num]}>
              {job.salary} {job.salaryUnit ? <Text style={styles.salaryUnit}>{job.salaryUnit}</Text> : null}
            </Text>
          </View>
        </View>

        <View style={styles.body}>
          <View style={styles.stats}>
            <Stat label="Joy" value={job.place} />
            <Stat label="Turi" value={job.kind === 'kunlik' ? `${job.time ?? 'Bugun'} · ${job.duration ?? '1 kun'}` : job.employment} />
            <Stat label="Tajriba" value={job.experience} />
          </View>

          {job.duties.length > 0 || job.description ? (
            <View style={{ gap: 8 }}>
              <Text style={type.h3}>Vazifalar</Text>
              {job.duties.length ? (
                job.duties.map((d) => (
                  <View key={d} style={styles.duty}>
                    <View style={styles.check}>
                      <Icon name="check" size={13} color={colors.green} />
                    </View>
                    <Text style={styles.dutyText}>{d}</Text>
                  </View>
                ))
              ) : (
                <Text style={styles.dutyText}>{job.description}</Text>
              )}
            </View>
          ) : null}

          {job.conditions.length ? (
            <View style={{ gap: 10 }}>
              <Text style={type.h3}>Shartlar</Text>
              <View style={styles.chips}>
                {job.conditions.map((c) => (
                  <View key={c} style={styles.chip}>
                    <Text style={styles.chipText}>{c}</Text>
                  </View>
                ))}
              </View>
            </View>
          ) : null}

          {job.distance ? (
            <View style={styles.commute}>
              <View style={styles.commuteIcon}>
                <Icon name="map-pin" size={18} color={colors.green} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{ fontWeight: '700', color: colors.ink, fontSize: 15 }}>Uyingizdan {job.distance}</Text>
                {job.commute ? <Text style={type.small}>{job.commute}</Text> : null}
              </View>
            </View>
          ) : null}
        </View>
      </ScrollView>

      <View style={[styles.bar, { paddingBottom: insets.bottom + 10 }]}>
        {isOwn ? (
          <Button label="Mening vakansiyam" tone="outline" style={{ flex: 1 }} onPress={() => router.push('/my-listings')} />
        ) : (
          <>
            <RoundButton icon="message-circle" label="HR bilan yozishish" onPress={write} style={styles.chatBtn} />
            <Button
              label={applied ? 'Ariza yuborilgan' : 'Ariza berish'}
              icon={applied ? 'check' : undefined}
              tone={applied ? 'mint' : 'green'}
              style={{ flex: 1 }}
              onPress={() => (applied ? router.push('/applications') : router.push(`/apply/${job.id}`))}
            />
          </>
        )}
      </View>
    </View>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.stat}>
      <Text style={styles.statLabel}>{label}</Text>
      <Text style={styles.statValue} numberOfLines={1} adjustsFontSizeToFit>
        {value}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.ground },
  hero: {
    backgroundColor: colors.deep, paddingHorizontal: 20, paddingBottom: 26, borderBottomLeftRadius: 34, borderBottomRightRadius: 34, overflow: 'hidden',
  },
  ring1: { position: 'absolute', right: -80, top: -60, width: 260, height: 260, borderRadius: 130, borderWidth: 1, borderColor: 'rgba(242,227,179,0.14)' },
  ring2: { position: 'absolute', right: -30, top: -10, width: 160, height: 160, borderRadius: 80, borderWidth: 1, borderColor: 'rgba(242,227,179,0.2)' },
  heroTop: { flexDirection: 'row', justifyContent: 'space-between' },
  heroBtn: { width: 46, height: 46, borderRadius: 23, backgroundColor: 'rgba(255,255,255,0.1)', alignItems: 'center', justifyContent: 'center' },
  heroBody: { marginTop: 22, gap: 10 },
  logo: { width: 64, height: 64, borderRadius: 20, backgroundColor: colors.white, alignItems: 'center', justifyContent: 'center' },
  logoText: { color: colors.green, fontWeight: '800', fontSize: 22 },
  company: { fontSize: 14, fontWeight: '600', color: 'rgba(255,255,255,0.75)' },
  title: { fontSize: 30, lineHeight: 32, letterSpacing: -1.2, fontWeight: '800', color: colors.white },
  salary: { fontSize: 26, fontWeight: '800', letterSpacing: -0.8, color: colors.goldSoft },
  salaryUnit: { fontSize: 14, fontWeight: '500', color: 'rgba(255,255,255,0.7)', letterSpacing: 0 },
  body: { padding: 20, gap: 20 },
  stats: { flexDirection: 'row', gap: 8 },
  stat: { flex: 1, padding: 12, borderRadius: 18, backgroundColor: colors.surface, gap: 2 },
  statLabel: { fontSize: 11, color: colors.muted, fontWeight: '600' },
  statValue: { fontSize: 14, fontWeight: '700', color: colors.ink },
  duty: { flexDirection: 'row', gap: 10 },
  check: { width: 22, height: 22, borderRadius: 11, backgroundColor: colors.mint, alignItems: 'center', justifyContent: 'center', marginTop: 1 },
  dutyText: { flex: 1, fontSize: 15, lineHeight: 22, color: colors.ink },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { height: 38, paddingHorizontal: 14, borderRadius: radius.pill, backgroundColor: colors.surface, justifyContent: 'center' },
  chipText: { fontSize: 14, fontWeight: '600', color: colors.ink },
  commute: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderRadius: 22, backgroundColor: colors.surface },
  commuteIcon: { width: 44, height: 44, borderRadius: 14, backgroundColor: colors.mint, alignItems: 'center', justifyContent: 'center' },
  bar: {
    position: 'absolute', left: 0, right: 0, bottom: 0, flexDirection: 'row', gap: 10, paddingHorizontal: 16, paddingTop: 12,
    backgroundColor: 'rgba(255,255,255,0.96)', borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: 'rgba(14,20,17,0.12)',
  },
  chatBtn: { width: 58, height: 58, borderRadius: 29, borderWidth: 1, borderColor: colors.border },
});
