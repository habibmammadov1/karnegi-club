import Image from "next/image";
import Link from "next/link";
import ContactForm from "@/components/ContactForm";
import { getContent, ui } from "@/content";
import { loadContent } from "@/content/store";
import { lp, type Lang } from "@/i18n";

// Daxili səhifələrin başlıq hissəsi
export function PageHero({ lang, title, lead, crumbs = [] }: { lang: Lang; title: string; lead?: string; crumbs?: { label: string; href: string }[] }) {
  return (
    <section className="wrap phero">
      <nav className="crumbs" aria-label={ui[lang].crumbs}>
        <Link href={lp(lang, "/")}>{ui[lang].homeLabel}</Link>
        {crumbs.map((c) => (
          <span key={c.href}>
            {" / "}
            <Link href={lp(lang, c.href)}>{c.label}</Link>
          </span>
        ))}
      </nav>
      <h1 className="phero__title">{title}</h1>
      {lead && <p className="phero__lead">{lead}</p>}
    </section>
  );
}

export async function ProgramList({ lang }: { lang: Lang }) {
  const { programs } = await loadContent(lang);
  return (
    <ol className="programs">
      {programs.map((p) => (
        <li key={p.slug}>
          <Link href={lp(lang, `/telimler/${p.slug}`)} className="program">
            <span className="program__title">{p.title}</span>
            <span className="program__short">{p.short}</span>
            <span className="program__meta">{p.duration ?? ui[lang].blocks.groupAndPersonal}</span>
            <span className="program__go" aria-hidden="true">
              <svg viewBox="0 0 24 24" width="22" height="22">
                <path d="M7 17L17 7M9 7h8v8" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </span>
          </Link>
        </li>
      ))}
    </ol>
  );
}

// Şəkli olmayan məzun üçün ad-soyadın baş hərfləri
function initials(name: string) {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();
}

export async function ReviewCards({ lang, limit }: { lang: Lang; limit?: number }) {
  const { reviews } = await loadContent(lang);
  const t = ui[lang].blocks;
  return (
    <ul className="rgrid">
      {reviews.slice(0, limit).map((r) => (
        <li key={r.name + r.role} className="review">
          <svg className="review__mark" viewBox="0 0 32 24" width="32" height="24" aria-hidden="true">
            <path fill="currentColor" d="M0 24V14C0 6.300 4.400 1.600 12 0l1.500 3.400C9 4.700 6.700 7.300 6.400 11H12v13H0zm19 0V14c0-7.700 4.400-12.400 12-14l1 3.400c-4.500 1.300-6.800 3.900-7.100 7.600H31v13H19z" />
          </svg>
          <blockquote>{r.text}</blockquote>
          <div className="review__who">
            <span className="review__avatar" aria-hidden="true">
              {r.photo ? <Image src={r.photo} alt="" width={96} height={96} /> : initials(r.name)}
            </span>
            <p>
              <strong>{r.name}</strong>
              <span>{r.role}</span>
            </p>
            {r.video && (
              <a className="review__video" href={r.video} target="_blank" rel="noopener noreferrer">
                <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true">
                  <path fill="currentColor" d="M8 5v14l11-7z" />
                </svg>
                {t.watchVideo}
              </a>
            )}
          </div>
        </li>
      ))}
    </ul>
  );
}

// Müraciət formu olan blok
export function Apply({ lang, title, text }: { lang: Lang; title: string; text: string }) {
  const { site } = getContent(lang);
  return (
    <section id="muraciet" className="section wrap apply">
      <div className="apply__text">
        <h2 className="h2">{title}</h2>
        <p>{text}</p>
        <p className="apply__phones">
          {site.phones.map((p) => (
            <a key={p} href={`tel:${p.replace(/\s/g, "")}`}>
              {p}
            </a>
          ))}
        </p>
        <p className="apply__addr">{site.address}</p>
      </div>
      <ContactForm />
    </section>
  );
}

// Səhifələrin sonundakı çağırış zolağı
export function CtaBand({ lang, title, text }: { lang: Lang; title?: string; text?: string }) {
  const t = ui[lang].blocks;
  return (
    <section className="wrap">
      <div className="cta">
        <div>
          <h2 className="h2 h2--white">{title ?? t.ctaTitle}</h2>
          <p>{text ?? t.ctaText}</p>
        </div>
        <Link href={lp(lang, "/elaqe#muraciet")} className="btn btn--white">
          {t.ctaButton}
        </Link>
      </div>
    </section>
  );
}

// Müştəri loqoları
export function ClientLogos({ lang, title }: { lang: Lang; title?: string }) {
  const { clientLogos } = getContent(lang);
  const t = ui[lang].blocks;
  return (
    <section className="section wrap">
      <div className="section__head">
        <h2 className="h2">{title ?? t.clientsTitle}</h2>
        <p className="section__lead">{t.clientsLead}</p>
      </div>
      {/* Karusel: siyahı iki dəfə göstərilir ki, hərəkət fasiləsiz olsun */}
      <div className="logos">
        <div className="logos__track">
          {[0, 1].map((copy) => (
            <ul key={copy} aria-hidden={copy === 1 || undefined}>
              {clientLogos.map((c) => (
                <li key={c.src}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={c.src} alt={copy === 0 ? c.name || t.clientLogo : ""} loading="lazy" />
                </li>
              ))}
            </ul>
          ))}
        </div>
      </div>
    </section>
  );
}
