import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import "@fontsource-variable/montserrat/index.css";
import localFont from "next/font/local";
import "../globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import WhatsAppButton from "@/components/WhatsAppButton";
import { EventsFloat } from "@/components/Events";
import Motion from "@/components/Motion";
import ChatDemo from "@/components/ChatDemo";
import TrialPopup from "@/components/TrialPopup";
import { LangProvider } from "@/components/LangProvider";
import { getContent, ui } from "@/content";
import { isLang, langFrom, locales, pageMeta } from "@/i18n";

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const lang = await langFrom(params);
  const { site } = getContent(lang);
  const t = ui[lang];
  const base = pageMeta(lang, "/", undefined, site.description);
  return {
    ...base,
    metadataBase: new URL(site.url),
    title: { default: t.meta.title, template: "%s | Karnegi Klub" },
    keywords: t.meta.keywords,
    openGraph: { type: "website", locale: t.meta.locale, siteName: site.name, title: t.meta.title, description: site.description },
    robots: { index: true, follow: true },
  };
}

// Gilroy: yalnız endirim bannerində işlədilir (fayllara Azərbaycan “ə/Ə” hərfi əlavə olunub).
// preload: false — şrift yalnız banner olan səhifədə yüklənir.
const gilroy = localFont({
  variable: "--font-gilroy",
  display: "swap",
  preload: false,
  src: [
    { path: "../../fonts/gilroy-400.woff", weight: "400", style: "normal" },
    { path: "../../fonts/gilroy-500.woff", weight: "500", style: "normal" },
    { path: "../../fonts/gilroy-700.woff", weight: "700", style: "normal" },
    { path: "../../fonts/gilroy-800.woff", weight: "800", style: "normal" },
  ],
});

export const viewport: Viewport = { themeColor: "#018BCF" };

export default async function RootLayout({ children, params }: { children: React.ReactNode; params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();

  return (
    <html lang={lang} className={gilroy.variable} suppressHydrationWarning>
      <head>
        {/* Animasiyalar üçün: istifadəçi hərəkəti azaltmayıbsa "motion" sinfi əlavə olunur.
            Skript 4 saniyəyə işə düşməsə, sinif götürülür ki, məzmun gizli qalmasın. */}
        <script
          dangerouslySetInnerHTML={{
            __html:
              "(function(){var d=document.documentElement;if(window.matchMedia&&!matchMedia('(prefers-reduced-motion: reduce)').matches){d.classList.add('motion');setTimeout(function(){if(!window.__motion)d.classList.remove('motion')},4000)}})()",
          }}
        />
      </head>
      <body>
        <LangProvider lang={lang}>
          <a className="skip" href="#main">
            {ui[lang].skip}
          </a>
          <Header />
          <main id="main">{children}</main>
          <Footer lang={lang} />
          <EventsFloat />
          <Motion />
          <WhatsAppButton />
          <ChatDemo />
          <TrialPopup />
        </LangProvider>
      </body>
    </html>
  );
}
