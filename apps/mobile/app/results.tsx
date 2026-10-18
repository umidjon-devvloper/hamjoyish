import { useLocalSearchParams, useRouter } from 'expo-router';
import { useMemo } from 'react';
import { ActivityIndicator, Alert, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { ResultCard } from '@/components/cards';
import { BackButton, EmptyState, Icon } from '@/components/ui';
import { countFilters, describeFilters, filtersToParams, paramsToFilters, useHomes, type HomeFilters } from '@/lib/data';
import { usePrefs } from '@/lib/prefs';
import { colors, radius } from '@/lib/theme';

const SORTS: { id: NonNullable<HomeFilters['sort']>; label: string }[] = [
  { id: 'new', label: 'Eng yangi' },
  { id: 'cheap', label: 'Arzonroq' },
  { id: 'expensive', label: 'Qimmatroq' },
];

export default function Results() {
  const params = useLocalSearchParams<Record<string, string>>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { prefs, update } = usePrefs();
  const filters = useMemo(() => paramsToFilters(params), [params]);
  const { data, isLoading } = useHomes(filters);
  const homes = data ?? [];
  const sort = SORTS.find((s) => s.id === (filters.sort ?? 'new'))!;
  const nFilters = countFilters(filters);
  const summary = describeFilters(filters);
  const saved = prefs.searches.some((s) => JSON.stringify(s.filters) === JSON.stringify(filters));

  const nextSort = () => {
    const next = SORTS[(SORTS.indexOf(sort) + 1) % SORTS.length]!;
    router.setParams({ sort: next.id });
  };

  const saveSearch = () => {
    if (saved) return;
    update((p) => ({
      searches: [
        { id: String(Date.now()), name: filters.q || 'Barcha hududlar', summary, filters, alert: true },
        ...p.searches,
      ],
    }));
    Alert.alert('Qidiruv saqlandi', 'Mos yangi eʼlonlar chiqsa xabar beramiz.');
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <FlatList
        data={homes}
        keyExtractor={(h) => h.id}
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 120 + insets.bottom }}
        ItemSeparatorComponent={() => <View style={{ height: 18 }} />}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <View style={styles.header}>
            <View style={styles.top}>
              <BackButton />
              <Pressable onPress={() => router.navigate('/search')} style={styles.summary} accessibilityLabel="Filtrlarni oʻzgartirish">
                <Text style={styles.summaryTitle} numberOfLines={1}>
                  {filters.q || 'Barcha hududlar'}
                </Text>
                <Text style={styles.summarySub} numberOfLines={1}>
                  {summary}
                </Text>
              </Pressable>
              <Pressable onPress={() => router.navigate('/search')} style={styles.filterBtn} accessibilityLabel={`Filtrlar, ${nFilters} ta tanlangan`}>
                <Icon name="sliders" size={18} color={colors.white} />
                {nFilters ? (
                  <View style={styles.filterBadge}>
                    <Text style={styles.filterBadgeText}>{nFilters}</Text>
                  </View>
                ) : null}
              </Pressable>
            </View>
            <View style={styles.meta}>
              <Text style={styles.count}>
                <Text style={styles.countStrong}>{homes.length}</Text> ta eʼlon
              </Text>
              <View style={{ flexDirection: 'row', gap: 8 }}>
                <Pressable onPress={saveSearch} style={styles.pill} accessibilityLabel="Qidiruvni saqlash">
                  <Icon name={saved ? 'bell' : 'bookmark'} size={14} color={saved ? colors.green : colors.ink} />
                  <Text style={[styles.pillText, saved && { color: colors.green }]}>{saved ? 'Saqlangan' : 'Saqlash'}</Text>
                </Pressable>
                <Pressable onPress={nextSort} style={styles.pill} accessibilityLabel={`Saralash: ${sort.label}`}>
                  <Text style={styles.pillText}>{sort.label}</Text>
                  <Icon name="chevron-down" size={14} />
                </Pressable>
              </View>
            </View>
          </View>
        }
        renderItem={({ item }) => <ResultCard home={item} />}
        ListEmptyComponent={
          isLoading ? (
            <ActivityIndicator color={colors.green} style={{ marginTop: 40 }} />
          ) : (
            <EmptyState icon="home" title="Hech narsa topilmadi" text="Filtrlarni yumshatib koʻring." />
          )
        }
      />
      <Pressable
        onPress={() => router.push({ pathname: '/map', params: filtersToParams(filters) })}
        style={[styles.mapBtn, { bottom: insets.bottom + 24 }]}
        accessibilityRole="button"
      >
        <Icon name="map" size={18} color={colors.white} />
        <Text style={styles.mapText}>Xarita</Text>
      </Pressable>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.ground },
  header: { paddingTop: 12, paddingBottom: 12, gap: 14 },
  top: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  summary: { flex: 1, height: 50, borderRadius: radius.pill, backgroundColor: colors.surface, paddingHorizontal: 18, justifyContent: 'center' },
  summaryTitle: { fontWeight: '800', color: colors.ink, fontSize: 15 },
  summarySub: { fontSize: 12, color: colors.muted },
  filterBtn: { width: 46, height: 46, borderRadius: 23, backgroundColor: colors.ink, alignItems: 'center', justifyContent: 'center' },
  filterBadge: {
    position: 'absolute', top: -2, right: -2, width: 18, height: 18, borderRadius: 9, backgroundColor: colors.goldSoft,
    alignItems: 'center', justifyContent: 'center',
  },
  filterBadgeText: { fontSize: 11, fontWeight: '800', color: colors.ink },
  meta: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  count: { fontSize: 14, color: colors.muted },
  countStrong: { fontWeight: '800', color: colors.ink },
  pill: { flexDirection: 'row', alignItems: 'center', gap: 6, height: 36, paddingHorizontal: 12, borderRadius: radius.pill, backgroundColor: colors.field },
  pillText: { fontSize: 13, fontWeight: '600', color: colors.ink },
  mapBtn: {
    position: 'absolute', alignSelf: 'center', flexDirection: 'row', alignItems: 'center', gap: 8, height: 54, paddingHorizontal: 22,
    borderRadius: radius.pill, backgroundColor: colors.ink,
    shadowColor: colors.ink, shadowOpacity: 0.4, shadowRadius: 18, shadowOffset: { width: 0, height: 12 }, elevation: 10,
  },
  mapText: { color: colors.white, fontWeight: '700', fontSize: 15 },
});
