import Constants from 'expo-constants';
import { useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BackButton, Icon, SectionLabel, Toggle } from '@/components/ui';
import { CURRENCIES, LANGUAGES, usePrefs, type NotifyKey, type ThemePref } from '@/lib/prefs';
import { colors, radius, type } from '@/lib/theme';

const THEMES: { id: ThemePref; label: string; bg: string[]; bar: string; bar2: string }[] = [
  { id: 'light', label: 'Yorugʻ', bg: [colors.ground], bar: colors.ink, bar2: colors.white },
  { id: 'dark', label: 'Tungi', bg: [colors.ink], bar: colors.goldSoft, bar2: '#1F2A23' },
  { id: 'system', label: 'Tizim', bg: [colors.ground, colors.ink], bar: colors.green, bar2: '#B9BDB4' },
];

const NOTIFY: { id: NotifyKey; label: string; hint: string }[] = [
  { id: 'msg', label: 'Yangi xabarlar', hint: 'Chatdagi har bir xabar' },
  { id: 'price', label: 'Narx tushsa', hint: 'Saqlangan eʼlonlar uchun' },
  { id: 'search', label: 'Mos yangi eʼlonlar', hint: 'Saqlangan qidiruvlar boʻyicha' },
  { id: 'promo', label: 'Yangiliklar', hint: 'Aksiyalar va maslahatlar' },
];

export default function Settings() {
  const { prefs, update } = usePrefs();

  const [open, setOpen] = useState<'language' | 'currency' | null>(null);

  const deleteAccount = () =>
    Alert.alert('Akkauntni oʻchirish', 'Barcha eʼlonlar, suhbatlar va arizalar oʻchiriladi. Bu amalni qaytarib boʻlmaydi.', [
      { text: 'Bekor qilish', style: 'cancel' },
      {
        text: 'Oʻchirish',
        style: 'destructive',
        onPress: () => Alert.alert('Soʻrov qabul qilindi', 'Akkauntni oʻchirish uchun qoʻllab-quvvatlash xizmati siz bilan bogʻlanadi.'),
      },
    ]);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <BackButton />
        <Text style={styles.h1}>Sozlamalar</Text>

        <SectionLabel>KOʻRINISH</SectionLabel>
        <View style={styles.themes}>
          {THEMES.map((t) => {
            const on = prefs.theme === t.id;
            return (
              <Pressable
                key={t.id}
                accessibilityRole="radio"
                accessibilityState={{ selected: on }}
                onPress={() => update({ theme: t.id })}
                style={[styles.theme, on && styles.themeOn]}
              >
                <View style={styles.preview}>
                  <View style={[StyleSheet.absoluteFill, { flexDirection: 'row' }]}>
                    {t.bg.map((c) => (
                      <View key={c} style={{ flex: 1, backgroundColor: c }} />
                    ))}
                  </View>
                  <View style={[styles.pbar, { width: '70%', backgroundColor: t.bar }]} />
                  <View style={[styles.pbar, { width: '45%', backgroundColor: t.bar2 }]} />
                </View>
                <Text style={styles.themeLabel}>{t.label}</Text>
              </Pressable>
            );
          })}
        </View>
        {prefs.theme !== 'light' ? <Text style={[type.small, { marginTop: -8 }]}>Tungi koʻrinish keyingi yangilanishda qoʻllanadi.</Text> : null}

        <SectionLabel style={{ marginTop: 6 }}>BILDIRISHNOMALAR</SectionLabel>
        <View style={styles.group}>
          {NOTIFY.map((n, i) => (
            <View key={n.id} style={[styles.row, i < NOTIFY.length - 1 && styles.border]}>
              <View style={{ flex: 1 }}>
                <Text style={styles.rowLabel}>{n.label}</Text>
                <Text style={type.small}>{n.hint}</Text>
              </View>
              <Toggle label={n.label} value={prefs.notify[n.id]} onChange={(v) => update((p) => ({ notify: { ...p.notify, [n.id]: v } }))} />
            </View>
          ))}
        </View>

        <SectionLabel style={{ marginTop: 6 }}>UMUMIY</SectionLabel>
        <View style={styles.group}>
          <SelectRow
            label="Til"
            value={prefs.language}
            options={LANGUAGES}
            open={open === 'language'}
            onToggle={() => setOpen(open === 'language' ? null : 'language')}
            onPick={(v) => {
              update({ language: v });
              setOpen(null);
            }}
            border
          />
          <SelectRow
            label="Narx valyutasi"
            value={prefs.currency}
            options={CURRENCIES}
            open={open === 'currency'}
            onToggle={() => setOpen(open === 'currency' ? null : 'currency')}
            onPick={(v) => {
              update({ currency: v });
              setOpen(null);
            }}
          />
        </View>

        <Pressable onPress={deleteAccount} style={styles.delete} accessibilityRole="button">
          <Text style={styles.deleteText}>Akkauntni oʻchirish</Text>
        </Pressable>
        <Text style={styles.version}>HamJoy · versiya {Constants.expoConfig?.version ?? '—'}</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

function SelectRow<T extends string>({
  label,
  value,
  options,
  open,
  onToggle,
  onPick,
  border,
}: {
  label: string;
  value: T;
  options: Record<T, string>;
  open: boolean;
  onToggle: () => void;
  onPick: (v: T) => void;
  border?: boolean;
}) {
  return (
    <View style={border && styles.border}>
      <Pressable onPress={onToggle} style={styles.row} accessibilityRole="button" accessibilityState={{ expanded: open }}>
        <Text style={[styles.rowLabel, { flex: 1 }]}>{label}</Text>
        <View style={styles.select}>
          <Text style={styles.selectText}>{options[value]}</Text>
          <Icon name={open ? 'chevron-up' : 'chevron-down'} size={14} />
        </View>
      </Pressable>
      {open ? (
        <View style={styles.options}>
          {(Object.keys(options) as T[]).map((k) => (
            <Pressable
              key={k}
              accessibilityRole="radio"
              accessibilityState={{ selected: k === value }}
              onPress={() => onPick(k)}
              style={styles.option}
            >
              <Text style={[styles.optionText, k === value && { color: colors.green, fontWeight: '700' }]}>{options[k]}</Text>
              {k === value ? <Icon name="check" size={18} color={colors.green} /> : null}
            </Pressable>
          ))}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.ground },
  content: { paddingHorizontal: 20, paddingTop: 12, paddingBottom: 40, gap: 16 },
  h1: { fontSize: 34, letterSpacing: -1.5, fontWeight: '800', color: colors.ink },
  themes: { flexDirection: 'row', gap: 8 },
  theme: { flex: 1, alignItems: 'center', gap: 8, paddingTop: 10, paddingBottom: 12, paddingHorizontal: 8, borderRadius: 20, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface },
  themeOn: { borderWidth: 2, borderColor: colors.green },
  preview: { alignSelf: 'stretch', height: 76, borderRadius: 14, overflow: 'hidden', justifyContent: 'flex-end', gap: 4, padding: 8, borderWidth: 1, borderColor: colors.field },
  pbar: { height: 8, borderRadius: 4 },
  themeLabel: { fontWeight: '700', fontSize: 14, color: colors.ink },
  group: { borderRadius: 24, backgroundColor: colors.surface, overflow: 'hidden' },
  row: { minHeight: 62, paddingHorizontal: 16, paddingVertical: 10, flexDirection: 'row', alignItems: 'center', gap: 12 },
  border: { borderBottomWidth: 1, borderBottomColor: colors.hairline },
  rowLabel: { fontWeight: '700', fontSize: 15, color: colors.ink },
  select: { flexDirection: 'row', alignItems: 'center', gap: 6, height: 40, paddingHorizontal: 10, borderRadius: 12, borderWidth: 1, borderColor: colors.border },
  selectText: { fontWeight: '600', fontSize: 14, color: colors.ink },
  options: { paddingHorizontal: 16, paddingBottom: 8 },
  option: { height: 46, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderTopWidth: 1, borderTopColor: colors.hairline },
  optionText: { fontSize: 15, color: colors.ink },
  delete: { marginTop: 6, height: 56, borderRadius: radius.pill, borderWidth: 1.5, borderColor: '#E7B9B3', backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center' },
  deleteText: { color: colors.danger, fontWeight: '700', fontSize: 15 },
  version: { textAlign: 'center', fontSize: 12, color: colors.muted },
});
