"use client";

import { useEffect, useRef, useState } from "react";
import { programs, promo, site } from "@/content/site";

// DEMO: süni intellekt köməkçisinin görünüşü. Cavablar hələlik açar sözlərə görə hazır mətnlərdir,
// heç bir xidmətə qoşulmayıb.

type Msg = { from: "bot" | "user"; text: string; link?: { label: string; href: string } };

const QUICK = ["Hansı təlimlər var?", "Qiymət nə qədərdir?", "Endirim var?", "Ünvan haradadır?"];

function reply(q: string): Msg {
  const t = q.toLocaleLowerCase("az");
  const has = (...w: string[]) => w.some((x) => t.includes(x));

  if (has("endirim", "kampaniya", "aksiya"))
    return { from: "bot", text: `${promo.title}. ${promo.text}`, link: { label: "Endirimlə yazıl", href: promo.primary.href } };
  if (has("qiymət", "neçəyə", "pul", "ödəniş", "dəyər"))
    return {
      from: "bot",
      text: `Qiymət təlimə və formata (qrup, fərdi, korporativ) görə dəyişir. Hazırda ${promo.title.toLocaleLowerCase("az")}. Dəqiq məbləği komandamız sizə zəng edib deyəcək.`,
      link: { label: "Müraciət et", href: "/elaqe#muraciet" },
    };
  if (has("ünvan", "harada", "yer", "ofis"))
    return { from: "bot", text: `Ofisimiz: ${site.address}.`, link: { label: "Xəritədə bax", href: "/elaqe" } };
  if (has("telefon", "nömrə", "zəng", "əlaqə", "whatsapp"))
    return { from: "bot", text: `Bizə ${site.phones[0]} nömrəsi ilə zəng edə və ya WhatsApp-da yaza bilərsiniz.` };
  if (has("korporativ", "şirkət", "komanda", "işçi"))
    return {
      from: "bot",
      text: "Şirkətlər üçün ünsiyyət, təqdimat, satış və motivasiya təlimləri keçiririk. Proqramı komandanızın ehtiyacına görə qururuq.",
      link: { label: "Korporativ təlimlər", href: "/korporativ" },
    };
  if (has("natiq", "çıxış", "həyəcan", "qorx", "danış"))
    return {
      from: "bot",
      text: `“Xarizmatik Natiq” məhz bunun üçündür: ${programs[0].duration ?? ""}, 80% təcrübə. Auditoriya qarşısında həyəcanı idarə etməyi və inamla danışmağı öyrənirsiniz.`,
      link: { label: "Təlim haqqında", href: `/telimler/${programs[0].slug}` },
    };
  if (has("təlim", "kurs", "proqram", "treninq"))
    return {
      from: "bot",
      text: `Açıq təlimlərimiz: ${programs.map((p) => p.title).join(", ")}. Hansı sizə maraqlıdır?`,
      link: { label: "Bütün təlimlər", href: "/telimler" },
    };
  if (has("salam", "hello", "hi"))
    return { from: "bot", text: "Salam! Təlimlər, qiymətlər və ya qeydiyyat barədə nə bilmək istərdiniz?" };

  return {
    from: "bot",
    text: "Bu sualı komandamıza ötürə bilərəm. Tez cavab üçün WhatsApp-da yazın və ya müraciət formunu doldurun.",
    link: { label: "Müraciət et", href: "/elaqe#muraciet" },
  };
}

export default function ChatDemo() {
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([
    { from: "bot", text: "Salam! Mən Karnegi Klubun köməkçisiyəm. Təlimlər, qiymətlər və qeydiyyat barədə sual verə bilərsiniz." },
  ]);
  const [typing, setTyping] = useState(false);
  const [text, setText] = useState("");
  const list = useRef<HTMLDivElement | null>(null);
  const input = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    list.current?.scrollTo({ top: list.current.scrollHeight, behavior: "smooth" });
  }, [msgs, typing]);

  useEffect(() => {
    if (!open) return;
    input.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const send = (q: string) => {
    const v = q.trim();
    if (!v || typing) return;
    setMsgs((m) => [...m, { from: "user", text: v }]);
    setText("");
    setTyping(true);
    window.setTimeout(() => {
      setMsgs((m) => [...m, reply(v)]);
      setTyping(false);
    }, 900);
  };

  return (
    <>
      <button
        type="button"
        className={`chat-launch${open ? " is-open" : ""}`}
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        aria-controls="chat-panel"
        aria-label={open ? "Köməkçini bağla" : "Köməkçi ilə danış"}
      >
        <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
          {open ? (
            <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
          ) : (
            <path
              d="M12 3c5 0 9 3.4 9 7.6 0 4.2-4 7.6-9 7.6-1 0-2-.1-2.9-.4L4.5 20l1-3.6C4 15 3 12.9 3 10.6 3 6.4 7 3 12 3z"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinejoin="round"
            />
          )}
        </svg>
        {!open && <span className="chat-launch__badge">AI</span>}
      </button>

      {open && (
        <div id="chat-panel" className="chat" role="dialog" aria-label="Karnegi köməkçisi">
          <div className="chat__head">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/icon.png" alt="" width={40} height={40} />
            <div>
              <p className="chat__name">
                Karnegi köməkçisi <span>Demo</span>
              </p>
              <p className="chat__status">Onlayn · adətən dərhal cavab verir</p>
            </div>
          </div>

          <div ref={list} className="chat__list" aria-live="polite">
            {msgs.map((m, i) => (
              <div key={i} className={`chat__msg chat__msg--${m.from}`}>
                <p>{m.text}</p>
                {m.link && (
                  <a href={m.link.href} className="chat__link">
                    {m.link.label} →
                  </a>
                )}
              </div>
            ))}
            {typing && (
              <div className="chat__msg chat__msg--bot chat__typing" aria-label="Yazır">
                <span />
                <span />
                <span />
              </div>
            )}
          </div>

          {msgs.length < 3 && (
            <div className="chat__quick">
              {QUICK.map((q) => (
                <button key={q} type="button" onClick={() => send(q)}>
                  {q}
                </button>
              ))}
            </div>
          )}

          <form
            className="chat__form"
            onSubmit={(e) => {
              e.preventDefault();
              send(text);
            }}
          >
            <input ref={input} value={text} onChange={(e) => setText(e.target.value)} placeholder="Sualınızı yazın…" aria-label="Sualınız" />
            <button type="submit" aria-label="Göndər" disabled={!text.trim() || typing}>
              <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
                <path d="M4 12l16-8-6 16-2.5-6.5L4 12z" fill="currentColor" />
              </svg>
            </button>
          </form>
          <p className="chat__note">Demo versiya: cavablar nümunədir.</p>
        </div>
      )}
    </>
  );
}
