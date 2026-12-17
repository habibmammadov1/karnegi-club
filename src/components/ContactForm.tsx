"use client";

import { useState } from "react";
import { ui } from "@/content";
import { useContent, useLang } from "@/components/LangProvider";
import { submitLead } from "@/lib/leads";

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
    </form>
  );
}
