"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

// Ekrana girəndə yumşaq görünən bloklar.
// Eyni siyahı globals.css-dəki "Hərəkət" bölməsində də var: birini dəyişəndə o birini də dəyişin.
const REVEAL = [
  ".section__head",
  ".programs > li",
  ".rgrid > li",
  ".tband",
  ".hvideo",
  ".logos",
  ".cta",
  ".cards > li",
  ".gallery > li",
  ".egrid > li",
  ".outline > li",
  ".pgrid > div",
  ".about__text",
  ".about__facts",
  ".duo > li",
  ".contacts > li",
  ".map",
  ".apply__text",
  ".form",
  ".trainer__photo",
  ".trainer__body",
  ".empty",
  ".topics",
  ".practice .h2",
  ".ratio",
  ".practice__text",
].join(",");

// Sayılan rəqəmlər (illər, məsələn 2011, sayılmır)
const COUNT = ".facts dd, .tband__nums dd, .about__facts dd, .trainer__nums dd";

function countUp(el: HTMLElement) {
  const final = el.dataset.final ?? el.textContent ?? "";
  el.dataset.final = final;
  const m = final.match(/^(\D*)([\d\s ]+?)(\D*)$/);
  el.classList.add("is-counting");
  if (!m || /^\d{4}$/.test(m[2].trim())) return;

  const target = Number(m[2].replace(/\D/g, ""));
  const spaced = /\s/.test(m[2].trim());
  const format = (n: number) => (spaced ? String(n).replace(/\B(?=(\d{3})+(?!\d))/g, " ") : String(n));
  const start = performance.now();
  const duration = 1700;

  const step = (now: number) => {
    const p = Math.min(1, (now - start) / duration);
    const eased = 1 - Math.pow(1 - p, 3);
    el.textContent = m[1] + format(Math.round(target * eased)) + m[3];
    if (p < 1) requestAnimationFrame(step);
  };
  el.textContent = m[1] + "0" + m[3];
  requestAnimationFrame(step);
}

export default function Motion() {
  const pathname = usePathname();

  // Blokların görünməsi və rəqəmlərin sayılması
  useEffect(() => {
    (window as unknown as { __motion?: boolean }).__motion = true;
    if (!document.documentElement.classList.contains("motion")) return;

    const items = Array.from(document.querySelectorAll<HTMLElement>(REVEAL)).filter((el) => !el.classList.contains("is-in"));
    const counters = Array.from(document.querySelectorAll<HTMLElement>(COUNT)).filter((el) => !el.classList.contains("is-counting"));

    const io = new IntersectionObserver(
      (entries) => {
        // Eyni anda görünən bloklar növbə ilə (pillə-pillə) açılır
        let n = 0;
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const el = entry.target as HTMLElement;
          io.unobserve(el);
          if (el.matches(COUNT)) {
            countUp(el);
            continue;
          }
          const delay = Math.min(n++, 5) * 90;
          el.style.setProperty("--rd", `${delay}ms`);
          el.classList.add("is-in");
          // Animasiya bitəndən sonra blokun öz hover keçidləri işləsin
          window.setTimeout(() => el.classList.add("is-done"), 1000 + delay);
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.12 },
    );
    items.forEach((el) => io.observe(el));
    counters.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [pathname]);

  // Header: scroll zamanı kiçilir, altındakı zolaq oxunma faizini göstərir; hero şəkli yavaş hərəkət edir
  useEffect(() => {
    const header = document.querySelector<HTMLElement>(".header");
    const visual = document.querySelector<HTMLElement>(".hero__visual");
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)");
    const wide = window.matchMedia("(min-width: 1021px)");
    let frame = 0;

    const update = () => {
      frame = 0;
      const y = window.scrollY;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      header?.style.setProperty("--progress", String(max > 0 ? Math.min(1, y / max) : 0));
      header?.classList.toggle("is-scrolled", y > 40);
      if (visual) {
        const on = wide.matches && !calm.matches && y < window.innerHeight * 1.2;
        visual.style.transform = on ? `translate3d(0, ${(y * 0.07).toFixed(1)}px, 0)` : "";
      }
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [pathname]);

  return null;
}
