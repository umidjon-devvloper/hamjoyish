import { useLocalSearchParams, useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Photo } from '@/components/Photo';
import { BackButton, Icon } from '@/components/ui';
import { DEAL_LABEL, paramsToFilters, useHomes, type Home } from '@/lib/data';
import { colors, radius, type } from '@/lib/theme';

/** Short pin label: $89K, 4,5 mln, 450 ming. */
function pinLabel(h: Home): string {
  if (h.currency === 'USD' && h.amount != null && h.amount >= 10_000) return `$${Math.round(h.amount / 1000)}K`;
  return h.price;
}

/**
 * Stylised city map (no map SDK in the app yet): roads, parks and water are
 * drawn like the design, listings sit at their `map` position.
 */
export default function MapScreen() {
  const params = useLocalSearchParams<Record<string, string>>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const filters = useMemo(() => paramsToFilters(params), [params]);
  const { data } = useHomes(filters);
  const homes = data ?? [];
  const [selId, setSelId] = useState<string | null>(null);
  const sel = homes.find((h) => h.id === selId) ?? homes[0];

  return (
    <View style={styles.container}>
      <View style={StyleSheet.absoluteFill} pointerEvents="none">
        {Array.from({ length: 20 }, (_, i) => (
          <View key={`h${i}`} style={[styles.grid, { top: i * 46, left: 0, right: 0, height: 1 }]} />
        ))}
        {Array.from({ length: 10 }, (_, i) => (
          <View key={`v${i}`} style={[styles.grid, { left: i * 46, top: 0, bottom: 0, width: 1 }]} />
        ))}
        <View style={[styles.blob, { left: '6%', top: '18%', width: '40%', height: '18%', backgroundColor: '#D2E2CC', borderRadius: 40 }]} />
        <View style={[styles.blob, { right: '-10%', top: '58%', width: '55%', height: '16%', backgroundColor: '#CFE0EA', borderRadius: 60 }]} />
        <View style={[styles.road, { left: '-10%', right: '-10%', top: '40%', height: 22, transform: [{ rotate: '-12deg' }] }]} />
        <View style={[styles.road, { top: '-10%', bottom: '-10%', left: '54%', width: 18, transform: [{ rotate: '8deg' }] }]} />
        <View style={[styles.road, { left: '-10%', right: '-10%', top: '70%', height: 12, transform: [{ rotate: '4deg' }] }]} />
      </View>

      {homes.map((h) => {
        const on = sel?.id === h.id;
        return (
          <Pressable
            key={h.id}
            accessibilityLabel={`${h.title}, ${h.price}`}
            onPress={() => setSelId(h.id)}
            style={[
              styles.pin,
              { left: `${h.map.x}%`, top: `${h.map.y}%` },
              on ? styles.pinOn : styles.pinOff,
            ]}
          >
            <Text style={[styles.pinText, type.num, on && { color: colors.white }]}>{pinLabel(h)}</Text>
          </Pressable>
        );
      })}
      <View style={styles.me} accessibilityLabel="Siz shu yerdasiz" />

      <View style={[styles.top, { top: insets.top + 10 }]}>
        <BackButton />
        <Pressable onPress={() => router.navigate('/search')} style={[styles.search, styles.float]}>
          <Icon name="search" size={18} />
          <View>
            <Text style={{ fontWeight: '700', color: colors.ink }}>{filters.q || 'Toshkent'}</Text>
            <Text style={type.small}>{homes.length} ta eʼlon xaritada</Text>
          </View>
        </Pressable>
      </View>
      <View style={[styles.tools, { top: insets.top + 76 }]}>
        <Pressable
          accessibilityLabel="Mening joylashuvim"
          onPress={() => Alert.alert('Joylashuv', 'GPS ulanishi keyingi yangilanishda qoʻshiladi.')}
          style={[styles.tool, styles.float]}
        >
          <Icon name="navigation" size={18} color={colors.green} />
        </Pressable>
        <Pressable accessibilityLabel="Qatlamlar" style={[styles.tool, styles.float]}>
          <Icon name="layers" size={18} />
        </Pressable>
      </View>

      {sel ? (
        <Pressable onPress={() => router.push(`/listing/${sel.id}`)} style={[styles.card, styles.float, { bottom: insets.bottom + 24 }]}>
          <Photo seed={sel.id} source={sel.images[0]} style={styles.cardImg} contentFit="cover" />
          <View style={{ flex: 1, minWidth: 0, justifyContent: 'center', gap: 3 }}>
            <Text style={styles.kicker}>{DEAL_LABEL[sel.deal].toUpperCase()}</Text>
            <Text style={[styles.price, type.num]} numberOfLines={1}>
              {sel.price}
              {sel.unit ? <Text style={styles.unit}> {sel.unit}</Text> : null}
            </Text>
            <Text style={styles.title} numberOfLines={1}>
              {sel.title}
            </Text>
            <Text style={type.small} numberOfLines={1}>
              {sel.facts.join(' · ')}
            </Text>
          </View>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#E9EEE6', overflow: 'hidden' },
  grid: { position: 'absolute', backgroundColor: '#DFE6DB' },
  blob: { position: 'absolute' },
  road: { position: 'absolute', backgroundColor: colors.white, borderWidth: 1, borderColor: '#E4E8E1' },
  pin: {
    position: 'absolute', height: 36, paddingHorizontal: 12, borderRadius: radius.pill, justifyContent: 'center',
    transform: [{ translateX: -30 }, { translateY: -18 }],
  },
  pinOff: { backgroundColor: colors.white, zIndex: 1, shadowColor: colors.ink, shadowOpacity: 0.3, shadowRadius: 8, shadowOffset: { width: 0, height: 4 }, elevation: 3 },
  pinOn: {
    backgroundColor: colors.ink, borderWidth: 2, borderColor: colors.white, zIndex: 3,
    transform: [{ translateX: -30 }, { translateY: -18 }, { scale: 1.1 }],
    shadowColor: colors.ink, shadowOpacity: 0.45, shadowRadius: 12, shadowOffset: { width: 0, height: 8 }, elevation: 8,
  },
  pinText: { fontSize: 13, fontWeight: '800', color: colors.ink },
  me: {
    position: 'absolute', left: '47%', top: '48%', width: 18, height: 18, borderRadius: 9, backgroundColor: colors.green,
    borderWidth: 3, borderColor: colors.white,
  },
  top: { position: 'absolute', left: 16, right: 16, flexDirection: 'row', gap: 10 },
  float: { shadowColor: colors.ink, shadowOpacity: 0.25, shadowRadius: 14, shadowOffset: { width: 0, height: 8 }, elevation: 6 },
  search: { flex: 1, height: 50, borderRadius: radius.pill, backgroundColor: colors.white, flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 16 },
  tools: { position: 'absolute', right: 16, gap: 8 },
  tool: { width: 46, height: 46, borderRadius: 16, backgroundColor: colors.white, alignItems: 'center', justifyContent: 'center' },
  card: { position: 'absolute', left: 16, right: 16, flexDirection: 'row', gap: 12, padding: 10, borderRadius: 28, backgroundColor: colors.white },
  cardImg: { width: 112, height: 112, borderRadius: 20 },
  kicker: { fontSize: 12, fontWeight: '800', letterSpacing: 0.7, color: colors.green },
  price: { fontSize: 22, fontWeight: '800', letterSpacing: -0.7, color: colors.ink },
  unit: { fontSize: 12, fontWeight: '500', color: colors.muted, letterSpacing: 0 },
  title: { fontSize: 15, fontWeight: '600', color: colors.ink },
});
