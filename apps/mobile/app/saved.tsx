import Ionicons from '@expo/vector-icons/Ionicons';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CompanyMark } from '@/components/cards';
import { Photo } from '@/components/Photo';
import { BackButton, Button, EmptyState, Icon, Segmented } from '@/components/ui';
import { filtersToParams, useHomes, useJobs } from '@/lib/data';
import { usePrefs } from '@/lib/prefs';
import { useSaved } from '@/lib/saved';
import { colors, radius, type } from '@/lib/theme';

type Tab = 'homes' | 'search' | 'jobs';

export default function Saved() {
  const router = useRouter();
  const { ids, toggle } = useSaved();
  const { prefs, update } = usePrefs();
  const [tab, setTab] = useState<Tab>('homes');
  const { data: allHomes } = useHomes();
  const { data: allJobs } = useJobs();
  const homes = (allHomes ?? []).filter((h) => ids.includes(h.id));
  const jobs = (allJobs ?? []).filter((j) => ids.includes(j.id));

  const setAlert = (id: string, alert: boolean) =>
    update((p) => ({ searches: p.searches.map((s) => (s.id === id ? { ...s, alert } : s)) }));
  const removeSearch = (id: string) => update((p) => ({ searches: p.searches.filter((s) => s.id !== id) }));

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <BackButton />
        <Text style={styles.h1}>Saqlanganlar</Text>
        <Segmented
          tone="raised"
          value={tab}
          onChange={setTab}
          options={[
            { value: 'homes', label: 'Eʼlonlar' },
            { value: 'search', label: 'Qidiruvlar' },
            { value: 'jobs', label: 'Ishlar' },
          ]}
        />

        {tab === 'homes' ? (
          homes.length ? (
            <View style={styles.grid}>
              {homes.map((h) => (
                <Pressable key={h.id} onPress={() => router.push(`/listing/${h.id}`)} style={styles.cell}>
                  <View style={styles.photo}>
                    <Photo seed={h.id} source={h.images[0]} style={StyleSheet.absoluteFill} />
                    <Pressable
                      onPress={() => toggle(h.id)}
                      accessibilityLabel="Saqlanganlardan olib tashlash"
                      hitSlop={6}
                      style={styles.heart}
                    >
                      <Ionicons name="heart" size={16} color={colors.green} />
                    </Pressable>
                    {h.oldPrice ? (
                      <View style={styles.drop}>
                        <Text style={styles.dropText}>Narx tushdi</Text>
                      </View>
                    ) : null}
                  </View>
                  <View style={{ paddingHorizontal: 4 }}>
                    <Text style={[styles.price, type.num]} numberOfLines={1}>
                      {h.price}
                      {h.unit ? ` ${h.unit.replace('soʻm ', '')}` : ''}
                    </Text>
                    <Text style={type.small} numberOfLines={1}>
                      {h.title}
                    </Text>
                  </View>
                </Pressable>
              ))}
            </View>
          ) : (
            <EmptyState icon="heart" title="Hali hech narsa saqlanmagan" text="Yoqqan eʼlonlardagi yurakchani bosing — ular shu yerda turadi.">
              <Button label="Eʼlonlarni koʻrish" tone="green" size="md" style={{ marginTop: 10 }} onPress={() => router.navigate('/')} />
            </EmptyState>
          )
        ) : null}

        {tab === 'search' ? (
          prefs.searches.length ? (
            <View style={{ gap: 10 }}>
              {prefs.searches.map((q) => (
                <View key={q.id} style={styles.row}>
                  <View style={styles.rowIcon}>
                    <Icon name="search" size={20} color={colors.green} />
                  </View>
                  <Pressable
                    style={{ flex: 1, minWidth: 0 }}
                    onPress={() => router.push({ pathname: '/results', params: filtersToParams(q.filters) })}
                    onLongPress={() => removeSearch(q.id)}
                  >
                    <Text style={styles.rowTitle} numberOfLines={1}>
                      {q.name}
                    </Text>
                    <Text style={type.small} numberOfLines={1}>
                      {q.summary}
                    </Text>
                  </Pressable>
                  <Pressable
                    accessibilityRole="switch"
                    accessibilityLabel="Yangi eʼlonlar haqida xabar berish"
                    accessibilityState={{ checked: q.alert }}
                    onPress={() => setAlert(q.id, !q.alert)}
                    style={[styles.bell, q.alert ? { backgroundColor: colors.green } : { backgroundColor: colors.hairline }]}
                  >
                    <Icon name="bell" size={18} color={q.alert ? colors.white : colors.muted} />
                  </Pressable>
                </View>
              ))}
              <Text style={[type.small, { textAlign: 'center' }]}>Oʻchirish uchun qidiruvni bosib turing</Text>
            </View>
          ) : (
            <EmptyState icon="search" title="Saqlangan qidiruv yoʻq" text="Natijalar sahifasida “Saqlash”ni bosing — mos yangi eʼlonlar chiqsa xabar beramiz." />
          )
        ) : null}

        {tab === 'jobs' ? (
          jobs.length ? (
            <View style={{ gap: 10 }}>
              {jobs.map((j) => (
                <Pressable key={j.id} onPress={() => router.push(`/job/${j.id}`)} style={styles.row}>
                  <CompanyMark company={j.company} size={50} />
                  <View style={{ flex: 1, minWidth: 0 }}>
                    <Text style={[type.small, { fontWeight: '600' }]}>{j.company}</Text>
                    <Text style={styles.rowTitle} numberOfLines={1}>
                      {j.title}
                    </Text>
                  </View>
                  <Text style={[styles.salary, type.num]}>{j.salary}</Text>
                </Pressable>
              ))}
            </View>
          ) : (
            <EmptyState icon="bookmark" title="Saqlangan ish yoʻq" text="Vakansiya sahifasidagi belgini bosib saqlang." />
          )
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.ground },
  content: { paddingHorizontal: 20, paddingTop: 12, paddingBottom: 60, gap: 18 },
  h1: { fontSize: 34, letterSpacing: -1.5, fontWeight: '800', color: colors.ink },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 14 },
  cell: { width: '48.3%', gap: 8 },
  photo: { height: 190, borderRadius: 24, overflow: 'hidden', backgroundColor: colors.border },
  heart: {
    position: 'absolute', top: 10, right: 10, width: 34, height: 34, borderRadius: 17, backgroundColor: 'rgba(255,255,255,0.94)',
    alignItems: 'center', justifyContent: 'center',
  },
  drop: { position: 'absolute', left: 10, bottom: 10, height: 26, paddingHorizontal: 10, borderRadius: radius.pill, backgroundColor: colors.goldSoft, justifyContent: 'center' },
  dropText: { fontSize: 11, fontWeight: '800', color: colors.goldInk },
  price: { fontWeight: '800', fontSize: 17, letterSpacing: -0.4, color: colors.ink },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 16, borderRadius: 22, backgroundColor: colors.surface },
  rowIcon: { width: 46, height: 46, borderRadius: 16, backgroundColor: colors.mint, alignItems: 'center', justifyContent: 'center' },
  rowTitle: { fontWeight: '700', fontSize: 15, color: colors.ink },
  bell: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  salary: { fontWeight: '800', color: colors.green, fontSize: 15 },
});
