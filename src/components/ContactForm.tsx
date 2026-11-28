"use client";

import { useState } from "react";
import { getContent, ui } from "@/content";
import { useLang } from "@/components/LangProvider";

export default function ContactForm() {
  const lang = useLang();
  const { programs } = getContent(lang);
  const t = ui[lang].form;
  const [sent, setSent] = useState(false);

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
      onSubmit={(e) => {
        e.preventDefault();
        // Statik versiya: müraciətlər hələ heç yerə göndərilmir (PostgreSQL mərhələsində qoşulacaq)
        setSent(true);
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
      <button type="submit" className="btn btn--blue btn--wide">
        {t.submit}
      </button>
    </form>
  );
}
