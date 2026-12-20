import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import Stories from "@/components/Stories";
import VoiceWave from "@/components/VoiceWave";
import HeroVideo from "@/components/HeroVideo";
import Promo from "@/components/Promo";
import { ClientLogos, CtaBand, ProgramList, ReviewCards } from "@/components/Blocks";
import { getContent, ui } from "@/content";
import { loadContent } from "@/content/store";
import { langFrom, lp, pageMeta } from "@/i18n";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const lang = await langFrom(params);
  return pageMeta(lang, "/", undefined, getContent(lang).site.description);
}

export default async function Home({ params }: { params: Promise<{ lang: string }> }) {
  const lang = await langFrom(params);
  const { facts, heroVideo, photos, programs, site, stories, trainer } = await loadContent(lang);
  const t = ui[lang].home;

  const faq = t.faq(site.address);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "EducationalOrganization",
    name: site.legalName,
    url: site.url,
    email: site.email,
    telephone: site.phones,
    foundingDate: String(site.founded),
    address: { "@type": "PostalAddress", streetAddress: site.address, addressLocality: lang === "ru" ? "Баку" : "Bakı", addressCountry: "AZ" },
    sameAs: Object.values(site.social),
    founder: { "@type": "Person", name: trainer.name },
    areaServed: { "@type": "City", name: lang === "ru" ? "Баку" : "Bakı" },
    knowsAbout: ui[lang].meta.keywords.slice(0, 12),
  };
  const faqLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd) }} />

      <section className="wrap stories-wrap">
        <Stories stories={stories} />
      </section>

      <section className="hero wrap">
        <div className="hero__text">
          <p className="hero__eyebrow">
            <span aria-hidden="true" />
            {t.eyebrow(site.founded)}
          </p>
          <h1 className="hero__title">
            <span className="hero__line">
              <span>{t.title1}</span>
            </span>{" "}
            <span className="hero__line">
              <em>{t.title2}</em>
            </span>
          </h1>
          <p className="hero__lead">{t.lead}</p>
          <div className="hero__actions">
            <Link href={lp(lang, "/elaqe#muraciet")} className="btn btn--blue">
              {t.apply}
              <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
                <path d="M5 12h14M13 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </Link>
            <Link href={lp(lang, "/telimler")} className="btn btn--ghost">
              {t.programs}
            </Link>
          </div>
          <p className="hero__note">
            {t.question} <a href={`tel:${site.phones[0].replace(/ /g, "")}`}>{site.phones[0]}</a>
          </p>
        </div>
        <div className="hero__visual">
          <div className="hero__photo">
            <Image src={photos.portrait} alt={trainer.name} width={700} height={1000} priority sizes="(max-width: 1020px) 90vw, 560px" />
            <VoiceWave />
            <p className="hero__name">
              <strong>{trainer.name}</strong>
              <span>{t.trainerRole}</span>
            </p>
          </div>
          <p className="hero__badge">
            <strong>80%</strong>
            <span>{t.badge}</span>
          </p>
          <figure className="hero__quote">
            <blockquote>{t.quote}</blockquote>
            <figcaption>{t.quoteBy}</figcaption>
          </figure>
        </div>
        <dl className="facts">
          {facts.map((f) => (
            <div key={f.label} className="facts__item">
              <dt>{f.label}</dt>
              <dd>{f.value}</dd>
            </div>
          ))}
        </dl>
      </section>

      <Promo />

      <section className="wrap hvideo-wrap">
        <HeroVideo src={heroVideo.src} poster={heroVideo.poster} label={heroVideo.label} />
      </section>

      <section className="section wrap">
        <div className="section__head">
          <h2 className="h2">{t.programsTitle}</h2>
          <Link href={lp(lang, "/telimler")} className="more">
            {t.allPrograms}
          </Link>
        </div>
        <ProgramList lang={lang} />
      </section>


      <section className="section wrap">
        <div className="tband">
          <div>
            <p className="tband__k">{t.trainerKicker}</p>
            <h2 className="h2">{trainer.name}</h2>
            <p className="trainer__role">{trainer.role}</p>
            <Link href={lp(lang, "/haqqimizda")} className="btn btn--blue trainer__more">
              {t.about}
            </Link>
          </div>
          <div>
            <p className="tband__note">{t.trainerNumsNote}</p>
            <dl className="tband__nums">
              {trainer.numbers.map((n) => (
                <div key={n.label}>
                  <dd>{n.value}</dd>
                  <dt>{n.label}</dt>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      <section className="section wrap">
        <div className="section__head">
          <h2 className="h2">{t.reviewsTitle}</h2>
          <Link href={lp(lang, "/fikirler")} className="more">
            {t.allReviews}
          </Link>
        </div>
        <ReviewCards lang={lang} limit={3} />
      </section>

      <section className="section wrap seo">
        <div className="seo__text">
          <h2 className="h2">{t.seoTitle}</h2>
          {t.seoText(programs.map((p) => p.title).join(", ")).map((para) => (
            <p key={para.slice(0, 24)}>{para}</p>
          ))}
        </div>
        <div className="seo__faq">
          <h2 className="h2">{t.faqTitle}</h2>
          {faq.map((f) => (
            <details key={f.q} className="faq">
              <summary>{f.q}</summary>
              <p>{f.a}</p>
            </details>
          ))}
        </div>
      </section>

      <ClientLogos lang={lang} />

      <CtaBand lang={lang} />
    </>
  );
}
