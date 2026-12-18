"use client";

import Link from "next/link";
import { useState } from "react";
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

  if (sent)
    return (
      <div className="form form--done" role="status">
        <p className="form__done-title">{t.doneTitle}</p>
        <p>{t.doneText}</p>
        <button type="button" className="btn btn--ghost" onClick={() => setSent(false)}>
          {t.again}
        </button>
      </div>
    );

  return (
    <form
      className="form"
      onSubmit={async (e) => {
        e.preventDefault();
        setBusy(true);
        const ok = await submitLead("contact", lang, new FormData(e.currentTarget)).catch(() => false);
        setBusy(false);
        setFailed(!ok);
        if (ok) setSent(true);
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
  );
}
