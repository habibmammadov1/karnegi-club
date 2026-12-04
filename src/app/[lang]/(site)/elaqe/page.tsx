import type { Metadata } from "next";
import { Apply, PageHero } from "@/components/Blocks";
import { getContent, ui } from "@/content";
import { langFrom, pageMeta } from "@/i18n";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const lang = await langFrom(params);
  const t = ui[lang].pages.contact;
  return pageMeta(lang, "/elaqe", t.title, t.meta);
}

export default async function ContactPage({ params }: { params: Promise<{ lang: string }> }) {
  const lang = await langFrom(params);
  const { site } = getContent(lang);
  const t = ui[lang].pages.contact;
  return (
    <>
      <PageHero lang={lang} title={t.title} lead={t.lead} />
      <section className="wrap section section--tight">
        <ul className="contacts">
          <li>
            <span>{t.phone}</span>
            {site.phones.map((p) => (
              <a key={p} href={`tel:${p.replace(/ /g, "")}`}>
                {p}
              </a>
            ))}
          </li>
          <li>
            <span>{t.email}</span>
            <a href={`mailto:${site.email}`}>{site.email}</a>
          </li>
          <li>
            <span>{t.address}</span>
            <p>{site.address}</p>
            <div className="maplinks">
              <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(site.mapQuery)}`} target="_blank" rel="noopener">
                <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
                  <path fill="currentColor" d="M12 2a7 7 0 00-7 7c0 5.2 7 13 7 13s7-7.8 7-13a7 7 0 00-7-7zm0 9.5A2.5 2.5 0 1112 6.5a2.5 2.5 0 010 5z" />
                </svg>
                Google Maps
              </a>
              <a href={`https://waze.com/ul?q=${encodeURIComponent(site.mapQuery)}&navigate=yes`} target="_blank" rel="noopener">
                <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
                  <path
                    fill="currentColor"
                    d="M12 3C7 3 3.5 6.4 3.5 10.6c0 1.6.5 3 1.4 4.2-.2 1-.8 1.8-1.7 2.2.9.6 2.4.8 3.7.2a9.7 9.7 0 005.1 1.4c5 0 8.5-3.4 8.5-7.6S17 3 12 3zm-3 7.2a1 1 0 110-2 1 1 0 010 2zm6 0a1 1 0 110-2 1 1 0 010 2zm-6.2 2.3h6.4a3.3 3.3 0 01-6.4 0zM8 21a1.5 1.5 0 110-3 1.5 1.5 0 010 3zm8 0a1.5 1.5 0 110-3 1.5 1.5 0 010 3z"
                  />
                </svg>
                Waze
              </a>
            </div>
          </li>
        </ul>
        <iframe
          className="map"
          title={t.mapTitle}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          src={`https://www.google.com/maps?q=Murtuza+Muxtarov+53,+Bak%C4%B1&hl=${lang}&output=embed`}
        />
      </section>
      <Apply lang={lang} title={t.applyTitle} text={t.applyText} />
    </>
  );
}
