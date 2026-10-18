import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { useState, type ReactNode } from 'react';
import { Alert, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Photo } from '@/components/Photo';
import { Button, Chip, Icon, RoundButton, SectionLabel, Segmented, Stepper } from '@/components/ui';
import { getApi } from '@/lib/api';
import { KIND_LABEL, type PropertyKind } from '@/lib/data';
import { fallbackPhoto } from '@/lib/images';
import { colors, type } from '@/lib/theme';

type Kind = 'sotuv' | 'ijara' | 'kunlik' | 'ish';

const KINDS: { id: Kind; title: string; sub: string }[] = [
  { id: 'sotuv', title: 'Sotaman', sub: 'Mulkni sotish' },
  { id: 'ijara', title: 'Ijaraga', sub: 'Oylik ijara' },
  { id: 'kunlik', title: 'Kunlik', sub: 'Mehmonlar uchun' },
  { id: 'ish', title: 'Vakansiya', sub: 'Xodim qidiryapman' },
];
const PROPERTY: PropertyKind[] = ['kvartira', 'hovli', 'tijorat', 'yer'];
const MODES = ['Ofisda', 'Gibrid', 'Masofaviy'];

// Seeded ids from apps/api/src/db/seed.ts
const LOCATIONS = [
  { id: 11, name: 'Yunusobod' },
  { id: 12, name: 'Chilonzor' },
  { id: 13, name: 'Mirzo Ulugʻbek' },
  { id: 14, name: 'Shayxontohur' },
  { id: 15, name: 'Sergeli' },
  { id: 16, name: 'Yakkasaroy' },
  { id: 2, name: 'Samarqand' },
  { id: 3, name: 'Buxoro' },
];

const CATEGORY: Record<Kind, number> = { sotuv: 11, ijara: 10, kunlik: 10, ish: 20 };
const DEAL_CAPS: Record<Kind, string> = { sotuv: 'SOTUV', ijara: 'IJARA', kunlik: 'KUNLIK', ish: 'VAKANSIYA' };

export default function Post() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const qc = useQueryClient();
  const [step, setStep] = useState(1);
  const [kind, setKind] = useState<Kind>('sotuv');
  const [property, setProperty] = useState<PropertyKind>('kvartira');
  const [rooms, setRooms] = useState(3);
  const [area, setArea] = useState('');
  const [floor, setFloor] = useState('');
  const [location, setLocation] = useState(LOCATIONS[0]!);
  const [title, setTitle] = useState('');
  const [company, setCompany] = useState('');
  const [mode, setMode] = useState(MODES[0]!);
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [currency, setCurrency] = useState<'USD' | 'UZS'>('USD');

  const isJob = kind === 'ish';
  const autoTitle =
    property === 'kvartira' || property === 'hovli'
      ? `${rooms} xonali ${KIND_LABEL[property].toLowerCase()}, ${location.name}`
      : `${KIND_LABEL[property]}, ${location.name}${area ? ` — ${area} m²` : ''}`;
  const finalTitle = (title.trim() || (isJob ? '' : autoTitle)).trim();
  const amount = Number(price.replace(/\D/g, ''));
  const labels = isJob ? ['Turi', 'Kompaniya', 'Maʼlumot', 'Maosh'] : ['Turi', 'Rasmlar', 'Maʼlumot', 'Narx'];

  const pickKind = (k: Kind) => {
    setKind(k);
    setCurrency(k === 'sotuv' ? 'USD' : 'UZS');
  };

  const submit = useMutation({
    mutationFn: async () => {
      const attrs: Record<string, string | number | boolean> = { district: location.name };
      if (!isJob) {
        attrs.kind = property;
        if (property !== 'yer' && property !== 'tijorat') attrs.rooms = rooms;
        if (area) attrs.area = Number(area);
        if (floor.trim()) attrs.floor = floor.trim();
      }
      if (kind === 'kunlik') attrs.period = 'kun';
      if (isJob) {
        if (company.trim()) attrs.company = company.trim();
        attrs.mode = mode;
      }
      const api = getApi();
      const created = await api.listings.create({
        type: isJob ? 'job' : kind === 'sotuv' ? 'sale' : 'rent',
        categoryId: CATEGORY[kind],
        locationId: location.id,
        title: finalTitle,
        description: description.trim(),
        price: amount ? { amount, currency, negotiable: false } : null,
        attrs,
      } as never);
      try {
        await api.listings.publish(created.id);
      } catch {
        /* stays a draft until moderation */
      }
      return created;
    },
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: [isJob ? 'jobs' : 'homes'] });
      await qc.invalidateQueries({ queryKey: ['my-listings'] });
      Alert.alert('Eʼlon yuborildi', 'Moderatsiyadan soʻng hammaga koʻrinadi.', [{ text: 'Yaxshi', onPress: () => router.replace('/my-listings') }]);
    },
    onError: (err) => Alert.alert('Eʼlon joylanmadi', (err as Error).message),
  });

  const canNext = step !== 3 || finalTitle.length >= 3;
  const next = () => (step < 4 ? setStep(step + 1) : submit.mutate());

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <View style={styles.top}>
          {step === 1 ? (
            <RoundButton icon="x" label="Yopish" onPress={() => router.back()} />
          ) : (
            <RoundButton icon="chevron-left" label="Orqaga" onPress={() => setStep(step - 1)} />
          )}
          <Text style={styles.topTitle}>{labels[step - 1]}</Text>
          <Text style={styles.topStep}>{step}/4</Text>
        </View>
        <View style={styles.bars} accessibilityLabel={`${step}-qadam, jami 4`}>
          {[1, 2, 3, 4].map((k) => (
            <View key={k} style={[styles.bar, { backgroundColor: k <= step ? colors.green : colors.border }]} />
          ))}
        </View>
      </View>

      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
          {step === 1 ? (
            <>
              <Text style={styles.h1}>Nima joylaysiz?</Text>
              <View style={styles.kinds}>
                {KINDS.map((k) => {
                  const on = k.id === kind;
                  return (
                    <Pressable
                      key={k.id}
                      accessibilityRole="radio"
                      accessibilityState={{ selected: on }}
                      onPress={() => pickKind(k.id)}
                      style={[styles.kind, on ? styles.kindOn : styles.kindOff]}
                    >
                      <Text style={[styles.kindTitle, on && { color: colors.white }]}>{k.title}</Text>
                      <Text style={[styles.kindSub, on && { color: 'rgba(255,255,255,0.75)' }]}>{k.sub}</Text>
                    </Pressable>
                  );
                })}
              </View>
              {!isJob ? (
                <>
                  <SectionLabel style={{ marginTop: 6 }}>MULK TURI</SectionLabel>
                  <View style={styles.wrap}>
                    {PROPERTY.map((p) => (
                      <Chip key={p} label={KIND_LABEL[p]} selected={property === p} onPress={() => setProperty(p)} />
                    ))}
                  </View>
                </>
              ) : null}
            </>
          ) : null}

          {step === 2 && !isJob ? (
            <>
              <Text style={styles.h1}>Rasmlar qoʻshing</Text>
              <Text style={styles.sub}>Yorugʻ, gorizontal rasmlar eng yaxshi koʻrinadi. Birinchisi muqova boʻladi.</Text>
              <View style={styles.photos}>
                <Pressable onPress={addPhoto} style={[styles.add, { height: 220, flex: 2 }]} accessibilityRole="button" accessibilityLabel="Muqova rasmini qoʻshish">
                  <Icon name="image" size={26} color={colors.green} />
                  <Text style={styles.addText}>Muqova</Text>
                </Pressable>
                <View style={{ flex: 1, gap: 8 }}>
                  <Pressable onPress={addPhoto} style={[styles.add, { flex: 1 }]} accessibilityRole="button" accessibilityLabel="Rasm qoʻshish">
                    <Icon name="plus" size={22} color={colors.green} />
                    <Text style={styles.addText}>Qoʻshish</Text>
                  </Pressable>
                  <Pressable onPress={addPhoto} style={[styles.add, { flex: 1 }]} accessibilityRole="button" accessibilityLabel="Rasm qoʻshish">
                    <Icon name="plus" size={22} color={colors.green} />
                    <Text style={styles.addText}>Qoʻshish</Text>
                  </Pressable>
                </View>
              </View>
              <Text style={type.small}>0 / 20 rasm · rasmlarsiz ham joylash mumkin</Text>
            </>
          ) : null}

          {step === 2 && isJob ? (
            <>
              <Text style={styles.h1}>Kompaniya</Text>
              <Field label="NOMI">
                <TextInput value={company} onChangeText={setCompany} placeholder="Masalan: Uzum Technologies" placeholderTextColor={colors.dim} style={styles.input} />
              </Field>
              <Field label="FORMAT">
                <View style={styles.wrap}>
                  {MODES.map((m) => (
                    <Chip key={m} label={m} selected={mode === m} onPress={() => setMode(m)} />
                  ))}
                </View>
              </Field>
              <Field label="HUDUD">
                <Districts value={location.id} onChange={setLocation} />
              </Field>
            </>
          ) : null}

          {step === 3 ? (
            <>
              <Text style={styles.h1}>{isJob ? 'Vakansiya haqida' : 'Uy haqida'}</Text>
              {!isJob ? (
                <>
                  <View style={styles.group}>
                    {property === 'kvartira' || property === 'hovli' ? (
                      <View style={[styles.groupRow, styles.border]}>
                        <Text style={styles.groupLabel}>Xonalar</Text>
                        <Stepper value={rooms} onChange={setRooms} min={1} max={9} />
                      </View>
                    ) : null}
                    <View style={[styles.groupRow, styles.border]}>
                      <Text style={styles.groupLabel}>Maydon, m²</Text>
                      <TextInput
                        value={area}
                        onChangeText={(t) => setArea(t.replace(/\D/g, '').slice(0, 5))}
                        keyboardType="number-pad"
                        placeholder="78"
                        placeholderTextColor={colors.dim}
                        style={styles.small}
                        accessibilityLabel="Maydon"
                      />
                    </View>
                    {property !== 'yer' ? (
                      <View style={styles.groupRow}>
                        <Text style={styles.groupLabel}>Qavat</Text>
                        <TextInput
                          value={floor}
                          onChangeText={(t) => setFloor(t.replace(/[^\d/ ]/g, '').slice(0, 7))}
                          keyboardType="numbers-and-punctuation"
                          placeholder="5 / 9"
                          placeholderTextColor={colors.dim}
                          style={styles.small}
                          accessibilityLabel="Qavat"
                        />
                      </View>
                    ) : null}
                  </View>
                  <Field label="TUMAN">
                    <Districts value={location.id} onChange={setLocation} />
                  </Field>
                </>
              ) : null}
              <Field label="SARLAVHA">
                <TextInput
                  value={title}
                  onChangeText={setTitle}
                  placeholder={isJob ? 'Masalan: Sotuv menejeri' : autoTitle}
                  placeholderTextColor={colors.dim}
                  style={styles.input}
                  maxLength={140}
                />
              </Field>
              <Field label="TAVSIF">
                <TextInput
                  value={description}
                  onChangeText={setDescription}
                  placeholder={isJob ? 'Vazifalar, ish vaqti, sharoitlar…' : 'Taʼmir, mebel, hujjatlar, atrofdagi infratuzilma…'}
                  placeholderTextColor={colors.dim}
                  style={[styles.input, styles.textarea]}
                  multiline
                  maxLength={5000}
                />
              </Field>
            </>
          ) : null}

          {step === 4 ? (
            <>
              <Text style={styles.h1}>{isJob ? 'Maosh va koʻrinish' : 'Narx va koʻrinish'}</Text>
              <View style={styles.priceField}>
                <Text style={styles.currency}>{currency === 'USD' ? '$' : 'soʻm'}</Text>
                <TextInput
                  value={price}
                  onChangeText={(t) => setPrice(t.replace(/\D/g, '').replace(/\B(?=(\d{3})+(?!\d))/g, ' '))}
                  keyboardType="number-pad"
                  placeholder="0"
                  placeholderTextColor={colors.dim}
                  style={[styles.priceInput, type.num]}
                  accessibilityLabel={isJob ? 'Maosh' : 'Narx'}
                />
              </View>
              <View style={{ width: 160 }}>
                <Segmented
                  options={[
                    { value: 'USD', label: 'USD' },
                    { value: 'UZS', label: 'soʻm' },
                  ]}
                  value={currency}
                  onChange={setCurrency}
                />
              </View>
              {!isJob && amount && area && currency === 'USD' ? (
                <Text style={type.small}>≈ ${Math.round(amount / Number(area)).toLocaleString('ru-RU').replace(/,/g, ' ')} / m²</Text>
              ) : null}
              <SectionLabel style={{ marginTop: 4 }}>{isJob ? 'NOMZODLAR SHUNDAY KOʻRADI' : 'XARIDORLAR SHUNDAY KOʻRADI'}</SectionLabel>
              <View style={styles.preview}>
                <Photo seed={finalTitle || 'new'} source={fallbackPhoto(finalTitle || 'new')} style={styles.previewImg} />
                <View style={{ flex: 1, justifyContent: 'center', gap: 2 }}>
                  <Text style={styles.previewKicker}>{DEAL_CAPS[kind]}</Text>
                  <Text style={[styles.previewPrice, type.num]}>
                    {amount ? `${currency === 'USD' ? '$' : ''}${price}${currency === 'UZS' ? ' soʻm' : ''}` : 'Kelishiladi'}
                  </Text>
                  <Text style={styles.previewTitle} numberOfLines={2}>
                    {finalTitle}
                  </Text>
                </View>
              </View>
            </>
          ) : null}
        </ScrollView>

        <View style={[styles.footer, { paddingBottom: insets.bottom + 10 }]}>
          <Button
            label={step < 4 ? 'Davom etish' : 'Eʼlonni joylash'}
            tone={step < 4 ? 'ink' : 'green'}
            onPress={next}
            disabled={!canNext}
            loading={submit.isPending}
          />
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function addPhoto() {
  Alert.alert('Tez orada', 'Rasm yuklash keyingi yangilanishda qoʻshiladi. Hozircha eʼlonni rasmlarsiz joylab, keyin qoʻshishingiz mumkin.');
}

function Districts({ value, onChange }: { value: number; onChange: (l: (typeof LOCATIONS)[number]) => void }) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }} style={{ marginHorizontal: -20 }}>
      <View style={{ width: 12 }} />
      {LOCATIONS.map((l) => (
        <Chip key={l.id} label={l.name} selected={l.id === value} onPress={() => onChange(l)} />
      ))}
      <View style={{ width: 12 }} />
    </ScrollView>
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <View style={{ gap: 8 }}>
      <SectionLabel>{label}</SectionLabel>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.ground },
  header: { paddingHorizontal: 20, paddingTop: 8, gap: 14 },
  top: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  topTitle: { flex: 1, textAlign: 'center', fontSize: 15, fontWeight: '700', color: colors.ink },
  topStep: { width: 46, textAlign: 'right', fontSize: 13, fontWeight: '700', color: colors.muted },
  bars: { flexDirection: 'row', gap: 4 },
  bar: { flex: 1, height: 5, borderRadius: 3 },
  content: { paddingHorizontal: 20, paddingTop: 24, paddingBottom: 30, gap: 16 },
  h1: { fontSize: 28, lineHeight: 30, letterSpacing: -1.1, fontWeight: '800', color: colors.ink },
  sub: { fontSize: 15, color: colors.muted, marginTop: -6 },
  kinds: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  kind: { width: '48.4%', height: 120, padding: 16, borderRadius: 24, justifyContent: 'flex-end', gap: 2 },
  kindOn: { backgroundColor: colors.deep },
  kindOff: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border },
  kindTitle: { fontSize: 16, fontWeight: '800', color: colors.ink },
  kindSub: { fontSize: 13, color: colors.muted },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  photos: { flexDirection: 'row', gap: 8 },
  add: {
    borderRadius: 18, borderWidth: 2, borderStyle: 'dashed', borderColor: '#B9CFC1', backgroundColor: '#F3F9F5',
    alignItems: 'center', justifyContent: 'center', gap: 4,
  },
  addText: { fontSize: 13, fontWeight: '700', color: colors.green },
  group: { borderRadius: 24, backgroundColor: colors.surface, overflow: 'hidden' },
  groupRow: { minHeight: 64, paddingHorizontal: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  border: { borderBottomWidth: 1, borderBottomColor: colors.hairline },
  groupLabel: { fontWeight: '700', fontSize: 15, color: colors.ink },
  small: { width: 90, height: 40, borderRadius: 12, borderWidth: 1, borderColor: colors.border, textAlign: 'center', fontWeight: '800', fontSize: 15, color: colors.ink },
  input: { minHeight: 56, borderRadius: 18, backgroundColor: colors.surface, paddingHorizontal: 16, fontSize: 16, color: colors.ink, borderWidth: 1, borderColor: colors.border },
  textarea: { minHeight: 110, paddingTop: 14, textAlignVertical: 'top', borderRadius: 20 },
  priceField: {
    flexDirection: 'row', alignItems: 'center', height: 72, paddingHorizontal: 20, borderRadius: 24, backgroundColor: colors.surface,
    borderWidth: 1.5, borderColor: colors.green,
  },
  currency: { fontSize: 24, fontWeight: '800', color: colors.muted },
  priceInput: { flex: 1, paddingLeft: 8, fontSize: 30, fontWeight: '800', letterSpacing: -0.9, color: colors.ink },
  preview: { flexDirection: 'row', gap: 12, padding: 10, borderRadius: 24, backgroundColor: colors.surface },
  previewImg: { width: 96, height: 96, borderRadius: 18 },
  previewKicker: { fontSize: 12, fontWeight: '800', color: colors.green },
  previewPrice: { fontSize: 20, fontWeight: '800', letterSpacing: -0.4, color: colors.ink },
  previewTitle: { fontWeight: '600', fontSize: 14, color: colors.ink },
  footer: { paddingHorizontal: 20, paddingTop: 10, backgroundColor: colors.ground },
});
