import type { Metadata } from "next";
import { CtaBand, PageHero, ReviewCards } from "@/components/Blocks";
import { ui } from "@/content";
import { langFrom, pageMeta } from "@/i18n";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const lang = await langFrom(params);
  const t = ui[lang].pages.reviews;
  return pageMeta(lang, "/fikirler", t.metaTitle, t.meta);
}

export default async function ReviewsPage({ params }: { params: Promise<{ lang: string }> }) {
  const lang = await langFrom(params);
  const t = ui[lang].pages.reviews;
  return (
    <>
      <PageHero lang={lang} title={t.title} lead={t.lead} crumbs={[{ label: ui[lang].pages.programs.title, href: "/telimler" }]} />
      <section className="wrap section section--tight">
        <ReviewCards lang={lang} />
      </section>
      <CtaBand lang={lang} />
    </>
  );
}
