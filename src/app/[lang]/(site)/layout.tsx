import Header from "@/components/Header";
import Footer from "@/components/Footer";
import WhatsAppButton from "@/components/WhatsAppButton";
import TrialPopup from "@/components/TrialPopup";
import ChatDemo from "@/components/ChatDemo";
import { EventsFloat } from "@/components/Events";
import { ui } from "@/content";
import { langFrom } from "@/i18n";

// Saytın bütün səhifələri: header, footer və üzən düymələr.
// Bu qrupdan kənardakı səhifələr (məsələn, /sosial-media) bunlarsız açılır.
export default async function SiteLayout({ children, params }: { children: React.ReactNode; params: Promise<{ lang: string }> }) {
  const lang = await langFrom(params);
  return (
    <>
      <a className="skip" href="#main">
        {ui[lang].skip}
      </a>
      <Header />
      <main id="main">{children}</main>
      <Footer lang={lang} />
      <EventsFloat />
      <WhatsAppButton />
      <ChatDemo />
      <TrialPopup />
    </>
  );
}
