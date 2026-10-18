import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useRouter, type Href } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View, type ImageSourcePropType } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Photo } from '@/components/Photo';
import { BackButton, Icon, SectionLabel, type IconName } from '@/components/ui';
import { getApi } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { longDate, timeAgo } from '@/lib/data';
import { photos } from '@/lib/images';
import { colors, radius } from '@/lib/theme';

interface Note {
  id: string;
  title: string;
  text: string;
  oldPrice?: string;
  newPrice?: string;
  at: string;
  unread: boolean;
  href: Href;
  visual: { kind: 'photo'; src: ImageSourcePropType; badge: IconName } | { kind: 'icon'; icon: IconName; tone: 'mint' | 'soft' } | { kind: 'avatar'; letter: string };
}

const ago = (min: number) => new Date(Date.now() - min * 60_000).toISOString();

const DEMO: Note[] = [
  {
    id: 'd1', title: 'Narx tushdi', text: 'Zamonaviy hovli, Qibray:', oldPrice: '$275 000', newPrice: '$265 000', at: ago(120), unread: true,
    href: '/listing/demo-a', visual: { kind: 'photo', src: photos.hovliZamonaviy, badge: 'trending-down' },
  },
  {
    id: 'd2', title: 'Dilshod A. yozdi', text: '“Ertaga soat 11 da kelsangiz boʻladi”', at: ago(10), unread: true,
    href: '/chat', visual: { kind: 'avatar', letter: 'D' },
  },
  {
    id: 'd3', title: '2 ta yangi eʼlon', text: 'Saqlangan qidiruv: 3–4 xonali, Yunusobod', at: ago(300), unread: false,
    href: { pathname: '/results', params: { q: 'Yunusobod', deal: 'sotuv', rooms: '3,4' } }, visual: { kind: 'icon', icon: 'search', tone: 'mint' },
  },
  {
    id: 'd4', title: 'Arizangiz koʻrildi', text: 'Uzum Technologies · Senior UI/UX Dizayner', at: ago(60 * 24 * 3), unread: false,
    href: '/applications', visual: { kind: 'icon', icon: 'briefcase', tone: 'mint' },
  },
  {
    id: 'd5', title: 'Eʼloningiz chop etildi', text: '3 xonali kvartira, Yunusobod', at: ago(60 * 24 * 5), unread: false,
    href: '/my-listings', visual: { kind: 'icon', icon: 'check-circle', tone: 'soft' },
  },
];

interface RawNote {
  id: string;
  type: string;
  payload: Record<string, unknown>;
  readAt: string | null;
  createdAt: string;
}

function fromApi(n: RawNote): Note {
  const p = n.payload ?? {};
  const str = (k: string) => (typeof p[k] === 'string' ? (p[k] as string) : '');
  const base = { id: n.id, at: n.createdAt, unread: !n.readAt };
  switch (n.type) {
    case 'new_message':
      return { ...base, title: 'Yangi xabar', text: str('preview') || str('body') || 'Sizga xabar keldi', href: str('chatId') ? `/chat/${str('chatId')}` : '/chat', visual: { kind: 'icon', icon: 'message-circle', tone: 'mint' } };
    case 'application_received':
      return { ...base, title: 'Yangi ariza', text: str('title') || 'Vakansiyangizga ariza keldi', href: '/my-listings', visual: { kind: 'icon', icon: 'user-plus', tone: 'mint' } };
    case 'application_status_changed':
      return { ...base, title: 'Ariza holati oʻzgardi', text: str('title') || 'Arizangiz koʻrib chiqildi', href: '/applications', visual: { kind: 'icon', icon: 'briefcase', tone: 'mint' } };
    case 'listing_approved':
      return { ...base, title: 'Eʼloningiz chop etildi', text: str('title'), href: '/my-listings', visual: { kind: 'icon', icon: 'check-circle', tone: 'soft' } };
    case 'listing_rejected':
      return { ...base, title: 'Eʼlon rad etildi', text: str('reason') || str('title'), href: '/my-listings', visual: { kind: 'icon', icon: 'alert-circle', tone: 'soft' } };
    default:
      return { ...base, title: str('title') || 'HamJoy', text: str('body'), href: '/(tabs)', visual: { kind: 'icon', icon: 'bell', tone: 'soft' } };
  }
}

export default function Notifications() {
  const router = useRouter();
  const qc = useQueryClient();
  const { isAuthenticated } = useAuth();
  const { data } = useQuery({
    queryKey: ['notifications'],
    enabled: isAuthenticated,
    queryFn: async () => {
      try {
        return ((await getApi().notifications.list()) as unknown as RawNote[]).map(fromApi);
      } catch {
        return [];
      }
    },
  });
  const notes = data?.length ? data : DEMO;
  const isDemo = !data?.length;

  const readAll = useMutation({
    mutationFn: async () => {
      if (!isDemo) await getApi().notifications.readAll();
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['notifications'] }),
  });

  const open = (n: Note) => {
    if (!isDemo && n.unread) getApi().notifications.read(n.id).then(() => qc.invalidateQueries({ queryKey: ['notifications'] }), () => {});
    router.push(n.href);
  };

  const dayStart = new Date().setHours(0, 0, 0, 0);
  const weekStart = dayStart - 6 * 86_400_000;
  const groups = [
    { title: 'BUGUN', items: notes.filter((n) => +new Date(n.at) >= dayStart) },
    { title: 'SHU HAFTA', items: notes.filter((n) => +new Date(n.at) < dayStart && +new Date(n.at) >= weekStart) },
    { title: 'AVVALROQ', items: notes.filter((n) => +new Date(n.at) < weekStart) },
  ].filter((g) => g.items.length);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.top}>
          <BackButton />
          <Pressable onPress={() => readAll.mutate()} style={styles.readAll} accessibilityRole="button">
            <Text style={styles.readAllText}>Hammasi oʻqildi</Text>
          </Pressable>
        </View>
        <Text style={styles.h1}>Bildirishnomalar</Text>

        {groups.map((g, gi) => (
          <View key={g.title} style={{ gap: 10, marginTop: gi ? 10 : 6 }}>
            <SectionLabel>{g.title}</SectionLabel>
            {g.items.map((n) => {
              const fresh = g.title === 'BUGUN';
              return (
                <Pressable key={n.id} onPress={() => open(n)} style={[styles.row, fresh && { backgroundColor: colors.surface }]}>
                  <Visual v={n.visual} />
                  <View style={{ flex: 1, gap: 2 }}>
                    <Text style={[styles.title, fresh && { fontWeight: '800' }]}>{n.title}</Text>
                    <Text style={[styles.text, fresh && { color: '#3B4239' }]}>
                      {n.text}
                      {n.oldPrice ? (
                        <>
                          {' '}
                          <Text style={styles.old}>{n.oldPrice}</Text> → <Text style={styles.new}>{n.newPrice}</Text>
                        </>
                      ) : null}
                    </Text>
                    <Text style={styles.time}>{fresh ? timeAgo(n.at) : longDate(n.at)}</Text>
                  </View>
                  {n.unread ? <View style={styles.unread} accessibilityLabel="Oʻqilmagan" /> : null}
                </Pressable>
              );
            })}
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

function Visual({ v }: { v: Note['visual'] }) {
  if (v.kind === 'photo') {
    return (
      <View>
        <Photo seed="note" source={v.src} style={styles.visual} />
        <View style={styles.badge}>
          <Icon name={v.badge} size={12} color={colors.goldInk} />
        </View>
      </View>
    );
  }
  if (v.kind === 'avatar') {
    return (
      <View style={[styles.visual, { borderRadius: 28, backgroundColor: colors.deep }]}>
        <Text style={{ color: colors.goldSoft, fontWeight: '800', fontSize: 20 }}>{v.letter}</Text>
      </View>
    );
  }
  return (
    <View style={[styles.visual, { backgroundColor: v.tone === 'mint' ? colors.mint : colors.hairline }]}>
      <Icon name={v.icon} size={20} color={v.tone === 'mint' ? colors.green : colors.ink} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.ground },
  content: { paddingHorizontal: 20, paddingTop: 12, paddingBottom: 40, gap: 14 },
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  readAll: { height: 40, paddingHorizontal: 14, borderRadius: radius.pill, backgroundColor: colors.field, justifyContent: 'center' },
  readAllText: { fontSize: 13, fontWeight: '700', color: colors.ink },
  h1: { marginTop: 4, fontSize: 34, letterSpacing: -1.5, fontWeight: '800', color: colors.ink },
  row: { flexDirection: 'row', gap: 12, padding: 14, borderRadius: 22 },
  visual: { width: 56, height: 56, borderRadius: 16, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  badge: {
    position: 'absolute', right: -4, bottom: -4, width: 24, height: 24, borderRadius: 12, backgroundColor: colors.goldSoft,
    borderWidth: 2, borderColor: colors.white, alignItems: 'center', justifyContent: 'center',
  },
  title: { fontWeight: '700', fontSize: 15, color: colors.ink },
  text: { fontSize: 14, color: colors.muted, lineHeight: 19 },
  old: { textDecorationLine: 'line-through', color: colors.muted },
  new: { fontWeight: '800', color: colors.green },
  time: { fontSize: 12, color: colors.muted },
  unread: { width: 10, height: 10, borderRadius: 5, backgroundColor: colors.green, marginTop: 6 },
});
