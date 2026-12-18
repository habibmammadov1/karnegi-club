import Image from "next/image";
import Link from "next/link";
import { ui } from "@/content";
import { loadContent } from "@/content/store";
import { lp, type Lang } from "@/i18n";
import SocialIcon, { socialLabels, type SocialName } from "@/components/SocialIcon";

export default async function Footer({ lang }: { lang: Lang }) {
  const { nav, programs, site } = await loadContent(lang);
  const t = ui[lang];
  return (
    <footer className="footer">
      <div className="wrap footer__grid">
        <div>
          <Link href={lp(lang, "/")} className="footer__logo" aria-label={t.homeAria}>
            <Image src="/images/logo.png" alt="Karnegi Klub" width={224} height={70} />
          </Link>
          <p className="footer__note">{t.footer.note}</p>
        </div>
        <div>
          <p className="footer__h">{t.footer.programs}</p>
          <ul>
            {programs.map((p) => (
              <li key={p.slug}>
                <Link href={lp(lang, `/telimler/${p.slug}`)}>{p.title}</Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="footer__h">{t.footer.pages}</p>
          <ul>
            {nav
              .filter((n) => n.href !== "/" && n.href !== "/telimler")
              .flatMap((n) => [n, ...(n.children?.flatMap((g) => g.links) ?? [])])
              .map((n) => (
                <li key={n.href}>
                  <Link href={lp(lang, n.href)}>{n.label}</Link>
                </li>
              ))}
            <li>
              <Link href={lp(lang, "/korporativ")}>{t.footer.corporate}</Link>
            </li>
          </ul>
        </div>
        <div>
          <p className="footer__h">{t.footer.contact}</p>
          <ul>
            <li>
              <a href={`tel:${site.phones[0].replace(/\s/g, "")}`}>{site.phones[0]}</a>
            </li>
            <li>
              <a href={`mailto:${site.email}`}>{site.email}</a>
            </li>
            <li>{site.address}</li>
            <li className="footer__social">
              {(["instagram", "youtube", "facebook", "tiktok"] as SocialName[]).map((name) => (
                <a key={name} href={site.social[name]} target="_blank" rel="noopener" aria-label={socialLabels[name]} title={socialLabels[name]}>
                  <SocialIcon name={name} />
                </a>
              ))}
            </li>
          </ul>
        </div>
      </div>
      <div className="wrap footer__base">
        © {new Date().getFullYear()} {site.legalName}
        <Link href={lp(lang, "/mexfilik")}>{t.privacy.link}</Link>
      </div>
    </footer>
  );
}
