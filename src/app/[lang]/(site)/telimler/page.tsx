import type { Metadata } from "next";
import { CtaBand, PageHero, ProgramList } from "@/components/Blocks";
import { getContent, ui } from "@/content";
import { langFrom, pageMeta } from "@/i18n";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const lang = await langFrom(params);
  const t = ui[lang].pages.programs;
  return pageMeta(lang, "/telimler", t.title, t.meta);
}

export default async function ProgramsPage({ params }: { params: Promise<{ lang: string }> }) {
  const lang = await langFrom(params);
  const { otherTopics } = getContent(lang);
  const t = ui[lang].pages.programs;
  return (
    <>
      <PageHero lang={lang} title={t.title} lead={t.lead} />
      <section className="wrap section section--tight">
        <ProgramList lang={lang} />
        <div className="topics">
          <p className="topics__h">{t.also}</p>
          <ul className="topics__list">
            {otherTopics.map((topic) => (
              <li key={topic}>{topic}</li>
            ))}
          </ul>
        </div>
      </section>

      <section className="practice">
        <div className="wrap">
          <h2 className="h2 h2--white">{t.practiceTitle}</h2>
          <div className="ratio" role="img" aria-label={t.ratioAria}>
            <div className="ratio__part ratio__part--main" style={{ flexBasis: "80%" }}>
              <span className="ratio__num">80%</span>
              <span className="ratio__label">{t.practice}</span>
            </div>
            <div className="ratio__part" style={{ flexBasis: "20%" }}>
              <span className="ratio__num">20%</span>
              <span className="ratio__label">{t.theory}</span>
            </div>
          </div>
          <p className="practice__text">{t.practiceText}</p>
        </div>
      </section>

      <CtaBand lang={lang} />
    </>
  );
}
