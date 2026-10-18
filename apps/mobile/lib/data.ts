import { useQuery } from '@tanstack/react-query';
import type { ImageSourcePropType } from 'react-native';
import { getApi } from './api';
import { useAuth } from './auth';
import { fallbackPhoto, photos } from './images';

export type Deal = 'sotuv' | 'ijara' | 'kunlik';
export type PropertyKind = 'kvartira' | 'hovli' | 'tijorat' | 'yer';

export interface Home {
  id: string;
  userId?: string;
  title: string;
  deal: Deal;
  kind: PropertyKind;
  top: boolean;
  newBuild: boolean;
  mortgage: boolean;
  renovated: boolean;
  fromOwner: boolean;
  /** Numeric price in its own currency, used for filtering. */
  amount: number | null;
  currency: 'USD' | 'UZS';
  price: string;
  unit: string;
  /** Previous price when it dropped recently. */
  oldPrice?: string;
  rooms: number | null;
  district: string;
  facts: string[];
  specs: { label: string; value: string }[];
  images: ImageSourcePropType[];
  description: string;
  features: string[];
  owner: string;
  maxGuests?: number;
  distance?: string;
  /** Position on the stylised city map, in % of its box. */
  map: { x: number; y: number };
  postedAt: string;
  isDemo: boolean;
}

export interface Job {
  id: string;
  userId?: string;
  kind: 'vakansiya' | 'kunlik';
  title: string;
  company: string;
  verified: boolean;
  place: string;
  mode: string;
  employment: string;
  experience: string;
  salary: string;
  salaryUnit: string;
  isNew: boolean;
  time?: string;
  duration?: string;
  distance?: string;
  commute?: string;
  description: string;
  duties: string[];
  conditions: string[];
  postedAt: string;
  isDemo: boolean;
}

export const DEAL_LABEL: Record<Deal, string> = { sotuv: 'Sotuv', ijara: 'Ijara', kunlik: 'Kunlik' };
export const KIND_LABEL: Record<PropertyKind, string> = { kvartira: 'Kvartira', hovli: 'Hovli', tijorat: 'Tijorat', yer: 'Yer' };

/* ---------------------------------------------------------------- demo */

const daysAgo = (n: number) => new Date(Date.now() - n * 86_400_000).toISOString();

const home = (h: Omit<Home, 'isDemo' | 'currency' | 'newBuild' | 'mortgage' | 'renovated' | 'fromOwner'> & Partial<Pick<Home, 'currency' | 'newBuild' | 'mortgage' | 'renovated' | 'fromOwner'>>): Home => ({
  currency: h.deal === 'sotuv' ? 'USD' : 'UZS',
  newBuild: false,
  mortgage: false,
  renovated: false,
  fromOwner: true,
  ...h,
  isDemo: true,
});

export const DEMO_HOMES: Home[] = [
  home({
    id: 'demo-a', title: 'Zamonaviy hovli, Qibray', deal: 'sotuv', kind: 'hovli', top: true, amount: 265_000, price: '$265 000', unit: '',
    oldPrice: '$275 000', rooms: 5, district: 'Qibray tumani, Toshkent viloyati', facts: ['5 xona', '240 m²', '6 sotix'],
    specs: [{ label: 'Xona', value: '5' }, { label: 'Maydon', value: '240 m²' }, { label: 'Yer', value: '6 sotix' }, { label: 'm² narxi', value: '$1 104' }],
    images: [photos.hovliZamonaviy, photos.hovliBasseyn, photos.oshxona],
    description: 'Yangi qurilgan ikki qavatli hovli: keng mehmonxona, 5 ta yotoqxona, yopiq avtoturargoh va bogʻ. Hujjatlari toʻliq, ipoteka mumkin. Shahar markaziga 20 daqiqa.',
    features: ['Yevroremont', 'Avtoturargoh', 'Bogʻ', 'Isitish tizimi'], owner: 'Sardor', map: { x: 78, y: 18 },
    mortgage: true, renovated: true, postedAt: daysAgo(1),
  }),
  home({
    id: 'demo-b', title: '3 xonali kvartira, Yunusobod', deal: 'sotuv', kind: 'kvartira', top: true, amount: 89_000, price: '$89 000', unit: '',
    rooms: 3, district: 'Yunusobod tumani, Minor metro', facts: ['3 xona', '78 m²', '5/9'],
    specs: [{ label: 'Xona', value: '3' }, { label: 'Maydon', value: '78 m²' }, { label: 'Qavat', value: '5/9' }, { label: 'm² narxi', value: '$1 141' }],
    images: [photos.kvartira, photos.mehmonxona4, photos.oshxona],
    description: 'Yangi binoda, yevroremont qilingan 3 xonali kvartira. Oshxona jihozlari va konditsionerlar qoladi. Yaqinida maktab, bogʻcha va “Minor” metro bekati. Hujjatlari tayyor, ipoteka mumkin.',
    features: ['Yevroremont', 'Konditsioner', 'Lift', 'Avtoturargoh'], owner: 'Dilshod A.', map: { x: 30, y: 26 },
    newBuild: true, mortgage: true, renovated: true, postedAt: daysAgo(3),
  }),
  home({
    id: 'demo-c', title: 'Basseynli villa, Bektemir', deal: 'sotuv', kind: 'hovli', top: false, amount: 420_000, price: '$420 000', unit: '',
    rooms: 6, district: 'Bektemir tumani, Toshkent', facts: ['6 xona', '380 m²', '10 sotix'],
    specs: [{ label: 'Xona', value: '6' }, { label: 'Maydon', value: '380 m²' }, { label: 'Yer', value: '10 sotix' }, { label: 'm² narxi', value: '$1 105' }],
    images: [photos.villa1, photos.villa2, photos.villa3],
    description: 'Basseyn, sauna va mehmon uyi bilan villa. Landshaft dizayni, 24/7 qoʻriqlanadigan hudud.',
    features: ['Basseyn', 'Sauna', 'Qoʻriqlash', 'Mehmon uyi'], owner: 'Malika R.', map: { x: 62, y: 62 },
    renovated: true, postedAt: daysAgo(6),
  }),
  home({
    id: 'demo-h', title: '4 xonali kvartira, Yunusobod-19', deal: 'sotuv', kind: 'kvartira', top: false, amount: 118_000, price: '$118 000', unit: '',
    rooms: 4, district: 'Yunusobod-19 mavzesi', facts: ['4 xona', '96 m²', '7/12'],
    specs: [{ label: 'Xona', value: '4' }, { label: 'Maydon', value: '96 m²' }, { label: 'Qavat', value: '7/12' }, { label: 'm² narxi', value: '$1 229' }],
    images: [photos.uyJoyHovli, photos.mehmonxona3, photos.oshxona],
    description: 'Keng 4 xonali kvartira, ikkita sanuzel va lodjiya. Egasidan, vositachilarsiz.',
    features: ['Lift', 'Lodjiya', 'Avtoturargoh'], owner: 'Nodira K.', map: { x: 44, y: 22 }, postedAt: daysAgo(5),
  }),
  home({
    id: 'demo-i', title: 'Yogʻoch uy, Boʻstonliq', deal: 'sotuv', kind: 'hovli', top: false, amount: 145_000, price: '$145 000', unit: '',
    rooms: 4, district: 'Boʻstonliq tumani', facts: ['4 xona', '160 m²', '8 sotix'],
    specs: [{ label: 'Xona', value: '4' }, { label: 'Maydon', value: '160 m²' }, { label: 'Yer', value: '8 sotix' }, { label: 'm² narxi', value: '$906' }],
    images: [photos.hovliYogoch, photos.mehmonxona1, photos.oshxona],
    description: 'Togʻ etagida yogʻoch uy, kamin va keng ayvon. Dam olish yoki doimiy yashash uchun.',
    features: ['Kamin', 'Ayvon', 'Bogʻ'], owner: 'Aziz M.', map: { x: 86, y: 8 }, postedAt: daysAgo(8),
  }),
  home({
    id: 'demo-d', title: '2 xonali kvartira, Mirzo Ulugʻbek', deal: 'ijara', kind: 'kvartira', top: false, amount: 4_500_000, price: '4,5 mln', unit: 'soʻm / oy',
    rooms: 2, district: 'Mirzo Ulugʻbek tumani', facts: ['2 xona', '56 m²', 'mebel bilan'], distance: '1,2 km',
    specs: [{ label: 'Xona', value: '2' }, { label: 'Maydon', value: '56 m²' }, { label: 'Qavat', value: '3/9' }, { label: 'Depozit', value: '1 oy' }],
    images: [photos.studiya, photos.oshxona, photos.kvartira],
    description: 'Toʻliq jihozlangan, maishiy texnika bilan. Oilaga yoki talabalarga beriladi. Kommunal xizmatlar alohida.',
    features: ['Mebel', 'Kir yuvish mashinasi', 'Wi-Fi', 'Konditsioner'], owner: 'Malika', map: { x: 66, y: 32 },
    renovated: true, postedAt: daysAgo(0),
  }),
  home({
    id: 'demo-e', title: '4 xonali hovli, Chilonzor', deal: 'ijara', kind: 'hovli', top: false, amount: 12_000_000, price: '12 mln', unit: 'soʻm / oy',
    rooms: 4, district: 'Chilonzor tumani', facts: ['4 xona', '180 m²', 'basseyn'], distance: '3,4 km',
    specs: [{ label: 'Xona', value: '4' }, { label: 'Maydon', value: '180 m²' }, { label: 'Yer', value: '4 sotix' }, { label: 'Depozit', value: '2 oy' }],
    images: [photos.hovliBasseyn, photos.hovliYogoch, photos.oshxona],
    description: 'Hovlida basseyn va oʻyin maydonchasi. Uzoq muddatga oilaga beriladi.',
    features: ['Basseyn', 'Avtoturargoh', 'Bogʻ'], owner: 'Nodira K.', map: { x: 22, y: 56 }, postedAt: daysAgo(2),
  }),
  home({
    id: 'demo-j', title: 'Ofis, Mirobod — 120 m²', deal: 'ijara', kind: 'tijorat', top: false, amount: 1_800, currency: 'USD', price: '$1 800', unit: '/ oy',
    rooms: null, district: 'Mirobod tumani', facts: ['120 m²', '6/12 qavat'], distance: '2,6 km',
    specs: [{ label: 'Maydon', value: '120 m²' }, { label: 'Qavat', value: '6/12' }, { label: 'Xonalar', value: '4' }, { label: 'Depozit', value: '1 oy' }],
    images: [photos.ofis1, photos.ofis2, photos.oshxona],
    description: 'Biznes markazdagi tayyor ofis: ochiq zona, 3 ta kabinet, yigʻilishlar xonasi.',
    features: ['Qoʻriqlash', 'Lift', 'Avtoturargoh', 'Konditsioner'], owner: 'Golden House', map: { x: 40, y: 36 },
    fromOwner: false, renovated: true, postedAt: daysAgo(4),
  }),
  home({
    id: 'demo-f', title: 'Kunlik studiya, Samarqand', deal: 'kunlik', kind: 'kvartira', top: false, amount: 450_000, price: '450 ming', unit: 'soʻm / kun',
    rooms: 1, district: 'Samarqand shahri, Registon yaqinida', facts: ['1 xona', '34 m²', 'Wi-Fi'], distance: '—', maxGuests: 2,
    specs: [{ label: 'Xona', value: '1' }, { label: 'Maydon', value: '34 m²' }, { label: 'Mehmon', value: '2' }, { label: 'Kirish', value: '14:00' }],
    images: [photos.mehmonxona1, photos.mehmonxona2, photos.mehmonxona3],
    description: 'Registonga 10 daqiqa piyoda. Toza choyshab, sochiq va nonushta bilan.',
    features: ['Wi-Fi', 'Nonushta', 'Konditsioner', 'Choyshab'], owner: 'Aziz M.', map: { x: 14, y: 74 },
    renovated: true, postedAt: daysAgo(1),
  }),
];

const job = (j: Omit<Job, 'isDemo'>): Job => ({ ...j, isDemo: true });

export const DEMO_JOBS: Job[] = [
  job({
    id: 'demo-g1', kind: 'kunlik', title: 'Koʻchish uchun yuk tashuvchi', company: 'Express Pereezd', verified: false, place: 'Yunusobod',
    mode: 'Bugun', employment: 'Kunlik', experience: 'Shart emas', salary: '300 ming', salaryUnit: 'soʻm', isNew: true,
    time: '14:00', duration: '4 soat', distance: '1,2 km', commute: 'Piyoda ~15 daqiqa',
    description: 'Kvartira koʻchishida mebel va yuklarni tashishga yordam kerak. Tushlik beriladi.',
    duties: ['Mebel va qutilarni tashish', 'Mashinaga yuklash va tushirish'], conditions: ['Tushlik', 'Naqd toʻlov'], postedAt: daysAgo(0),
  }),
  job({
    id: 'demo-g2', kind: 'kunlik', title: 'Toʻyxonada ofitsiant', company: 'Navroʻz toʻyxonasi', verified: true, place: 'Mirzo Ulugʻbek',
    mode: 'Bugun', employment: 'Kunlik', experience: 'Afzal', salary: '250 ming', salaryUnit: 'soʻm', isNew: true,
    time: '18:00', duration: '6 soat', distance: '3,4 km', commute: 'Metro bilan ~14 daqiqa',
    description: '300 kishilik toʻy uchun ofitsiantlar jamoasiga qoʻshiling.',
    duties: ['Stollarga xizmat koʻrsatish', 'Zalni tartibda saqlash'], conditions: ['Forma beriladi', 'Kechki ovqat'], postedAt: daysAgo(0),
  }),
  job({
    id: 'demo-g3', kind: 'kunlik', title: 'Devor boʻyash', company: 'Jasur', verified: false, place: 'Chilonzor',
    mode: 'Ertaga', employment: 'Kunlik', experience: '1+ yil', salary: '400 ming', salaryUnit: 'soʻm', isNew: false,
    time: 'Ertaga', duration: '1 kun', distance: '4,8 km', commute: 'Avtobus bilan ~25 daqiqa',
    description: '2 xonali kvartirada devorlarni boʻyash. Boʻyoq va asboblar beriladi.',
    duties: ['Devorlarni tayyorlash', 'Ikki qatlam boʻyash'], conditions: ['Materiallar beriladi'], postedAt: daysAgo(0),
  }),
  job({
    id: 'demo-j1', kind: 'vakansiya', title: 'Senior UI/UX Dizayner', company: 'Uzum Technologies', verified: true, place: 'Mirzo Ulugʻbek',
    mode: 'Ofisda', employment: 'Toʻliq stavka', experience: '3+ yil', salary: '$1 200 – 2 200', salaryUnit: '/ oy', isNew: true,
    distance: '4,2 km', commute: 'Metro bilan ~18 daqiqa',
    description: 'Mahsulot jamoasida mobil va veb interfeyslarni loyihalash.',
    duties: ['Mobil va veb uchun foydalanuvchi oqimlarini loyihalash', 'Prototiplarni foydalanuvchilar bilan sinash', 'Dizayn tizimini rivojlantirish'],
    conditions: ['Rasmiy ishga qabul', 'Tibbiy sugʻurta', 'Tushlik', '9:00–18:00'], postedAt: daysAgo(1),
  }),
  job({
    id: 'demo-j2', kind: 'vakansiya', title: 'Frontend Dasturchi (React)', company: 'Click Evolution', verified: true, place: 'Chilonzor',
    mode: 'Gibrid', employment: 'Toʻliq stavka', experience: '2+ yil', salary: '$900+', salaryUnit: '/ oy', isNew: true,
    distance: '5,1 km', commute: 'Metro bilan ~22 daqiqa',
    description: 'Toʻlov ilovasi uchun React va TypeScript bilan interfeyslar yaratish.',
    duties: ['React va TypeScript bilan interfeyslar yaratish', 'Kod sharhida qatnashish', 'Dizaynerlar bilan ishlash'],
    conditions: ['Gibrid format', 'Ingliz tili kurslari', 'Bonuslar'], postedAt: daysAgo(2),
  }),
  job({
    id: 'demo-j3', kind: 'vakansiya', title: 'Backend Dasturchi (Python)', company: 'Payme', verified: true, place: 'Masofaviy',
    mode: 'Toʻliq', employment: 'Toʻliq stavka', experience: '3+ yil', salary: '$1 500+', salaryUnit: '/ oy', isNew: false,
    description: 'Yuqori yuklamali toʻlov xizmatlari uchun backend.',
    duties: ['Python va PostgreSQL bilan API yaratish', 'Monitoring va optimizatsiya'], conditions: ['Masofaviy', 'Moslashuvchan grafik'], postedAt: daysAgo(4),
  }),
];

/* ---------------------------------------------------------------- filters */

export interface HomeFilters {
  q?: string;
  deal?: Deal | 'all';
  kinds?: PropertyKind[];
  rooms?: string[];
  min?: number | null;
  max?: number | null;
  mortgage?: boolean;
  renovated?: boolean;
  fromOwner?: boolean;
  newBuild?: boolean;
  sort?: 'new' | 'cheap' | 'expensive';
}

/** Price slider bounds per deal, in that deal's main currency. */
export const PRICE_RANGE: Record<Deal, { min: number; max: number; step: number }> = {
  sotuv: { min: 0, max: 500_000, step: 5_000 },
  ijara: { min: 0, max: 30_000_000, step: 500_000 },
  kunlik: { min: 0, max: 2_000_000, step: 50_000 },
};

export function applyFilters(list: Home[], f: HomeFilters): Home[] {
  const q = f.q?.trim().toLowerCase();
  const out = list.filter((h) => {
    if (f.deal && f.deal !== 'all' && h.deal !== f.deal) return false;
    if (q && ![h.title, h.district, KIND_LABEL[h.kind]].some((s) => s.toLowerCase().includes(q))) return false;
    if (f.kinds?.length && !f.kinds.includes(h.kind)) return false;
    if (f.rooms?.length && !(h.rooms != null && f.rooms.some((r) => (r === '5+' ? h.rooms! >= 5 : h.rooms === Number(r))))) return false;
    // Price bounds only make sense in the deal's own currency.
    const comparable = h.amount != null && h.currency === (h.deal === 'sotuv' ? 'USD' : 'UZS');
    if (comparable && f.min != null && h.amount! < f.min) return false;
    if (comparable && f.max != null && h.amount! > f.max) return false;
    if (f.mortgage && !h.mortgage) return false;
    if (f.renovated && !h.renovated) return false;
    if (f.fromOwner && !h.fromOwner) return false;
    if (f.newBuild && !h.newBuild) return false;
    return true;
  });
  if (f.sort === 'cheap' || f.sort === 'expensive') {
    const dir = f.sort === 'cheap' ? 1 : -1;
    out.sort((a, b) => dir * ((a.amount ?? Infinity) - (b.amount ?? Infinity)));
  } else {
    out.sort((a, b) => +new Date(b.postedAt) - +new Date(a.postedAt));
  }
  return out;
}

export function countFilters(f: HomeFilters): number {
  return (
    (f.deal && f.deal !== 'all' ? 1 : 0) +
    (f.kinds?.length ? 1 : 0) +
    (f.rooms?.length ? 1 : 0) +
    (f.min != null || f.max != null ? 1 : 0) +
    [f.mortgage, f.renovated, f.fromOwner, f.newBuild].filter(Boolean).length
  );
}

export function describeFilters(f: HomeFilters): string {
  const parts: string[] = [];
  if (f.deal && f.deal !== 'all') parts.push({ sotuv: 'Sotib olish', ijara: 'Ijara', kunlik: 'Kunlik' }[f.deal]);
  if (f.rooms?.length) parts.push(`${f.rooms.join(', ')} xona`);
  if (f.min != null || f.max != null) {
    const cur = f.deal === 'sotuv' || !f.deal || f.deal === 'all' ? 'USD' : 'UZS';
    const lo = f.min != null ? formatMoney(f.min, cur) : '';
    const hi = f.max != null ? formatMoney(f.max, cur) : '';
    parts.push(lo && hi ? `${lo} – ${hi}` : hi ? `${hi} gacha` : `${lo} dan`);
  }
  if (f.kinds?.length) parts.push(f.kinds.map((k) => KIND_LABEL[k]).join(', '));
  if (f.fromOwner) parts.push('egasidan');
  if (f.mortgage) parts.push('ipoteka');
  return parts.join(' · ') || 'Barcha eʼlonlar';
}

/** Route params ↔ filters, so a result list can be linked to and saved. */
export function filtersToParams(f: HomeFilters): Record<string, string> {
  const p: Record<string, string> = {};
  if (f.q) p.q = f.q;
  if (f.deal && f.deal !== 'all') p.deal = f.deal;
  if (f.kinds?.length) p.kinds = f.kinds.join(',');
  if (f.rooms?.length) p.rooms = f.rooms.join(',');
  if (f.min != null) p.min = String(f.min);
  if (f.max != null) p.max = String(f.max);
  for (const k of ['mortgage', 'renovated', 'fromOwner', 'newBuild'] as const) if (f[k]) p[k] = '1';
  if (f.sort && f.sort !== 'new') p.sort = f.sort;
  return p;
}

export function paramsToFilters(p: Record<string, string | string[] | undefined>): HomeFilters {
  const s = (k: string) => {
    const v = p[k];
    return Array.isArray(v) ? v[0] : v;
  };
  const list = (k: string) => (s(k) ? s(k)!.split(',').filter(Boolean) : undefined);
  const num = (k: string) => (s(k) != null && s(k) !== '' ? Number(s(k)) : null);
  return {
    q: s('q'),
    deal: (s('deal') as Deal | undefined) ?? 'all',
    kinds: list('kinds') as PropertyKind[] | undefined,
    rooms: list('rooms'),
    min: num('min'),
    max: num('max'),
    mortgage: s('mortgage') === '1',
    renovated: s('renovated') === '1',
    fromOwner: s('fromOwner') === '1',
    newBuild: s('newBuild') === '1',
    sort: (s('sort') as HomeFilters['sort']) ?? 'new',
  };
}

/* ---------------------------------------------------------------- API normalisation */

export interface RawListing {
  id: string;
  userId?: string;
  title: string;
  description?: string;
  status?: string;
  type: 'job' | 'rent' | 'sale' | 'service' | string;
  priceAmount?: number | string | null;
  priceCurrency?: string | null;
  price?: { amount: number; currency: string } | null;
  media?: { url: string; kind?: string }[];
  attrs?: Record<string, string | number | boolean>;
  createdAt: string;
}

function groupDigits(n: number): string {
  return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
}

export function formatMoney(amount: number, currency: string): string {
  if (currency === 'USD') return `$${groupDigits(amount)}`;
  if (amount >= 1_000_000) return `${(amount / 1_000_000).toFixed(amount % 1_000_000 ? 1 : 0).replace('.', ',')} mln`;
  if (amount >= 1_000) return `${groupDigits(amount / 1_000)} ming`;
  return `${groupDigits(amount)} soʻm`;
}

export function formatSom(amount: number): string {
  return `${groupDigits(amount)} soʻm`;
}

function priceOf(raw: RawListing): { amount: number; currency: string } | null {
  if (raw.price) return raw.price;
  if (raw.priceAmount != null) return { amount: Number(raw.priceAmount), currency: raw.priceCurrency ?? 'UZS' };
  return null;
}

function hashPos(seed: string): { x: number; y: number } {
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) >>> 0;
  return { x: 12 + (h % 76), y: 14 + ((h >>> 8) % 60) };
}

export function toHome(raw: RawListing): Home {
  const attrs = raw.attrs ?? {};
  const deal: Deal = raw.type === 'sale' ? 'sotuv' : attrs.period === 'kun' ? 'kunlik' : 'ijara';
  const p = priceOf(raw);
  const facts = [
    attrs.rooms ? `${attrs.rooms} xona` : null,
    attrs.area ? `${attrs.area} m²` : null,
    attrs.floor ? String(attrs.floor) : null,
  ].filter((x): x is string => Boolean(x));
  const media = (raw.media ?? []).filter((m) => m.kind !== 'video').map((m) => ({ uri: m.url }));
  const kind = (['kvartira', 'hovli', 'tijorat', 'yer'] as const).find((k) => k === attrs.kind) ?? 'kvartira';
  return {
    id: raw.id,
    userId: raw.userId,
    title: raw.title,
    deal,
    kind,
    top: false,
    newBuild: attrs.newBuild === true,
    mortgage: attrs.mortgage === true,
    renovated: attrs.renovated === true,
    fromOwner: true,
    amount: p?.amount ?? null,
    currency: p?.currency === 'USD' ? 'USD' : 'UZS',
    price: p ? formatMoney(p.amount, p.currency) : 'Kelishiladi',
    unit: p && p.currency !== 'USD' && deal !== 'sotuv' ? (deal === 'kunlik' ? 'soʻm / kun' : 'soʻm / oy') : '',
    rooms: attrs.rooms ? Number(attrs.rooms) : null,
    district: typeof attrs.district === 'string' ? attrs.district : 'Toshkent',
    facts,
    specs: [
      attrs.rooms ? { label: 'Xona', value: String(attrs.rooms) } : null,
      attrs.area ? { label: 'Maydon', value: `${attrs.area} m²` } : null,
      attrs.floor ? { label: 'Qavat', value: String(attrs.floor) } : null,
      p && attrs.area && p.currency === 'USD' ? { label: 'm² narxi', value: formatMoney(p.amount / Number(attrs.area), 'USD') } : null,
    ].filter((x): x is { label: string; value: string } => Boolean(x)),
    images: media.length ? media : [fallbackPhoto(raw.id)],
    description: raw.description ?? '',
    features: [],
    owner: 'HamJoy foydalanuvchisi',
    maxGuests: attrs.guests ? Number(attrs.guests) : undefined,
    map: hashPos(raw.id),
    postedAt: raw.createdAt,
    isDemo: false,
  };
}

export function toJob(raw: RawListing): Job {
  const attrs = raw.attrs ?? {};
  const p = priceOf(raw);
  const str = (k: string, d: string) => (typeof attrs[k] === 'string' ? (attrs[k] as string) : d);
  return {
    id: raw.id,
    userId: raw.userId,
    kind: attrs.kind === 'kunlik' ? 'kunlik' : 'vakansiya',
    title: raw.title,
    company: str('company', 'Ish beruvchi'),
    verified: false,
    place: str('district', 'Toshkent'),
    mode: str('mode', 'Ofisda'),
    employment: str('employment', 'Toʻliq stavka'),
    experience: str('experience', 'Kelishiladi'),
    salary: p ? formatMoney(p.amount, p.currency) : 'Kelishiladi',
    salaryUnit: p ? (attrs.kind === 'kunlik' ? '' : '/ oy') : '',
    isNew: Date.now() - new Date(raw.createdAt).getTime() < 2 * 86_400_000,
    description: raw.description ?? '',
    duties: [],
    conditions: [],
    postedAt: raw.createdAt,
    isDemo: false,
  };
}

async function searchRaw(params: { q?: string; type?: 'job' | 'rent' | 'sale' }): Promise<RawListing[]> {
  try {
    const res = await getApi().listings.search({ ...params, limit: 30 });
    return res.items as unknown as RawListing[];
  } catch {
    // API offline → the app still works on demo data.
    return [];
  }
}

const matches = (q: string | undefined, ...fields: string[]) =>
  !q || fields.some((f) => f.toLowerCase().includes(q.trim().toLowerCase()));

/* ---------------------------------------------------------------- hooks */

export function useHomes(filters: HomeFilters = {}) {
  return useQuery({
    queryKey: ['homes', filters],
    queryFn: async () => {
      const deal = filters.deal ?? 'all';
      const raw = await searchRaw({ q: filters.q || undefined, type: deal === 'sotuv' ? 'sale' : deal === 'all' ? undefined : 'rent' });
      const live = raw.filter((r) => r.type === 'sale' || r.type === 'rent').map(toHome);
      return applyFilters([...live, ...DEMO_HOMES], filters);
    },
  });
}

export function useHome(id: string | undefined) {
  return useQuery({
    queryKey: ['home', id],
    enabled: Boolean(id),
    queryFn: async () => {
      const demo = DEMO_HOMES.find((h) => h.id === id);
      if (demo) return demo;
      return toHome((await getApi().listings.get(id!)) as unknown as RawListing);
    },
  });
}

export function useJobs(q?: string) {
  return useQuery({
    queryKey: ['jobs', q ?? ''],
    queryFn: async () => {
      const live = (await searchRaw({ q: q || undefined, type: 'job' })).map(toJob);
      const demo = DEMO_JOBS.filter((j) => matches(q, j.title, j.company, j.place));
      return [...live, ...demo];
    },
  });
}

export function useJob(id: string | undefined) {
  return useQuery({
    queryKey: ['job', id],
    enabled: Boolean(id),
    queryFn: async () => {
      const demo = DEMO_JOBS.find((j) => j.id === id);
      if (demo) return demo;
      return toJob((await getApi().listings.get(id!)) as unknown as RawListing);
    },
  });
}

export type MyListingStatus = 'active' | 'review' | 'archive';

export interface MyListing {
  id: string;
  title: string;
  price: string;
  image: ImageSourcePropType;
  status: MyListingStatus;
  isJob: boolean;
  postedAt: string;
}

export function useMyListings() {
  const { isAuthenticated } = useAuth();
  return useQuery({
    queryKey: ['my-listings'],
    enabled: isAuthenticated,
    queryFn: async (): Promise<MyListing[]> => {
      const rows = (await getApi().listings.mine()) as unknown as RawListing[];
      return rows.map((r) => {
        const isJob = r.type === 'job';
        const h = toHome(r);
        const status: MyListingStatus = r.status === 'active' ? 'active' : r.status === 'draft' || r.status === 'pending' ? 'review' : 'archive';
        return {
          id: r.id,
          title: r.title,
          price: isJob ? toJob(r).salary : `${h.price}${h.unit ? ` ${h.unit}` : ''}`,
          image: isJob ? photos.ishQuruvchi : h.images[0]!,
          status,
          isJob,
          postedAt: r.createdAt,
        };
      });
    },
  });
}

export type AppStage = 'review' | 'interview' | 'offer' | 'rejected';

export interface MyApplication {
  id: string;
  jobId: string;
  title: string;
  company: string;
  stage: AppStage;
  note?: string;
  createdAt: string;
}

/** API statuses → the 4-step progress the design shows (yuborildi → koʻrildi → suhbat → taklif). */
const STAGE: Record<string, AppStage> = { pending: 'review', viewed: 'interview', accepted: 'offer', rejected: 'rejected' };

export function useMyApplications(demoApplied: string[]) {
  const { isAuthenticated } = useAuth();
  return useQuery({
    queryKey: ['applications', demoApplied],
    queryFn: async (): Promise<MyApplication[]> => {
      let live: MyApplication[] = [];
      if (isAuthenticated) {
        try {
          const rows = await getApi().applications.mine();
          live = rows.map(({ app, listing }) => {
            const j = listing ? toJob(listing as unknown as RawListing) : null;
            return {
              id: app.id,
              jobId: app.listingId,
              title: j?.title ?? 'Eʼlon oʻchirilgan',
              company: j?.company ?? '—',
              stage: STAGE[app.status] ?? 'review',
              createdAt: app.createdAt,
            };
          });
        } catch {
          /* offline */
        }
      }
      const demo = demoApplied
        .map((id) => DEMO_JOBS.find((j) => j.id === id))
        .filter((j): j is Job => Boolean(j))
        .map((j) => ({ id: `app-${j.id}`, jobId: j.id, title: j.title, company: j.company, stage: 'review' as const, createdAt: new Date().toISOString() }));
      return [...live, ...demo];
    },
  });
}

export function timeAgo(iso: string): string {
  const s = Math.max(0, (Date.now() - new Date(iso).getTime()) / 1000);
  if (s < 60) return 'hozirgina';
  if (s < 3600) return `${Math.floor(s / 60)} daqiqa oldin`;
  if (s < 86400) return `${Math.floor(s / 3600)} soat oldin`;
  if (s < 2 * 86400) return 'kecha';
  return `${Math.floor(s / 86400)} kun oldin`;
}

const MONTHS = ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avgust', 'sentabr', 'oktabr', 'noyabr', 'dekabr'];

export function shortDate(iso: string): string {
  const d = new Date(iso);
  return `${d.getDate()}-${MONTHS[d.getMonth()]!.slice(0, 3)}`;
}

export function longDate(iso: string): string {
  const d = new Date(iso);
  return `${d.getDate()}-${MONTHS[d.getMonth()]}`;
}

export function monthName(m: number): string {
  const n = MONTHS[m]!;
  return n[0]!.toUpperCase() + n.slice(1);
}

export function greeting(): string {
  const h = new Date().getHours();
  if (h < 5) return 'Xayrli tun';
  if (h < 12) return 'Xayrli tong';
  if (h < 18) return 'Xayrli kun';
  return 'Xayrli kech';
}
