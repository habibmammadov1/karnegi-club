"use client";

import { createContext, useContext } from "react";
import type { Lang } from "@/i18n";

// Brauzer komponentlərinə cari dili ötürür
const LangContext = createContext<Lang>("az");

export function LangProvider({ lang, children }: { lang: Lang; children: React.ReactNode }) {
  return <LangContext.Provider value={lang}>{children}</LangContext.Provider>;
}

export const useLang = () => useContext(LangContext);
