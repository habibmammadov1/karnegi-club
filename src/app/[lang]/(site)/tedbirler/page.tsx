import type { Metadata } from "next";
import Link from "next/link";
import { CtaBand, PageHero } from "@/components/Blocks";
import { EventsGrid } from "@/components/Events";
import { getContent, ui } from "@/content";
import { loadContent } from "@/content/store";
import { langFrom, lp, pageMeta } from "@/i18n";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const lang = await langFrom(params);
  const t = ui[lang].pages.events;
  return pageMeta(lang, "/tedbirler", t.title, t.meta);
}

export default async function EventsPage({ params }: { params: Promise<{ lang: string }> }) {
  const lang = await langFrom(params);
  const { events, site } = await loadContent(lang);
  const t = ui[lang].pages.events;
  return (
    <>
      <PageHero lang={lang} title={t.title} lead={t.lead} />
      {events.length > 0 ? (
        <>
          <section className="wrap section section--tight">
            <EventsGrid />
          </section>
          <CtaBand lang={lang} />
        </>
      ) : (
        <section className="wrap section section--tight section--last">
          <div className="empty">
            <h2 className="h3">{t.emptyTitle}</h2>
            <p>{t.emptyText}</p>
            <div className="empty__actions">
              <a href={site.social.instagram} target="_blank" rel="noopener" className="btn btn--blue">
                {t.follow}
              </a>
              <Link href={lp(lang, "/elaqe")} className="btn btn--ghost">
                {t.contact}
              </Link>
            </div>
          </div>
        </section>
      )}
    </>
  );
}
