import type { Metadata, Viewport } from "next";
import "@fontsource-variable/montserrat/index.css";
import localFont from "next/font/local";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import WhatsAppButton from "@/components/WhatsAppButton";
import { EventsFloat } from "@/components/Events";
import Motion from "@/components/Motion";
import ChatDemo from "@/components/ChatDemo";
import TrialPopup from "@/components/TrialPopup";
import { site } from "@/content/site";

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: "Karnegi Klub — natiqlik və şəxsi inkişaf təlimləri",
    template: "%s | Karnegi Klub",
  },
  description: site.description,
  keywords: ["natiqlik kursu", "natiqlik təlimi", "ünsiyyət təlimi", "şəxsi inkişaf", "satış təlimi", "korporativ təlim", "Bakı", "Karnegi Klub"],
  openGraph: {
    type: "website",
    locale: "az_AZ",
    siteName: site.name,
    title: "Karnegi Klub — natiqlik və şəxsi inkişaf təlimləri",
    description: site.description,
  },
  robots: { index: true, follow: true },
};

// Gilroy: yalnız endirim bannerində işlədilir (fayllara Azərbaycan “ə/Ə” hərfi əlavə olunub).
// preload: false — şrift yalnız banner olan səhifədə yüklənir.
const gilroy = localFont({
  variable: "--font-gilroy",
  display: "swap",
  preload: false,
  src: [
    { path: "../fonts/gilroy-400.woff", weight: "400", style: "normal" },
    { path: "../fonts/gilroy-500.woff", weight: "500", style: "normal" },
    { path: "../fonts/gilroy-700.woff", weight: "700", style: "normal" },
    { path: "../fonts/gilroy-800.woff", weight: "800", style: "normal" },
  ],
});

export const viewport: Viewport = { themeColor: "#018BCF" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="az" className={gilroy.variable} suppressHydrationWarning>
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
        <a className="skip" href="#main">Məzmuna keç</a>
        <Header />
        <main id="main">{children}</main>
        <Footer />
        <EventsFloat />
        <Motion />
        <WhatsAppButton />
        <ChatDemo />
        <TrialPopup />
      </body>
    </html>
  );
}
