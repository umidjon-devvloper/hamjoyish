import { useRouter } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Alert, Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Photo } from '@/components/Photo';
import { BackButton, Icon, Segmented } from '@/components/ui';
import { longDate, useMyListings, type MyListingStatus } from '@/lib/data';
import { colors, radius, type } from '@/lib/theme';

const STATUS: Record<MyListingStatus, { label: string; bg: string; fg: string; note: (d: string) => string }> = {
  active: { label: 'Faol', bg: colors.green, fg: colors.white, note: (d) => `Joylandi ${d}` },
  review: { label: 'Tekshirilmoqda', bg: colors.goldSoft, fg: colors.goldInk, note: () => 'Odatda 1 soat ichida tekshiriladi' },
  archive: { label: 'Arxivda', bg: 'rgba(255,255,255,0.92)', fg: '#3B4239', note: (d) => `Arxivga oʻtkazilgan · ${d}` },
};

export default function MyListings() {
  const router = useRouter();
  const [tab, setTab] = useState<MyListingStatus>('active');
  const { data, isLoading, isRefetching, refetch } = useMyListings();
  const items = (data ?? []).filter((l) => l.status === tab);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={refetch} tintColor={colors.green} />}
      >
        <View style={styles.top}>
          <BackButton />
          <Pressable onPress={() => router.push('/post')} style={styles.new} accessibilityRole="button">
            <Icon name="plus" size={16} color={colors.white} />
            <Text style={styles.newText}>Yangi</Text>
          </Pressable>
        </View>
        <Text style={styles.h1}>Eʼlonlarim</Text>
        <Segmented
          tone="raised"
          value={tab}
          onChange={setTab}
          options={[
            { value: 'active', label: 'Faol' },
            { value: 'review', label: 'Tekshiruvda' },
            { value: 'archive', label: 'Arxiv' },
          ]}
        />

        {isLoading ? <ActivityIndicator color={colors.green} style={{ marginTop: 32 }} /> : null}

        {items.map((l) => {
          const st = STATUS[l.status];
          return (
            <View key={l.id} style={styles.card}>
              <Pressable onPress={() => router.push(l.isJob ? `/job/${l.id}` : `/listing/${l.id}`)} style={styles.photo}>
                <Photo seed={l.id} source={l.image} style={StyleSheet.absoluteFill} />
                <View style={[styles.pill, { backgroundColor: st.bg }]}>
                  <Text style={[styles.pillText, { color: st.fg }]}>{st.label}</Text>
                </View>
              </Pressable>
              <View style={styles.body}>
                <View>
                  <Text style={[styles.price, type.num]}>{l.price}</Text>
                  <Text style={styles.title} numberOfLines={1}>
                    {l.title}
                  </Text>
                </View>
                <Text style={type.small}>{st.note(longDate(l.postedAt))}</Text>
                <View style={styles.actions}>
                  <Pressable onPress={() => router.push(l.isJob ? `/job/${l.id}` : `/listing/${l.id}`)} style={styles.edit}>
                    <Text style={styles.editText}>Koʻrish</Text>
                  </Pressable>
                  {l.status === 'active' ? (
                    <Pressable
                      onPress={() => Alert.alert('TOPga koʻtarish', 'Pullik xizmat tez orada ishga tushadi.')}
                      style={styles.boost}
                    >
                      <Text style={styles.boostText}>TOPga koʻtarish</Text>
                    </Pressable>
                  ) : null}
                </View>
              </View>
            </View>
          );
        })}

        {!isLoading && items.length === 0 ? (
          <View style={styles.empty}>
            <Text style={[type.small, { textAlign: 'center', fontSize: 15 }]}>Bu boʻlimda eʼlon yoʻq</Text>
          </View>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.ground },
  content: { paddingHorizontal: 20, paddingTop: 12, paddingBottom: 60, gap: 16 },
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  new: { flexDirection: 'row', alignItems: 'center', gap: 6, height: 44, paddingHorizontal: 16, borderRadius: radius.pill, backgroundColor: colors.ink },
  newText: { color: colors.white, fontWeight: '700', fontSize: 14 },
  h1: { fontSize: 34, letterSpacing: -1.5, fontWeight: '800', color: colors.ink },
  card: { borderRadius: 26, backgroundColor: colors.surface, overflow: 'hidden' },
  photo: { height: 170, backgroundColor: colors.border },
  pill: { position: 'absolute', top: 12, left: 12, height: 28, paddingHorizontal: 12, borderRadius: radius.pill, justifyContent: 'center' },
  pillText: { fontSize: 12, fontWeight: '800' },
  body: { paddingHorizontal: 16, paddingTop: 14, paddingBottom: 16, gap: 10 },
  price: { fontSize: 22, fontWeight: '800', letterSpacing: -0.7, color: colors.ink },
  title: { fontWeight: '600', fontSize: 15, color: colors.ink },
  actions: { flexDirection: 'row', gap: 8 },
  edit: { flex: 1, height: 46, borderRadius: radius.pill, borderWidth: 1, borderColor: colors.border, alignItems: 'center', justifyContent: 'center' },
  editText: { fontWeight: '700', fontSize: 14, color: colors.ink },
  boost: { flex: 1.2, height: 46, borderRadius: radius.pill, backgroundColor: colors.goldSoft, alignItems: 'center', justifyContent: 'center' },
  boostText: { fontWeight: '800', fontSize: 14, color: colors.goldInk },
  empty: { padding: 32, borderRadius: 24, borderWidth: 1.5, borderStyle: 'dashed', borderColor: '#CFCFC7' },
});
