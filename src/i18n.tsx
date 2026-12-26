import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { EN } from './translations.ts';
import type { CountryCode } from './types/store.ts';

export type Lang = 'es' | 'en';
const LANG_KEY = 'nuvem_lang_v1';
const COUNTRY_KEY = 'nuvem_country_v1';
export const USD_RATE = 3200; // Referencia COP por 1 USD para productos sin precio USD fijo
export const MXN_RATE = 171; // Referencia COP por 1 MXN (redondeado al peso entero)

export interface CountryOption {
  code: CountryCode;
  label: string;
  currency: 'COP' | 'MXN' | 'USD';
}

export const COUNTRY_OPTIONS: CountryOption[] = [
  { code: 'CO', label: 'Colombia', currency: 'COP' },
  { code: 'MX', label: 'México', currency: 'MXN' },
  { code: 'OTHER', label: 'Otro', currency: 'USD' },
];

interface I18nValue {
  lang: Lang;
  setLang: (l: Lang) => void;
  country: CountryCode;
  setCountry: (c: CountryCode) => void;
  countryLabel: string;
  currency: 'COP' | 'MXN' | 'USD';
  /** Traduce un texto escrito en español. Admite {variables}. */
  t: (es: string, vars?: Record<string, string | number>) => string;
  /** Precio en la moneda activa (COP para Colombia, MXN redondeado para México, USD para Otro o EN). */
  formatPrice: (cop: number, usd?: number) => string;
  /** Equivalente en USD (número) */
  toUSD: (cop: number, usd?: number) => number;
  rate: number;
}

const I18nContext = createContext<I18nValue | null>(null);

function readLang(): Lang {
  try {
    const saved = localStorage.getItem(LANG_KEY);
    if (saved === 'es' || saved === 'en') return saved;
  } catch {
    /* sin almacenamiento */
  }
  return 'es';
}

function readCountry(): CountryCode {
  try {
    const saved = localStorage.getItem(COUNTRY_KEY);
    if (saved === 'CO' || saved === 'MX' || saved === 'OTHER') return saved;
    if (saved === 'US') {
      localStorage.setItem(COUNTRY_KEY, 'OTHER');
      return 'OTHER';
    }
  } catch {
    /* sin almacenamiento */
  }
  return 'CO';
}

export const I18nProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [lang, setLangState] = useState<Lang>(readLang);
  const [country, setCountryState] = useState<CountryCode>(readCountry);
  const rate = USD_RATE;

  const setLang = useCallback((l: Lang) => {
    setLangState(l);
    try {
      localStorage.setItem(LANG_KEY, l);
    } catch {
      /* ignore */
    }
    document.documentElement.lang = l === 'en' ? 'en' : 'es';
  }, []);

  const setCountry = useCallback((c: CountryCode) => {
    const safe: CountryCode = c === 'CO' || c === 'MX' || c === 'OTHER' ? c : 'CO';
    setCountryState(safe);
    try {
      localStorage.setItem(COUNTRY_KEY, safe);
    } catch {
      /* ignore */
    }
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang === 'en' ? 'en' : 'es';
  }, [lang]);

  const value = useMemo<I18nValue>(() => {
    const activeCountry =
      COUNTRY_OPTIONS.find((item) => item.code === country) || COUNTRY_OPTIONS[0];
    const currency: 'COP' | 'MXN' | 'USD' = lang === 'en' ? 'USD' : activeCountry.currency;

    const t = (es: string, vars?: Record<string, string | number>) => {
      let out = lang === 'en' ? (EN[es] ?? es) : es;
      if (vars) {
        for (const k of Object.keys(vars)) {
          out = out.split(`{${k}}`).join(String(vars[k]));
        }
      }
      return out;
    };

    const toUSD = (cop: number, usd?: number) => (typeof usd === 'number' ? usd : cop / rate);

    const formatPrice = (cop: number, usd?: number) => {
      if (currency === 'USD') {
        return `US$ ${toUSD(cop, usd).toLocaleString('en-US', {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        })}`;
      }
      if (currency === 'MXN') {
        const mxn = Math.round(cop / MXN_RATE);
        return `$ ${new Intl.NumberFormat('es-MX', { maximumFractionDigits: 0 }).format(mxn)} MXN`;
      }
      return `$ ${new Intl.NumberFormat('es-CO', { maximumFractionDigits: 0 }).format(cop)} COP`;
    };

    return {
      lang,
      setLang,
      country,
      setCountry,
      countryLabel: activeCountry.label,
      currency,
      t,
      formatPrice,
      toUSD,
      rate,
    };
  }, [lang, country, rate, setLang, setCountry]);

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
};

export function useI18n(): I18nValue {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error('useI18n debe usarse dentro de I18nProvider');
  return ctx;
}
