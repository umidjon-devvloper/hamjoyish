import { useRouter } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CompanyMark } from '@/components/cards';
import { BackButton, Button, Chip, EmptyState } from '@/components/ui';
import { useMyApplications, type AppStage } from '@/lib/data';
import { usePrefs } from '@/lib/prefs';
import { colors, radius } from '@/lib/theme';

const STAGES: Record<AppStage, { label: string; step: number; bg: string; fg: string }> = {
  review: { label: 'Koʻrilmoqda', step: 1, bg: colors.hairline, fg: '#3B4239' },
  interview: { label: 'Suhbat', step: 2, bg: colors.mint, fg: colors.green },
  offer: { label: 'Taklif', step: 3, bg: colors.green, fg: colors.white },
  rejected: { label: 'Rad etildi', step: 1, bg: '#FBE7E3', fg: '#9A2A1A' },
};

const TABS: { id: AppStage | 'all'; label: string }[] = [
  { id: 'all', label: 'Barchasi' },
  { id: 'review', label: 'Koʻrilmoqda' },
  { id: 'interview', label: 'Suhbat' },
  { id: 'offer', label: 'Taklif' },
];

export default function Applications() {
  const router = useRouter();
  const { prefs } = usePrefs();
  const [tab, setTab] = useState<AppStage | 'all'>('all');
  const { data, isLoading, isRefetching, refetch } = useMyApplications(prefs.demoApplied);
  const apps = (data ?? []).filter((a) => tab === 'all' || a.stage === tab);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={refetch} tintColor={colors.green} />}
      >
        <BackButton />
        <Text style={styles.h1}>Arizalarim</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }} style={{ marginHorizontal: -20 }}>
          <View style={{ width: 12 }} />
          {TABS.map((t) => (
            <Chip key={t.id} label={t.label} tone="ink" selected={tab === t.id} onPress={() => setTab(t.id)} />
          ))}
          <View style={{ width: 12 }} />
        </ScrollView>

        {isLoading ? <ActivityIndicator color={colors.green} style={{ marginTop: 32 }} /> : null}
        {!isLoading && apps.length === 0 ? (
          <EmptyState icon="briefcase" title="Hali ariza yoʻq" text="Vakansiya sahifasida “Ariza berish”ni bosing — holati shu yerda koʻrinadi.">
            <Button label="Ishlarni koʻrish" size="md" style={{ marginTop: 8 }} onPress={() => router.navigate('/')} />
          </EmptyState>
        ) : null}

        {apps.map((a) => {
          const st = STAGES[a.stage];
          return (
            <Pressable key={a.id} onPress={() => router.push(`/job/${a.jobId}`)} style={styles.card}>
              <View style={styles.cardTop}>
                <CompanyMark company={a.company} size={46} />
                <View style={{ flex: 1, minWidth: 0 }}>
                  <Text style={styles.company}>{a.company}</Text>
                  <Text style={styles.title} numberOfLines={1}>
                    {a.title}
                  </Text>
                </View>
                <View style={[styles.status, { backgroundColor: st.bg }]}>
                  <Text style={[styles.statusText, { color: st.fg }]}>{st.label}</Text>
                </View>
              </View>
              <View style={styles.bars} accessibilityLabel={`Bosqich ${st.step + 1} / 4`}>
                {[0, 1, 2, 3].map((k) => (
                  <View key={k} style={[styles.bar, { backgroundColor: k <= st.step ? (a.stage === 'rejected' ? '#E7B9B3' : colors.green) : colors.field }]} />
                ))}
              </View>
              {a.note ? (
                <View style={styles.note}>
                  <Text style={styles.noteText}>{a.note}</Text>
                </View>
              ) : null}
            </Pressable>
          );
        })}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.ground },
  content: { paddingHorizontal: 20, paddingTop: 12, paddingBottom: 60, gap: 16 },
  h1: { fontSize: 34, letterSpacing: -1.5, fontWeight: '800', color: colors.ink },
  card: { padding: 16, borderRadius: 24, backgroundColor: colors.surface, gap: 14 },
  cardTop: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  company: { fontSize: 13, color: colors.muted, fontWeight: '600' },
  title: { fontWeight: '800', color: colors.ink, fontSize: 15 },
  status: { height: 26, paddingHorizontal: 10, borderRadius: radius.pill, justifyContent: 'center' },
  statusText: { fontSize: 12, fontWeight: '700' },
  bars: { flexDirection: 'row', gap: 4 },
  bar: { flex: 1, height: 6, borderRadius: 3 },
  note: { padding: 12, borderRadius: 16, backgroundColor: colors.mint },
  noteText: { fontSize: 14, color: '#123F26' },
});
