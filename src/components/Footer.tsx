import Link from "next/link";
import { nav, programs, site } from "@/content/site";
import SocialIcon, { socialLabels, type SocialName } from "@/components/SocialIcon";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="wrap footer__grid">
        <div>
          <Link href="/" className="footer__logo" aria-label="Karnegi Klub, əsas səhifə">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/images/logo.png" alt="Karnegi Klub" width={224} height={70} loading="lazy" />
          </Link>
          <p className="footer__note">Natiqlik, ünsiyyət və şəxsi inkişaf təlimləri. 2011-ci ildən.</p>
        </div>
        <div>
          <p className="footer__h">Təlimlər</p>
          <ul>
            {programs.map((p) => (
              <li key={p.slug}>
                <Link href={`/telimler/${p.slug}`}>{p.title}</Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="footer__h">Səhifələr</p>
          <ul>
            {nav
              .filter((n) => n.href !== "/" && n.href !== "/telimler")
              .flatMap((n) => [n, ...(n.children?.flatMap((g) => g.links) ?? [])])
              .map((n) => (
                <li key={n.href}>
                  <Link href={n.href}>{n.label}</Link>
                </li>
              ))}
            <li>
              <Link href="/korporativ">Korporativ təlimlər</Link>
            </li>
          </ul>
        </div>
        <div>
          <p className="footer__h">Əlaqə</p>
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
      <div className="wrap footer__base">© {new Date().getFullYear()} {site.legalName}</div>
    </footer>
  );
}
