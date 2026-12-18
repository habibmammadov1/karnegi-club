"use client";

import { useEffect, useRef, useState } from "react";
import { ui } from "@/content";
import { useContent, useLang } from "@/components/LangProvider";
import { submitLead } from "@/lib/leads";
import { PrivacyConsent } from "@/components/ContactForm";

// Sayt açılandan bir müddət sonra yuxarıdan düşən "pulsuz sınaq dərsi" pəncərəsi.
// Bağlanandan və ya göndəriləndən sonra eyni ziyarətdə yenidən açılmır.
// Yoxlamaq üçün ünvana ?sinaq=1 əlavə edin: pəncərə dərhal açılır.
const SEEN_KEY = "karnegi-trial-seen";

function wasSeen() {
  try {
    return sessionStorage.getItem(SEEN_KEY) === "1" || localStorage.getItem(SEEN_KEY) === "sent";
  } catch {
    return false;
  }
}
function remember(value: "1" | "sent") {
  try {
    sessionStorage.setItem(SEEN_KEY, "1");
    if (value === "sent") localStorage.setItem(SEEN_KEY, "sent");
  } catch {}
}

export default function TrialPopup() {
  const lang = useLang();
  const { trial } = useContent();
  const t = ui[lang];
  const [open, setOpen] = useState(false);
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const first = useRef<HTMLInputElement | null>(null);
  const lastFocus = useRef<Element | null>(null);

  useEffect(() => {
    const now = new URLSearchParams(window.location.search).has("sinaq");
    if (!now && wasSeen()) return;
    const t = window.setTimeout(() => {
      lastFocus.current = document.activeElement;
      setOpen(true);
    }, now ? 400 : trial.delayMs);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("keydown", onKey);
    // Düşmə animasiyası bitəndən sonra ilk xanaya fokus
    const t = window.setTimeout(() => first.current?.focus({ preventScroll: true }), 700);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.clearTimeout(t);
    };
  }, [open]);

  function close() {
    remember(sent ? "sent" : "1");
    setOpen(false);
    (lastFocus.current as HTMLElement | null)?.focus?.();
  }

  if (!open) return null;

  return (
    <div className="trial" role="dialog" aria-modal="true" aria-labelledby="trial-title" onClick={close}>
      <div className="trial__card" onClick={(e) => e.stopPropagation()}>
        <span className="trial__rope" aria-hidden="true" />
        <button type="button" className="trial__close" onClick={close} aria-label={t.close}>
          <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
            <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
          </svg>
        </button>

        {sent ? (
          <div className="trial__done" role="status">
            <span className="trial__check" aria-hidden="true">
              <svg viewBox="0 0 24 24" width="30" height="30">
                <path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </span>
            <h2 id="trial-title" className="trial__title">{t.trial.doneTitle}</h2>
            <p className="trial__text">{trial.doneText}</p>
            <button type="button" className="btn btn--blue" onClick={close}>
              {t.close}
            </button>
          </div>
        ) : (
          <>
            <p className="trial__kicker">{trial.kicker}</p>
            <h2 id="trial-title" className="trial__title">
              {trial.title}
            </h2>
            <p className="trial__text">{trial.text}</p>
            <form
              className="trial__form"
              onSubmit={async (e) => {
                e.preventDefault();
                setBusy(true);
                const ok = await submitLead("trial", lang, new FormData(e.currentTarget)).catch(() => false);
                setBusy(false);
                setFailed(!ok);
                if (!ok) return;
                setSent(true);
                remember("sent");
              }}
            >
              <div className="trial__row">
                <label className="field">
                  <span>{t.trial.firstName}</span>
                  <input ref={first} name="firstName" required autoComplete="given-name" />
                </label>
                <label className="field">
                  <span>{t.trial.lastName}</span>
                  <input name="lastName" required autoComplete="family-name" />
                </label>
              </div>
              <label className="field">
                <span>{t.trial.phone}</span>
                <input name="phone" type="tel" required autoComplete="tel" placeholder="+994" pattern="[\d\s\+\(\)\-]{7,}" />
              </label>
              {failed && (
                <p className="form__error" role="alert">
                  {t.form.error}
                </p>
              )}
              <button type="submit" className="btn btn--blue btn--wide" disabled={busy}>
                {trial.button}
              </button>
              <PrivacyConsent />
            </form>
            <p className="trial__fine">{trial.fine}</p>
          </>
        )}
      </div>
    </div>
  );
}
