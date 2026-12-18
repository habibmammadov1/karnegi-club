import "server-only";
import { unstable_cache } from "next/cache";
import { query } from "@/db";
import type { Lang } from "@/i18n";
import { getContent, type Content } from "./index";
import { sections, toLang } from "./schema";

// Saytın məzmunu: site.ts / ru.ts-dəki standart mətnlər + admin paneldə dəyişdirilən bölmələr.
// Bazaya qoşulmaq mümkün deyilsə (məsələn, bazası olmayan Vercel), standart mətnlər göstərilir.

export const CONTENT_TAG = "content";

const readDocs = unstable_cache(
  async () => {
    const rows = await query<{ key: string; data: unknown }>("SELECT key, data FROM content");
    return Object.fromEntries(rows.map((r) => [r.key, r.data])) as Record<string, unknown>;
  },
  ["content-docs-v2"],
  { tags: [CONTENT_TAG] },
);

let warned = false;

export async function loadContent(lang: Lang): Promise<Content> {
  const base = getContent(lang);
  let docs: Record<string, unknown>;
  try {
    docs = await readDocs();
  } catch (e) {
    if (!warned) console.warn("Məzmun bazadan oxunmadı, standart mətnlər göstərilir:", (e as Error).message);
    warned = true;
    return { ...base, events: upcoming(base.events, lang) };
  }

  const out = { ...base } as Record<string, unknown>;
  for (const s of sections) if (s.key in docs) out[s.key] = toLang(s, docs[s.key], lang);
  const content = out as Content;
  if ("programs" in docs) content.nav = withPrograms(base.nav, content.programs);
  content.events = upcoming(content.events, lang);
  return content;
}

// Keçmiş tədbirləri çıxarır (tədbir günü Bakı vaxtı ilə bitəndən sonra) və tarixi dilə uyğun yazır.
// Başlama vaxtı olmayan köhnə qeydlər əvvəlki kimi göstərilir.
function upcoming(events: Content["events"], lang: Lang): Content["events"] {
  const fmt = new Intl.DateTimeFormat(lang === "ru" ? "ru-RU" : "az-AZ", { day: "numeric", month: "long", timeZone: "Asia/Baku" });
  return events.flatMap((e) => {
    const start = e.startsAt ? new Date(e.startsAt) : null;
    if (!start || isNaN(start.getTime())) return [e];
    const bakuDay = new Date(start.getTime() + 4 * 3600e3).toISOString().slice(0, 10);
    if (Date.now() > new Date(`${bakuDay}T23:59:59+04:00`).getTime()) return [];
    return [{ ...e, date: fmt.format(start) }];
  });
}

// Menyudakı təlim linkləri təlimlər siyahısından qurulur
function withPrograms(nav: Content["nav"], programs: Content["programs"]): Content["nav"] {
  const links = programs.map((p) => ({ label: p.title, href: `/telimler/${p.slug}` }));
  return nav.map((item) => ({
    ...item,
    children: item.children?.map((c) =>
      c.links.some((l) => l.href.startsWith("/telimler/"))
        ? { ...c, links: [...links, ...c.links.filter((l) => !l.href.startsWith("/telimler/"))] }
        : c,
    ),
  }));
}
