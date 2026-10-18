import { useMutation } from '@tanstack/react-query';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Photo } from '@/components/Photo';
import { Button, Icon, SheetHandle, Stepper } from '@/components/ui';
import { getApi } from '@/lib/api';
import { formatSom, monthName, useHome } from '@/lib/data';
import { colors, type } from '@/lib/theme';

const WEEK = ['Du', 'Se', 'Ch', 'Pa', 'Ju', 'Sh', 'Ya'];

export default function Booking() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { data: home } = useHome(id);

  const today = new Date();
  const [month, setMonth] = useState(() => new Date(today.getFullYear(), today.getMonth(), 1));
  const [start, setStart] = useState<Date | null>(null);
  const [end, setEnd] = useState<Date | null>(null);
  const [guests, setGuests] = useState(1);

  const nightly = home?.amount ?? 0;
  const nights = start && end ? Math.round((+end - +start) / 86_400_000) : 0;
  const maxGuests = home?.maxGuests ?? 4;
  const fmt = (d: Date | null) => (d ? `${d.getDate()}-${monthName(d.getMonth()).slice(0, 3).toLowerCase()}` : null);

  const firstDow = (month.getDay() + 6) % 7; // Monday first
  const daysIn = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  const midnight = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const isCurrentMonth = month.getFullYear() === today.getFullYear() && month.getMonth() === today.getMonth();

  const pick = (d: Date) => {
    if (!start || end) {
      setStart(d);
      setEnd(null);
    } else if (d > start) setEnd(d);
    else {
      setStart(d);
      setEnd(null);
    }
  };

  const send = useMutation({
    mutationFn: async () => {
      if (!home || home.isDemo) return null;
      const chat = await getApi().chats.start(home.id);
      await getApi().chats.send(chat.id, `Assalomu alaykum! ${fmt(start)} – ${fmt(end)} (${nights} kecha), ${guests} mehmon uchun bron qilmoqchiman.`);
      return chat;
    },
    onSuccess: (chat) => {
      if (chat) router.replace(`/chat/${chat.id}`);
      else Alert.alert('Soʻrov yuborildi', 'Namuna eʼlon: egasi bilan chat ochilmaydi.', [{ text: 'Yaxshi', onPress: () => router.back() }]);
    },
    onError: (err) => Alert.alert('Yuborilmadi', (err as Error).message),
  });

  return (
    <View style={styles.backdrop}>
      <Pressable style={StyleSheet.absoluteFill} onPress={() => router.back()} accessibilityLabel="Yopish" />
      <View style={[styles.sheet, { paddingBottom: insets.bottom + 16 }]} accessibilityViewIsModal>
        <SheetHandle />
        <View style={styles.head}>
          {home ? <Photo seed={home.id} source={home.images[0]} style={styles.thumb} /> : <View style={styles.thumb} />}
          <View style={{ flex: 1, minWidth: 0 }}>
            <Text style={styles.title} numberOfLines={1}>
              {home?.title ?? '…'}
            </Text>
            <Text style={type.small} numberOfLines={1}>
              {nightly ? formatSom(nightly) : home?.price} / kecha · {maxGuests} mehmongacha
            </Text>
          </View>
          <Pressable onPress={() => router.back()} accessibilityLabel="Yopish" style={styles.close}>
            <Icon name="x" size={16} />
          </Pressable>
        </View>

        <View style={styles.dates}>
          <View style={styles.date}>
            <Text style={styles.dateLabel}>Kelish</Text>
            <Text style={styles.dateValue}>{fmt(start) ?? '—'}</Text>
          </View>
          <View style={styles.date}>
            <Text style={styles.dateLabel}>Ketish</Text>
            <Text style={styles.dateValue}>{fmt(end) ?? 'Tanlang'}</Text>
          </View>
        </View>

        <View>
          <View style={styles.monthRow}>
            <Pressable
              disabled={isCurrentMonth}
              onPress={() => setMonth(new Date(month.getFullYear(), month.getMonth() - 1, 1))}
              accessibilityLabel="Oldingi oy"
              hitSlop={8}
              style={{ opacity: isCurrentMonth ? 0.3 : 1 }}
            >
              <Icon name="chevron-left" size={20} />
            </Pressable>
            <Text style={styles.month}>
              {monthName(month.getMonth())} {month.getFullYear()}
            </Text>
            <Pressable onPress={() => setMonth(new Date(month.getFullYear(), month.getMonth() + 1, 1))} accessibilityLabel="Keyingi oy" hitSlop={8}>
              <Icon name="chevron-right" size={20} />
            </Pressable>
          </View>
          <View style={styles.week}>
            {WEEK.map((w) => (
              <Text key={w} style={styles.weekDay}>
                {w}
              </Text>
            ))}
          </View>
          <View style={styles.grid}>
            {Array.from({ length: firstDow }, (_, i) => (
              <View key={`e${i}`} style={styles.cell} />
            ))}
            {Array.from({ length: daysIn }, (_, i) => {
              const d = new Date(month.getFullYear(), month.getMonth(), i + 1);
              const past = d < midnight;
              const edge = (start && +d === +start) || (end && +d === +end);
              const inRange = start && end && d > start && d < end;
              return (
                <Pressable
                  key={i}
                  disabled={past}
                  onPress={() => pick(d)}
                  accessibilityLabel={`${i + 1}-${monthName(month.getMonth()).toLowerCase()}${past ? ', mavjud emas' : ''}`}
                  accessibilityState={{ selected: Boolean(edge), disabled: past }}
                  style={[styles.cell, inRange && styles.cellRange, edge && styles.cellEdge]}
                >
                  <Text
                    style={[
                      styles.day,
                      type.num,
                      past && styles.dayPast,
                      inRange && { color: '#123F26', fontWeight: '700' },
                      edge && { color: colors.white, fontWeight: '800' },
                    ]}
                  >
                    {i + 1}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        <View style={styles.guests}>
          <View>
            <Text style={{ fontWeight: '700', color: colors.ink, fontSize: 15 }}>Mehmonlar</Text>
            <Text style={type.small}>Kattalar</Text>
          </View>
          <Stepper value={guests} onChange={setGuests} min={1} max={maxGuests} />
        </View>

        <View style={styles.footer}>
          <View style={{ flex: 1 }}>
            <Text style={type.small}>{nights} kecha · jami</Text>
            <Text style={[styles.total, type.num]} numberOfLines={1} adjustsFontSizeToFit>
              {formatSom(nights * nightly)}
            </Text>
          </View>
          <Button label="Soʻrov yuborish" tone="green" disabled={nights === 0} loading={send.isPending} onPress={() => send.mutate()} />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(14,20,17,0.45)' },
  sheet: { borderTopLeftRadius: 32, borderTopRightRadius: 32, backgroundColor: colors.white, paddingHorizontal: 20, paddingTop: 10, gap: 14 },
  head: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  thumb: { width: 56, height: 56, borderRadius: 16, backgroundColor: colors.field },
  title: { fontWeight: '800', color: colors.ink, fontSize: 15 },
  close: { width: 40, height: 40, borderRadius: 20, backgroundColor: colors.hairline, alignItems: 'center', justifyContent: 'center' },
  dates: { flexDirection: 'row', gap: 8 },
  date: { flex: 1, paddingVertical: 10, paddingHorizontal: 14, borderRadius: 18, backgroundColor: colors.ground },
  dateLabel: { fontSize: 12, color: colors.muted, fontWeight: '600' },
  dateValue: { fontWeight: '800', color: colors.ink, fontSize: 15 },
  monthRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 },
  month: { fontWeight: '800', fontSize: 17, color: colors.ink },
  week: { flexDirection: 'row', marginBottom: 4 },
  weekDay: { flex: 1, textAlign: 'center', fontSize: 12, fontWeight: '700', color: colors.muted },
  grid: { flexDirection: 'row', flexWrap: 'wrap', rowGap: 4 },
  cell: { width: `${100 / 7}%`, height: 40, alignItems: 'center', justifyContent: 'center', borderRadius: 20 },
  cellRange: { backgroundColor: colors.mint, borderRadius: 0 },
  cellEdge: { backgroundColor: colors.ink, borderRadius: 20 },
  day: { fontSize: 14, fontWeight: '600', color: colors.ink },
  dayPast: { color: '#B5B8B0', textDecorationLine: 'line-through' },
  guests: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 10, borderTopWidth: 1, borderTopColor: colors.hairline },
  footer: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  total: { fontSize: 22, fontWeight: '800', letterSpacing: -0.7, color: colors.ink },
});
