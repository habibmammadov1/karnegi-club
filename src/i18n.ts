import type { Metadata } from "next";

// Saytın dilləri. Azərbaycanca ünvanlar prefikssizdir (/telimler), rusca /ru ilə başlayır (/ru/telimler).
export const locales = ["az", "ru"] as const;
export type Lang = (typeof locales)[number];
export const defaultLang: Lang = "az";

export const isLang = (v: string): v is Lang => (locales as readonly string[]).includes(v);

// Saytdaxili linki seçilmiş dilə uyğunlaşdırır. Xarici linklərə toxunmur.
export function lp(lang: Lang, href: string) {
  if (lang === defaultLang || !href.startsWith("/")) return href;
  if (href === "/") return "/ru";
  if (href.startsWith("/#")) return `/ru${href.slice(1)}`;
  return `/ru${href}`;
}

// Brauzer ünvanından dil prefiksini götürür: /ru/telimler -> /telimler
export function stripLang(pathname: string) {
  if (pathname === "/ru") return "/";
  return pathname.startsWith("/ru/") ? pathname.slice(3) : pathname;
}

export async function langFrom(params: Promise<{ lang: string }>): Promise<Lang> {
  const { lang } = await params;
  return isLang(lang) ? lang : defaultLang;
}

// Səhifə metadata-sı: başlıq, təsvir, kanonik ünvan və digər dildəki versiyanın ünvanı
export function pageMeta(lang: Lang, path: string, title: string | undefined, description: string): Metadata {
  return {
    ...(title ? { title } : {}),
    description,
    alternates: {
      canonical: lp(lang, path),
      languages: { az: path, ru: lp("ru", path), "x-default": path },
    },
    openGraph: { ...(title ? { title: `${title} | Karnegi Klub` } : {}), description, locale: lang === "ru" ? "ru_RU" : "az_AZ" },
  };
}
