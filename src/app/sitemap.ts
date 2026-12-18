import type { MetadataRoute } from "next";
import { az } from "@/content";
import { lp } from "@/i18n";

// Hər səhifə hər iki dildə; hər ünvan digər dildəki versiyasını göstərir
export default function sitemap(): MetadataRoute.Sitemap {
  const { site, programs } = az;
  const paths: { path: string; priority: number; freq: "weekly" | "monthly" }[] = [
    { path: "/", priority: 1, freq: "weekly" },
    ...["/telimler", "/korporativ", "/fikirler", "/tedbirler", "/qalereya", "/videobloq", "/haqqimizda", "/elaqe", "/mexfilik"].map((path) => ({ path, priority: 0.7, freq: "monthly" as const })),
    ...programs.map((p) => ({ path: `/telimler/${p.slug}`, priority: 0.8, freq: "monthly" as const })),
  ];
  return paths.flatMap(({ path, priority, freq }) =>
    (["az", "ru"] as const).map((lang) => ({
      url: `${site.url}${lp(lang, path) === "/" ? "" : lp(lang, path)}`,
      changeFrequency: freq,
      priority: lang === "az" ? priority : priority - 0.1,
      alternates: { languages: { az: `${site.url}${path === "/" ? "" : path}`, ru: `${site.url}${lp("ru", path)}` } },
    })),
  );
}
