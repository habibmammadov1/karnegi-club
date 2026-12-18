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
    return base;
  }

  const out = { ...base } as Record<string, unknown>;
  for (const s of sections) if (s.key in docs) out[s.key] = toLang(s, docs[s.key], lang);
  const content = out as Content;
  if ("programs" in docs) content.nav = withPrograms(base.nav, content.programs);
  return content;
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
