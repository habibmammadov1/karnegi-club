"use client";

import Link from "next/link";
import { useEffect } from "react";
import { useLang } from "@/components/LangProvider";
import { lp } from "@/i18n";

// Səhifədə gözlənilməz xəta olanda: header və footer yerində qalır, ziyarətçi yenidən cəhd edə bilir.
// Xətanın özü serverin loqunda (Vercel → Logs) "digest" kodu ilə görünür.
const text = {
  az: { title: "Nəsə alınmadı", text: "Səhifəni açarkən xəta baş verdi. Bir az sonra yenidən cəhd edin.", retry: "Yenidən cəhd et", home: "Ana səhifə" },
  ru: { title: "Что-то пошло не так", text: "При открытии страницы произошла ошибка. Попробуйте ещё раз чуть позже.", retry: "Попробовать снова", home: "На главную" },
};

export default function SiteError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const lang = useLang();
  const t = text[lang];
  useEffect(() => console.error(error), [error]);
  return (
    <section className="wrap phero section--last">
      <h1 className="phero__title">{t.title}</h1>
      <p className="phero__lead">{t.text}</p>
      <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
        <button type="button" className="btn btn--blue" onClick={reset}>
          {t.retry}
        </button>
        <Link href={lp(lang, "/")} className="btn btn--ghost">
          {t.home}
        </Link>
      </div>
      {error.digest && <p style={{ marginTop: 18, fontSize: 13, opacity: 0.5 }}>Kod: {error.digest}</p>}
    </section>
  );
}
