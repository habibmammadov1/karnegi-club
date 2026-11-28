import Link from "next/link";
import { headers } from "next/headers";
import { ui } from "@/content";
import { lp, type Lang } from "@/i18n";

// "Səhifə tapılmadı". not-found səhifəsi parametr almır, ona görə dil proxy.ts-in
// qoyduğu x-lang başlığından oxunur.
export default async function NotFound() {
  const lang: Lang = (await headers()).get("x-lang") === "ru" ? "ru" : "az";
  const t = ui[lang].pages.notFound;
  return (
    <section className="wrap phero section--last">
      <h1 className="phero__title">{t.title}</h1>
      <p className="phero__lead">{t.text}</p>
      <Link href={lp(lang, "/")} className="btn btn--blue">
        {t.back}
      </Link>
    </section>
  );
}
