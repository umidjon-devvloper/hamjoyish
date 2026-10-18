import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { HomeFilters } from './data';

const KEY = 'hamjoy.prefs';

export type Interest = 'buy' | 'rent' | 'daily' | 'owner' | 'job' | 'hire';
export type ThemePref = 'light' | 'dark' | 'system';
export type NotifyKey = 'msg' | 'price' | 'search' | 'promo';

export interface SavedSearch {
  id: string;
  name: string;
  summary: string;
  filters: HomeFilters;
  alert: boolean;
}

export interface Prefs {
  /** null until the user finished the "Sizni nima qiziqtiradi?" step. */
  interests: Interest[] | null;
  theme: ThemePref;
  notify: Record<NotifyKey, boolean>;
  language: 'uz' | 'uz-cyrl' | 'ru';
  currency: 'asl' | 'uzs' | 'usd';
  searches: SavedSearch[];
  recent: string[];
  /** Demo vacancies the user "applied" to (real ones live in the API). */
  demoApplied: string[];
}

export const LANGUAGES: Record<Prefs['language'], string> = { uz: 'Oʻzbekcha', 'uz-cyrl': 'Ўзбекча', ru: 'Русский' };
export const CURRENCIES: Record<Prefs['currency'], string> = { asl: 'Asl valyutada', uzs: 'Soʻmda', usd: 'USD da' };

const DEFAULTS: Prefs = {
  interests: null,
  theme: 'light',
  notify: { msg: true, price: true, search: true, promo: false },
  language: 'uz',
  currency: 'asl',
  searches: [],
  recent: [],
  demoApplied: [],
};

interface PrefsValue {
  prefs: Prefs;
  isHydrated: boolean;
  update: (patch: Partial<Prefs> | ((p: Prefs) => Partial<Prefs>)) => void;
}

const PrefsContext = createContext<PrefsValue | null>(null);

/** Device-only preferences (no settings endpoint in the API yet). */
export function PrefsProvider({ children }: { children: ReactNode }) {
  const [prefs, setPrefs] = useState<Prefs>(DEFAULTS);
  const [isHydrated, setHydrated] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((v) => v && setPrefs({ ...DEFAULTS, ...(JSON.parse(v) as Partial<Prefs>) }))
      .catch(() => {})
      .finally(() => setHydrated(true));
  }, []);

  const update = useCallback<PrefsValue['update']>((patch) => {
    setPrefs((prev) => {
      const next = { ...prev, ...(typeof patch === 'function' ? patch(prev) : patch) };
      AsyncStorage.setItem(KEY, JSON.stringify(next)).catch(() => {});
      return next;
    });
  }, []);

  const value = useMemo(() => ({ prefs, isHydrated, update }), [prefs, isHydrated, update]);
  return <PrefsContext.Provider value={value}>{children}</PrefsContext.Provider>;
}

export function usePrefs(): PrefsValue {
  const ctx = useContext(PrefsContext);
  if (!ctx) throw new Error('usePrefs must be inside <PrefsProvider>');
  return ctx;
}
