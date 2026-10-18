import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { RangeSlider } from '@/components/RangeSlider';
import { Button, Chip, Icon, RoundButton, Segmented, Toggle } from '@/components/ui';
import { applyFilters, filtersToParams, formatMoney, PRICE_RANGE, useHomes, type Deal, type HomeFilters, type PropertyKind } from '@/lib/data';
import { usePrefs } from '@/lib/prefs';
import { colors, radius, TAB_BAR_SPACE } from '@/lib/theme';

const DEALS: { value: Deal; label: string }[] = [
  { value: 'sotuv', label: 'Sotib olish' },
  { value: 'ijara', label: 'Ijara' },
  { value: 'kunlik', label: 'Kunlik' },
];
const ROOMS = ['1', '2', '3', '4', '5+'];
const KINDS: { id: PropertyKind | 'yangi'; label: string }[] = [
  { id: 'kvartira', label: 'Kvartira' },
  { id: 'hovli', label: 'Hovli' },
  { id: 'yangi', label: 'Yangi bino' },
  { id: 'tijorat', label: 'Tijorat' },
];
const HIST = [12, 18, 26, 34, 44, 58, 70, 64, 80, 92, 86, 74, 66, 52, 40, 34, 26, 18, 12, 8].map((v) => v / 92);

export default function Search() {
  const router = useRouter();
  const { prefs, update } = usePrefs();
  const [q, setQ] = useState('');
  const [deal, setDeal] = useState<Deal>('sotuv');
  const range = PRICE_RANGE[deal];
  const [price, setPrice] = useState<[number, number]>([range.min, range.max]);
  const [rooms, setRooms] = useState<string[]>([]);
  const [kinds, setKinds] = useState<(PropertyKind | 'yangi')[]>([]);
  const [mortgage, setMortgage] = useState(false);
  const [renovated, setRenovated] = useState(false);
  const [fromOwner, setFromOwner] = useState(false);

  const pickDeal = (d: Deal) => {
    setDeal(d);
    setPrice([PRICE_RANGE[d].min, PRICE_RANGE[d].max]);
  };
  const toggleIn = <T,>(list: T[], v: T) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);

  const filters = useMemo<HomeFilters>(
    () => ({
      q: q.trim() || undefined,
      deal,
      rooms,
      kinds: kinds.filter((k): k is PropertyKind => k !== 'yangi'),
      newBuild: kinds.includes('yangi'),
      min: price[0] > range.min ? price[0] : null,
      max: price[1] < range.max ? price[1] : null,
      mortgage,
      renovated,
      fromOwner,
    }),
    [q, deal, rooms, kinds, price, range, mortgage, renovated, fromOwner],
  );
  // Count against the deal's list locally, so dragging the slider doesn't refetch.
  const { data: base } = useHomes({ deal });
  const count = base ? applyFilters(base, filters).length : undefined;

  const cur = deal === 'sotuv' ? 'USD' : 'UZS';
  const priceLabel =
    price[0] <= range.min && price[1] >= range.max
      ? 'Istalgan narx'
      : `${formatMoney(price[0], cur)} – ${formatMoney(price[1], cur)}${price[1] >= range.max ? '+' : ''}`;

  const reset = () => {
    setQ('');
    pickDeal('sotuv');
    setRooms([]);
    setKinds([]);
    setMortgage(false);
    setRenovated(false);
    setFromOwner(false);
  };

  const show = () => {
    const term = q.trim();
    if (term) update((p) => ({ recent: [term, ...p.recent.filter((r) => r !== term)].slice(0, 6) }));
    router.push({ pathname: '/results', params: filtersToParams(filters) });
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        <View style={styles.top}>
          <RoundButton icon="chevron-left" label="Orqaga" onPress={() => router.navigate('/')} />
          <View style={[styles.field, q ? styles.fieldActive : null]}>
            <Icon name="search" size={18} />
            <TextInput
              value={q}
              onChangeText={setQ}
              placeholder="Tuman, koʻcha yoki mulk"
              placeholderTextColor={colors.dim}
              style={styles.input}
              returnKeyType="search"
              onSubmitEditing={show}
              accessibilityLabel="Qidiruv"
            />
            {q ? (
              <Pressable onPress={() => setQ('')} hitSlop={10} accessibilityLabel="Tozalash">
                <Icon name="x-circle" size={18} color={colors.dim} />
              </Pressable>
            ) : null}
          </View>
        </View>

        {prefs.recent.length ? (
          <View style={styles.recent}>
            {prefs.recent.map((r) => (
              <Pressable key={r} onPress={() => setQ(r)} style={styles.recentItem}>
                <Icon name="clock" size={14} color="#3B4239" />
                <Text style={styles.recentText}>{r}</Text>
              </Pressable>
            ))}
          </View>
        ) : null}

        <View style={styles.section}>
          <Text style={styles.h}>Bitim turi</Text>
          <Segmented options={DEALS} value={deal} onChange={pickDeal} tone="raised" />
        </View>

        <View style={[styles.section, styles.card]}>
          <View style={styles.rowBetween}>
            <Text style={styles.h}>Narx</Text>
            <Text style={styles.priceLabel}>{priceLabel}</Text>
          </View>
          <RangeSlider
            min={range.min}
            max={range.max}
            step={range.step}
            low={price[0]}
            high={price[1]}
            onChange={(lo, hi) => setPrice([lo, hi])}
            bars={HIST}
          />
        </View>

        <View style={styles.section}>
          <Text style={styles.h}>Xonalar</Text>
          <View style={styles.rooms}>
            {ROOMS.map((r) => {
              const on = rooms.includes(r);
              return (
                <Pressable
                  key={r}
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked: on }}
                  accessibilityLabel={`${r} xona`}
                  onPress={() => setRooms(toggleIn(rooms, r))}
                  style={[styles.room, on ? styles.roomOn : styles.roomOff]}
                >
                  <Text style={[styles.roomText, on && { color: colors.white }]}>{r}</Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.h}>Mulk turi</Text>
          <View style={styles.wrap}>
            {KINDS.map((k) => (
              <Chip key={k.id} label={k.label} tone="ink" selected={kinds.includes(k.id)} onPress={() => setKinds(toggleIn(kinds, k.id))} />
            ))}
          </View>
        </View>

        <View style={styles.toggles}>
          {(
            [
              ['Ipoteka mumkin', mortgage, setMortgage],
              ['Yevroremont', renovated, setRenovated],
              ['Faqat egasidan', fromOwner, setFromOwner],
            ] as const
          ).map(([label, value, set], i) => (
            <View key={label} style={[styles.toggleRow, i < 2 && styles.divider]}>
              <Text style={styles.toggleLabel}>{label}</Text>
              <Toggle label={label} value={value} onChange={set} />
            </View>
          ))}
        </View>
      </ScrollView>

      <View style={styles.bar}>
        <Button label="Tozalash" tone="outline" onPress={reset} style={{ paddingHorizontal: 22 }} />
        <Button
          label={count == null ? 'Natijalarni koʻrsatish' : `Natijalarni koʻrsatish · ${count}`}
          onPress={show}
          style={{ flex: 1 }}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.ground },
  content: { paddingHorizontal: 20, paddingTop: 12, paddingBottom: TAB_BAR_SPACE + 80, gap: 22 },
  top: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  field: {
    flex: 1, height: 52, borderRadius: radius.pill, backgroundColor: colors.surface, flexDirection: 'row', alignItems: 'center',
    gap: 10, paddingHorizontal: 16, borderWidth: 1.5, borderColor: colors.surface,
  },
  fieldActive: { borderColor: colors.ink },
  input: { flex: 1, fontSize: 15, fontWeight: '600', color: colors.ink },
  recent: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: -8 },
  recentItem: { flexDirection: 'row', alignItems: 'center', gap: 6, height: 36, paddingHorizontal: 12, borderRadius: radius.pill, backgroundColor: colors.surface },
  recentText: { fontSize: 13, fontWeight: '600', color: '#3B4239' },
  section: { gap: 12 },
  card: { padding: 18, borderRadius: 26, backgroundColor: colors.surface },
  h: { fontSize: 17, fontWeight: '800', color: colors.ink },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' },
  priceLabel: { fontWeight: '700', color: colors.ink, fontVariant: ['tabular-nums'] },
  rooms: { flexDirection: 'row', gap: 8 },
  room: { flex: 1, height: 52, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  roomOn: { backgroundColor: colors.green },
  roomOff: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border },
  roomText: { fontSize: 17, fontWeight: '700', color: colors.ink },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  toggles: { borderRadius: 24, backgroundColor: colors.surface, overflow: 'hidden' },
  toggleRow: { minHeight: 58, paddingHorizontal: 18, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  divider: { borderBottomWidth: 1, borderBottomColor: colors.hairline },
  toggleLabel: { fontSize: 15, fontWeight: '600', color: colors.ink },
  bar: {
    position: 'absolute', left: 0, right: 0, bottom: TAB_BAR_SPACE - 14, flexDirection: 'row', gap: 10,
    paddingHorizontal: 20, paddingVertical: 10, backgroundColor: colors.ground,
  },
});
