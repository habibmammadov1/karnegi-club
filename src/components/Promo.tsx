"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ui } from "@/content";
import { useContent, useLang } from "@/components/LangProvider";
import { lp } from "@/i18n";

function useExpired(endsAt: string) {
  const [expired, setExpired] = useState(false);
  useEffect(() => {
    setExpired(Date.now() > new Date(endsAt).getTime());
  }, [endsAt]);
  return expired;
}

// Yuxarı solda çıxan endirim lenti. Vuranda ana səhifədəki bannerə aparır.
export function PromoRibbon() {
  const lang = useLang();
  const { promo } = useContent();
  if (useExpired(promo.endsAt)) return null;
  return (
    <Link href={`${lp(lang, "/")}#endirim`} className="promo-ribbon" aria-label={promo.title}>
      <b>{promo.percent}</b> {ui[lang].promo.word}
    </Link>
  );
}

// Story-lərdən sonra görünən endirim banneri. Bitmə tarixindən sonra özü gizlənir.
export default function Promo() {
  const lang = useLang();
  const { promo } = useContent();
  const t = ui[lang].promo;

  const expired = useExpired(promo.endsAt);

  // Lentdən başqa səhifədən gələndə (/#endirim) Next.js bannerə sürüşdürmür
  useEffect(() => {
    if (location.hash === "#endirim") document.getElementById("endirim")?.scrollIntoView({ behavior: "smooth" });
  }, []);

  if (expired) return null;

  return (
    <section className="wrap promo-wrap" id="endirim" aria-label={t.aria}>
      <div className="promo">
        <div className="promo__main">
          <p className="promo__kicker">{promo.kicker}</p>
          <p className="promo__big" aria-hidden="true">
            {promo.percent}
            <span>{t.word}</span>
          </p>
          <div className="promo__copy">
            <h2 className="promo__title">{promo.title}</h2>
            <p className="promo__text">{promo.text}</p>
            <div className="promo__actions">
              <Link href={lp(lang, promo.primary.href)} className="promo__btn">
                {promo.primary.label}
              </Link>
              <Link href={lp(lang, promo.secondary.href)} className="promo__btn promo__btn--ghost">
                {promo.secondary.label}
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
