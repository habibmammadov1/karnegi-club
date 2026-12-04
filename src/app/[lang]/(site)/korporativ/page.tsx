import type { Metadata } from "next";
import { Apply, ClientLogos, PageHero } from "@/components/Blocks";
import { getContent, ui } from "@/content";
import { langFrom, pageMeta } from "@/i18n";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const lang = await langFrom(params);
  const t = ui[lang].pages.corporate;
  return pageMeta(lang, "/korporativ", t.title, t.meta);
}

export default async function CorporatePage({ params }: { params: Promise<{ lang: string }> }) {
  const lang = await langFrom(params);
  const { corporate } = getContent(lang);
  const t = ui[lang].pages.corporate;
  return (
    <>
      <PageHero lang={lang} title={t.title} lead={t.lead} crumbs={[{ label: ui[lang].pages.programs.title, href: "/telimler" }]} />
      <section className="wrap section section--tight">
        <ul className="cards">
          {corporate.map((c) => (
            <li key={c.title} className="card">
              <h2 className="h3">{c.title}</h2>
              <p>{c.text}</p>
            </li>
          ))}
        </ul>
      </section>
      <ClientLogos lang={lang} title={ui[lang].blocks.trustTitle} />
      <Apply lang={lang} title={t.applyTitle} text={t.applyText} />
    </>
  );
}
