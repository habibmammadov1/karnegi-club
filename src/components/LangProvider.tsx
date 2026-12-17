"use client";

import { createContext, useContext } from "react";
import type { Content } from "@/content";
import type { Lang } from "@/i18n";

// Brauzer komponentlərinə cari dili və məzmunu (bazadakı dəyişikliklərlə birgə) ötürür
const LangContext = createContext<{ lang: Lang; content: Content } | null>(null);

export function LangProvider({ lang, content, children }: { lang: Lang; content: Content; children: React.ReactNode }) {
  return <LangContext.Provider value={{ lang, content }}>{children}</LangContext.Provider>;
}

export const useLang = (): Lang => useContext(LangContext)?.lang ?? "az";

export function useContent(): Content {
  const ctx = useContext(LangContext);
  if (!ctx) throw new Error("useContent LangProvider-dən kənarda işlədilib");
  return ctx.content;
}
