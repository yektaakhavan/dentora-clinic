import { createContext, useContext, useMemo, type ReactNode } from "react";

import { LOCALE_META, type Locale } from "./config";
import { formatNumber } from "./format";
import { en, type Messages } from "./messages/en";
import { fa } from "./messages/fa";

export const MESSAGES: Record<Locale, Messages> = { en, fa };

interface I18nValue {
  locale: Locale;
  dir: "ltr" | "rtl";
  m: Messages;
  /** Locale-aware number (Persian digits in fa). */
  n: (value: number) => string;
}

const I18nContext = createContext<I18nValue | null>(null);

export function I18nProvider({ locale, children }: { locale: Locale; children: ReactNode }) {
  const value = useMemo<I18nValue>(
    () => ({
      locale,
      dir: LOCALE_META[locale].dir,
      m: MESSAGES[locale],
      n: (v: number) => formatNumber(v, locale),
    }),
    [locale],
  );
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nValue {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("useI18n must be used inside <I18nProvider>");
  return ctx;
}

export function getMessages(locale: Locale): Messages {
  return MESSAGES[locale];
}
