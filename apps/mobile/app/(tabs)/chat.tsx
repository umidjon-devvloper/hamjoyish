import { useQueries, useQuery } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, RefreshControl, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Photo } from '@/components/Photo';
import { Chip, EmptyState, Icon } from '@/components/ui';
import { getApi } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { shortDate, toHome, type RawListing } from '@/lib/data';
import { colors, radius, TAB_BAR_SPACE } from '@/lib/theme';

interface ChatRow {
  id: string;
  listingId: string;
  buyerId: string;
  sellerId: string;
  lastMessageAt: string | null;
  unread: number;
  listing: { id: string; title: string; status: string } | null;
}

type Tab = 'all' | 'uy' | 'ish';

function when(iso: string | null): string {
  if (!iso) return '';
  const d = new Date(iso);
  const today = new Date().setHours(0, 0, 0, 0);
  if (+d >= today) return d.toLocaleTimeString('uz-UZ', { hour: '2-digit', minute: '2-digit' });
  if (+d >= today - 86_400_000) return 'Kecha';
  return shortDate(iso);
}

export default function ChatList() {
  const router = useRouter();
  const { me } = useAuth();
  const [tab, setTab] = useState<Tab>('all');
  const [q, setQ] = useState('');
  const { data, isLoading, isRefetching, refetch } = useQuery({
    queryKey: ['chats'],
    queryFn: async () => (await getApi().chats.list()) as unknown as ChatRow[],
    refetchInterval: 15_000,
  });
  const chats = data ?? [];

  // Listing details give each row its photo, price and Uy-joy / Ish kind.
  const listings = useQueries({
    queries: chats.map((c) => ({
      queryKey: ['listing-raw', c.listingId],
      staleTime: 5 * 60_000,
      queryFn: async () => (await getApi().listings.get(c.listingId)) as unknown as RawListing,
    })),
  });
  const byId = new Map(listings.map((l) => l.data).filter((l): l is RawListing => Boolean(l)).map((l) => [l.id, l]));

  const rows = chats
    .map((c) => {
      const raw = byId.get(c.listingId);
      const kind: Tab = raw?.type === 'job' ? 'ish' : 'uy';
      const home = raw && kind === 'uy' ? toHome(raw) : null;
      const iAmSeller = c.sellerId === me?.user.id;
      const title = c.listing?.title ?? raw?.title ?? 'Eʼlon mavjud emas';
      return {
        ...c,
        kind,
        title,
        name: iAmSeller ? (kind === 'ish' ? 'Nomzod' : 'Xaridor') : kind === 'ish' ? 'Ish beruvchi' : 'Sotuvchi',
        topic: home ? `${title} · ${home.price}` : title,
        image: home?.images[0],
        last: iAmSeller ? 'Eʼloningiz boʻyicha yozishdi' : 'Eʼlon boʻyicha suhbat',
      };
    })
    .filter((c) => tab === 'all' || c.kind === tab)
    .filter((c) => !q || `${c.title} ${c.name}`.toLowerCase().includes(q.toLowerCase()));

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <FlatList
        data={rows}
        keyExtractor={(c) => c.id}
        contentContainerStyle={styles.list}
        refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={refetch} tintColor={colors.green} />}
        ListHeaderComponent={
          <View style={styles.header}>
            <Text style={styles.h1}>Xabarlar</Text>
            <View style={styles.field}>
              <Icon name="search" size={18} color={colors.muted} />
              <TextInput
                value={q}
                onChangeText={setQ}
                placeholder="Ism yoki eʼlon"
                placeholderTextColor={colors.dim}
                style={styles.input}
                accessibilityLabel="Suhbat qidirish"
              />
            </View>
            <View style={{ flexDirection: 'row', gap: 8 }}>
              {(
                [
                  ['all', 'Barchasi'],
                  ['uy', 'Uy-joy'],
                  ['ish', 'Ish'],
                ] as const
              ).map(([id, label]) => (
                <Chip key={id} label={label} tone="ink" selected={tab === id} onPress={() => setTab(id)} />
              ))}
            </View>
          </View>
        }
        ListEmptyComponent={
          isLoading ? (
            <ActivityIndicator color={colors.green} style={{ marginTop: 32 }} />
          ) : (
            <EmptyState icon="message-circle" title="Hali suhbat yoʻq" text="Eʼlon sahifasida “Yozish” tugmasini bosing — suhbat shu yerda paydo boʻladi." />
          )
        }
        renderItem={({ item }) => {
          const un = item.unread > 0;
          return (
            <Pressable
              onPress={() => router.push(`/chat/${item.id}`)}
              style={({ pressed }) => [styles.row, un && { backgroundColor: colors.surface }, pressed && { opacity: 0.8 }]}
            >
              <View>
                {item.image ? (
                  <Photo seed={item.listingId} source={item.image} style={styles.img} />
                ) : (
                  <View style={[styles.img, { backgroundColor: item.kind === 'ish' ? colors.goldSoft : colors.mint, alignItems: 'center', justifyContent: 'center' }]}>
                    <Icon name={item.kind === 'ish' ? 'briefcase' : 'home'} size={22} color={item.kind === 'ish' ? colors.goldInk : colors.green} />
                  </View>
                )}
                <View style={styles.initial}>
                  <Text style={styles.initialText}>{item.name[0]}</Text>
                </View>
              </View>
              <View style={{ flex: 1, minWidth: 0, gap: 1 }}>
                <View style={styles.line}>
                  <Text style={styles.name}>{item.name}</Text>
                  <Text style={[styles.time, un && { color: colors.green, fontWeight: '700' }]}>{when(item.lastMessageAt)}</Text>
                </View>
                <Text style={styles.topic} numberOfLines={1}>
                  {item.topic}
                </Text>
                <View style={styles.line}>
                  <Text style={[styles.last, un && { color: colors.ink, fontWeight: '600' }]} numberOfLines={1}>
                    {un ? `${item.unread} ta yangi xabar` : item.last}
                  </Text>
                  {un ? (
                    <View style={styles.badge}>
                      <Text style={styles.badgeText}>{item.unread}</Text>
                    </View>
                  ) : null}
                </View>
              </View>
            </Pressable>
          );
        }}
        ItemSeparatorComponent={() => <View style={{ height: 2 }} />}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.ground },
  list: { paddingHorizontal: 12, paddingBottom: TAB_BAR_SPACE },
  header: { gap: 14, paddingTop: 16, paddingBottom: 14, paddingHorizontal: 8 },
  h1: { fontSize: 34, letterSpacing: -1.5, fontWeight: '800', color: colors.ink },
  field: { height: 50, borderRadius: radius.pill, backgroundColor: colors.surface, flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 16 },
  input: { flex: 1, fontSize: 15, color: colors.ink },
  row: { flexDirection: 'row', gap: 14, paddingVertical: 12, paddingHorizontal: 10, borderRadius: 22 },
  img: { width: 56, height: 56, borderRadius: 18 },
  initial: {
    position: 'absolute', right: -4, bottom: -4, width: 26, height: 26, borderRadius: 13, backgroundColor: colors.deep,
    borderWidth: 2, borderColor: colors.ground, alignItems: 'center', justifyContent: 'center',
  },
  initialText: { color: colors.goldSoft, fontSize: 11, fontWeight: '800' },
  line: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  name: { fontWeight: '800', fontSize: 15, color: colors.ink },
  time: { fontSize: 12, color: colors.muted },
  topic: { fontSize: 12, fontWeight: '700', color: colors.green },
  last: { flex: 1, fontSize: 14, color: colors.muted },
  badge: { minWidth: 20, height: 20, paddingHorizontal: 6, borderRadius: 10, backgroundColor: colors.green, alignItems: 'center', justifyContent: 'center' },
  badgeText: { color: colors.white, fontSize: 11, fontWeight: '800' },
});
