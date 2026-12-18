"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ui } from "@/content";
import { useContent, useLang } from "@/components/LangProvider";
import { submitLead } from "@/lib/leads";
import { lp } from "@/i18n";

// Formaların altındakı "göndərməklə məxfilik siyasəti ilə razılaşırsınız" sətri
export function PrivacyConsent() {
  const lang = useLang();
  const t = ui[lang].privacy;
  return (
    <p className="form__consent">
      {t.consent}{" "}
      <Link href={lp(lang, "/mexfilik")} target="_blank">
        {t.consentLink}
      </Link>
      .
    </p>
  );
}

export default function ContactForm() {
  const lang = useLang();
  const { programs } = useContent();
  const t = ui[lang].form;
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  return (
    <>
      {sent && <DonePopup title={t.doneTitle} text={t.doneText} onClose={() => setSent(false)} />}
      <form
        className="form"
        onSubmit={async (e) => {
          e.preventDefault();
          const form = e.currentTarget;
          setBusy(true);
          const ok = await submitLead("contact", lang, new FormData(form)).catch(() => false);
          setBusy(false);
          setFailed(!ok);
          if (ok) {
            form.reset();
            setSent(true);
          }
        }}
      >
        <label className="field">
          <span>{t.name}</span>
          <input name="name" required autoComplete="name" />
        </label>
        <label className="field">
          <span>{t.phone}</span>
          <input name="phone" type="tel" required autoComplete="tel" placeholder="+994" />
        </label>
        <label className="field">
          <span>{t.program}</span>
          <select name="program" defaultValue="">
            <option value="" disabled>
              {t.choose}
            </option>
            {programs.map((p) => (
              <option key={p.slug} value={p.slug}>
                {p.title}
              </option>
            ))}
            <option value="korporativ">{t.corporate}</option>
          </select>
        </label>
        {failed && (
          <p className="form__error" role="alert">
            {t.error}
          </p>
        )}
        <button type="submit" className="btn btn--blue btn--wide" disabled={busy}>
          {t.submit}
        </button>
        <PrivacyConsent />
      </form>
    </>
  );
}

// Göndərildikdən sonra açılan pəncərə (sınaq dərsi pəncərəsinin üslubunda)
function DonePopup({ title, text, onClose }: { title: string; text: string; onClose: () => void }) {
  const lang = useLang();
  const btn = useRef<HTMLButtonElement | null>(null);
  useEffect(() => {
    const back = document.activeElement as HTMLElement | null;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    btn.current?.focus({ preventScroll: true });
    return () => {
      window.removeEventListener("keydown", onKey);
      back?.focus?.({ preventScroll: true });
    };
  }, [onClose]);
  return (
    <div className="trial" role="dialog" aria-modal="true" aria-labelledby="done-title" onClick={onClose}>
      <div className="trial__card" onClick={(e) => e.stopPropagation()}>
        <div className="trial__done" role="status">
          <span className="trial__check" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="30" height="30">
              <path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </span>
          <h2 id="done-title" className="trial__title">
            {title}
          </h2>
          <p className="trial__text">{text}</p>
          <button ref={btn} type="button" className="btn btn--blue" onClick={onClose}>
            {ui[lang].close}
          </button>
        </div>
      </div>
    </div>
  );
}
