import type { Metadata } from "next";
import { CtaBand, PageHero } from "@/components/Blocks";
import { getContent, ui } from "@/content";
import { langFrom, pageMeta } from "@/i18n";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const lang = await langFrom(params);
  const t = ui[lang].pages.gallery;
  return pageMeta(lang, "/qalereya", t.title, t.meta);
}

export default async function GalleryPage({ params }: { params: Promise<{ lang: string }> }) {
  const lang = await langFrom(params);
  const { gallery } = getContent(lang);
  const t = ui[lang].pages.gallery;
  return (
    <>
      <PageHero lang={lang} title={t.title} lead={t.lead} />
      <section className="wrap section section--tight">
        <ul className="gallery">
          {gallery.map((g) => (
            <li key={g.src}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={g.src} alt={g.alt} width={740} height={740} loading="lazy" />
            </li>
          ))}
        </ul>
      </section>
      <CtaBand lang={lang} />
    </>
  );
}
