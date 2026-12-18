"use client";

import { useState } from "react";
import { useLang } from "@/components/LangProvider";

// Google Maps xəritəsi yalnız düyməyə basanda yüklənir: o vaxta qədər Google cookie qoymur
// və səhifə daha tez açılır.
const text = {
  az: { show: "Xəritəni göstər", note: "Google Maps yüklənəcək" },
  ru: { show: "Показать карту", note: "Загрузится Google Maps" },
};

export default function MapEmbed({ src, title }: { src: string; title: string }) {
  const lang = useLang();
  const [on, setOn] = useState(false);
  if (on) return <iframe className="map" title={title} src={src} referrerPolicy="no-referrer-when-downgrade" />;
  return (
    <div className="map map--off">
      <button type="button" className="btn btn--blue" onClick={() => setOn(true)}>
        <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
          <path d="M12 21s-7-6.1-7-11.5a7 7 0 0 1 14 0C19 14.9 12 21 12 21z" fill="none" stroke="currentColor" strokeWidth="2" />
          <circle cx="12" cy="9.5" r="2.5" fill="none" stroke="currentColor" strokeWidth="2" />
        </svg>
        {text[lang].show}
      </button>
      <small>{text[lang].note}</small>
    </div>
  );
}
