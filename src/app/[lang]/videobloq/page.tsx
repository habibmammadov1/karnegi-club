import type { Metadata } from "next";
import { PageHero } from "@/components/Blocks";
import { getContent, ui } from "@/content";
import { langFrom, pageMeta } from "@/i18n";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const lang = await langFrom(params);
  const t = ui[lang].pages.video;
  return pageMeta(lang, "/videobloq", t.title, t.meta);
}

export default async function VideoPage({ params }: { params: Promise<{ lang: string }> }) {
  const lang = await langFrom(params);
  const { site } = getContent(lang);
  const t = ui[lang].pages.video;
  return (
    <>
      <PageHero lang={lang} title={t.title} lead={t.lead} />
      <section className="wrap section section--tight section--last">
        <div className="empty">
          <h2 className="h3">{t.follow}</h2>
          <p>{t.followText}</p>
          <div className="empty__actions">
            <a href={site.social.youtube} target="_blank" rel="noopener" className="btn btn--blue">
              {t.channel}
            </a>
            <a href={site.social.tiktok} target="_blank" rel="noopener" className="btn btn--ghost">
              TikTok
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
