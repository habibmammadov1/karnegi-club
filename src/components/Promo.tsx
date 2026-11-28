"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { promo } from "@/content/site";

// Story-lərdən sonra görünən endirim banneri. Bitmə tarixindən sonra özü gizlənir.
export default function Promo() {
  const [expired, setExpired] = useState(false);

  useEffect(() => {
    setExpired(Date.now() > new Date(promo.endsAt).getTime());
  }, []);

  if (expired) return null;

  return (
    <section className="wrap promo-wrap" aria-label="Endirim">
      <div className="promo">
        <div className="promo__main">
          <p className="promo__kicker">{promo.kicker}</p>
          <p className="promo__big" aria-hidden="true">
            {promo.percent}
            <span>endirim</span>
          </p>
          <div className="promo__copy">
            <h2 className="promo__title">{promo.title}</h2>
            <p className="promo__text">{promo.text}</p>
            <div className="promo__actions">
              <Link href={promo.primary.href} className="promo__btn">
                {promo.primary.label}
              </Link>
              <Link href={promo.secondary.href} className="promo__btn promo__btn--ghost">
                {promo.secondary.label}
              </Link>
            </div>
          </div>
        </div>
        {/* Aşağıdakı axan zolaq: siyahı iki dəfə göstərilir ki, hərəkət fasiləsiz olsun */}
        <div className="promo__ticker" aria-hidden="true">
          <div className="promo__track">
            {[0, 1].map((copy) => (
              <span key={copy}>
                {Array.from({ length: 4 }).flatMap((_, i) =>
                  promo.ticker.map((t, j) => (
                    <span key={`${i}-${j}`} className="promo__tick">
                      {t.text} <b>{t.accent}</b>
                      <i>•</i>
                    </span>
                  )),
                )}
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
