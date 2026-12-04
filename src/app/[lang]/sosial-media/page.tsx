import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import SocialIcon, { type SocialName } from "@/components/SocialIcon";
import { getContent } from "@/content";
import { langFrom, lp, pageMeta, type Lang } from "@/i18n";

// Taplink kimi sosial media səhifəsi. Saytda heç yerdən link verilmir,
// yalnız /sosial-media ünvanı ilə açılır (məsələn, Instagram bio-da paylaşmaq üçün).
// (site) qrupundan kənarda olduğu üçün header, footer və üzən düymələr burada yoxdur.

type Account = { name: SocialName; handle: string; href: string };

const groups: { title: string; accounts: Account[] }[] = [
  {
    title: "Karnegi Klub",
    accounts: [
      { name: "instagram", handle: "@karnegi_akademiya", href: "https://www.instagram.com/karnegi_akademiya/" },
      { name: "facebook", handle: "Karnegi Klub", href: "https://www.facebook.com/KarnegiKlub" },
    ],
  },
  {
    title: "Dr. Nəcəf Allahverdiyev",
    accounts: [
      { name: "instagram", handle: "@dr.nacaf_allahverdiyev", href: "https://www.instagram.com/dr.nacaf_allahverdiyev/" },
      { name: "tiktok", handle: "@dr.nacafallahverdiyev", href: "https://www.tiktok.com/@dr.nacafallahverdiyev" },
      { name: "youtube", handle: "@dr.ncfallahverdiyev6665", href: "https://www.youtube.com/@dr.ncfallahverdiyev6665" },
      { name: "facebook", handle: "Nəcəf Allahverdiyev · Karnegi Klub", href: "https://www.facebook.com/NajafAllahverdiyevKarnegiKlub/" },
    ],
  },
];

const labels: Record<SocialName, string> = {
  instagram: "Instagram",
  facebook: "Facebook",
  tiktok: "TikTok",
  youtube: "YouTube",
};

const text: Record<Lang, { title: string; lead: string; site: string; call: string }> = {
  az: {
    title: "Sosial media",
    lead: "Natiqlik və şəxsi inkişaf təlimləri · 2011-ci ildən",
    site: "Sayta keçid",
    call: "Zəng et",
  },
  ru: {
    title: "Соцсети",
    lead: "Тренинги ораторского мастерства и личностного роста · с 2011 года",
    site: "Перейти на сайт",
    call: "Позвонить",
  },
};

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const lang = await langFrom(params);
  return {
    ...pageMeta(lang, "/sosial-media", text[lang].title, text[lang].lead),
    robots: { index: false, follow: true },
  };
}

export default async function SocialPage({ params }: { params: Promise<{ lang: string }> }) {
  const lang = await langFrom(params);
  const t = text[lang];
  const { site } = getContent(lang);
  const phone = site.phones[0];
  let i = 0;

  return (
    <main className="tlink">
      <div className="tlink__col">
        <header className="tlink__head" style={{ "--i": i++ } as React.CSSProperties}>
          <Image src="/images/logo.png" alt="Karnegi Klub" width={224} height={70} priority className="tlink__logo" />
          <p className="tlink__lead">{t.lead}</p>
        </header>

        {groups.map((g) => (
          <section key={g.title} className="tlink__group" aria-label={g.title}>
            <h2 className="tlink__title" style={{ "--i": i++ } as React.CSSProperties}>
              {g.title}
            </h2>
            <ul className="tlink__list">
              {g.accounts.map((a) => (
                <li key={a.href} style={{ "--i": i++ } as React.CSSProperties}>
                  <a className={`tlink__item tlink__item--${a.name}`} href={a.href} target="_blank" rel="noopener noreferrer">
                    <span className="tlink__icon">
                      <SocialIcon name={a.name} size={22} />
                    </span>
                    <span className="tlink__text">
                      <strong>{labels[a.name]}</strong>
                      <span>{a.handle}</span>
                    </span>
                    <svg className="tlink__go" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
                      <path d="M7 17L17 7M9 7h8v8" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </a>
                </li>
              ))}
            </ul>
          </section>
        ))}

        <footer className="tlink__foot" style={{ "--i": i++ } as React.CSSProperties}>
          <Link href={lp(lang, "/")}>{t.site}</Link>
          <span aria-hidden="true">·</span>
          <a href={`tel:${phone.replace(/\s/g, "")}`}>
            {t.call}: {phone}
          </a>
        </footer>
      </div>
    </main>
  );
}
