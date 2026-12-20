import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import ContactForm from "@/components/ContactForm";
import { az, getContent, ui } from "@/content";
import { loadContent } from "@/content/store";
import { langFrom, lp, pageMeta } from "@/i18n";

type Params = Promise<{ lang: string; slug: string }>;

// Slug-lar hər iki dildə eynidir
export function generateStaticParams() {
  return az.programs.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  const lang = await langFrom(params);
  const p = (await loadContent(lang)).programs.find((x) => x.slug === slug);
  if (!p) return {};
  return pageMeta(lang, `/telimler/${p.slug}`, ui[lang].pages.program.metaTitle(p.title), p.lead);
}

export default async function ProgramPage({ params }: { params: Params }) {
  const { slug } = await params;
  const lang = await langFrom(params);
  const { programs, site } = await loadContent(lang);
  const p = programs.find((x) => x.slug === slug);
  if (!p) notFound();
  const t = ui[lang].pages.program;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Course",
    name: p.title,
    description: p.lead,
    inLanguage: lang,
    // Bütün açıq təlimlər sertifikatla bitir
    educationalCredentialAwarded: lang === "ru" ? "Сертификат Karnegi Klub" : "Karnegi Klub sertifikatı",
    provider: { "@type": "Organization", name: site.legalName, url: site.url },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <section className="wrap phero">
        <nav className="crumbs" aria-label={ui[lang].crumbs}>
          <Link href={lp(lang, "/")}>{ui[lang].homeLabel}</Link> / <Link href={lp(lang, "/telimler")}>{ui[lang].pages.programs.title}</Link>
        </nav>
        <h1 className="phero__title">{p.title}</h1>
        <p className="phero__lead">{p.lead}</p>
        {p.duration && <p className="phero__meta">{p.duration}</p>}
      </section>

      <section className="wrap section pgrid">
        <div>
          <h2 className="h3">{t.forWhom}</h2>
          <ul className="ticks">
            {p.audience.map((a) => (
              <li key={a}>{a}</li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="h3">{t.gains}</h2>
          <ul className="ticks">
            {p.goals.map((g) => (
              <li key={g}>{g}</li>
            ))}
          </ul>
        </div>
      </section>

      {p.outline && (
        <section className="wrap section">
          <h2 className="h2">{t.outline}</h2>
          <ol className="outline">
            {p.outline.map((o, i) => (
              <li key={o.title} className="outline__day">
                <span className="outline__n">{t.lesson(i + 1)}</span>
                <h3 className="outline__t">{o.title}</h3>
                <ul>
                  {o.points.map((pt) => (
                    <li key={pt}>{pt}</li>
                  ))}
                </ul>
              </li>
            ))}
          </ol>
        </section>
      )}

      <section id="muraciet" className="section wrap apply">
        <div className="apply__text">
          <h2 className="h2">{t.applyTitle(p.title)}</h2>
          <p>{t.applyText}</p>
        </div>
        <ContactForm />
      </section>
    </>
  );
}
