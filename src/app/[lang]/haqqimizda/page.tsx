import type { Metadata } from "next";
import { ClientLogos, CtaBand, PageHero } from "@/components/Blocks";
import { getContent, ui } from "@/content";
import { langFrom, pageMeta } from "@/i18n";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const lang = await langFrom(params);
  const t = ui[lang].pages.about;
  return pageMeta(lang, "/haqqimizda", t.title, t.meta);
}

export default async function AboutPage({ params }: { params: Promise<{ lang: string }> }) {
  const lang = await langFrom(params);
  const { about, facts, photos, trainer } = getContent(lang);
  const t = ui[lang].pages.about;
  return (
    <>
      <PageHero lang={lang} title={t.title} lead={t.lead} />

      <section className="wrap section section--tight about">
        <div className="about__text">
          {about.map((p) => (
            <p key={p.slice(0, 24)}>{p}</p>
          ))}
        </div>
        <dl className="about__facts">
          {facts.map((f) => (
            <div key={f.label}>
              <dd>{f.value}</dd>
              <dt>{f.label}</dt>
            </div>
          ))}
        </dl>
      </section>

      <section className="section wrap trainer">
        <div className="trainer__photo">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={photos.portrait} alt={trainer.name} width={700} height={1000} />
        </div>
        <div className="trainer__body">
          <h2 className="h2">{trainer.name}</h2>
          <p className="trainer__role">{trainer.role}</p>
          <ul className="trainer__list">
            {trainer.credentials.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
          <dl className="trainer__nums">
            {trainer.numbers.map((n) => (
              <div key={n.label}>
                <dd>{n.value}</dd>
                <dt>{n.label}</dt>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="section wrap">
        <ul className="duo">
          <li>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={photos.stage} alt={`${trainer.name} ${t.stageAlt}`} width={600} height={400} loading="lazy" />
          </li>
          <li>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={photos.heart} alt={trainer.name} width={600} height={400} loading="lazy" />
          </li>
        </ul>
      </section>

      <ClientLogos lang={lang} title={ui[lang].blocks.trustTitle} />

      <CtaBand lang={lang} />
    </>
  );
}
