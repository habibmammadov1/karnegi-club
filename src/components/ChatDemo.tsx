"use client";

import { useEffect, useRef, useState } from "react";
import type { Content } from "@/content";
import { useContent, useLang } from "@/components/LangProvider";
import { lp, type Lang } from "@/i18n";

// DEMO: süni intellekt köməkçisinin görünüşü. Cavablar hələlik açar sözlərə görə hazır mətnlərdir,
// heç bir xidmətə qoşulmayıb.

type Msg = { from: "bot" | "user"; text: string; link?: { label: string; href: string } };

const TEXT = {
  az: {
    hello: "Salam! Mən Karnegi Klubun köməkçisiyəm. Təlimlər, qiymətlər və qeydiyyat barədə sual verə bilərsiniz.",
    quick: ["Hansı təlimlər var?", "Qiymət nə qədərdir?", "Endirim var?", "Ünvan haradadır?"],
    open: "Köməkçi ilə danış",
    close: "Köməkçini bağla",
    name: "Karnegi köməkçisi",
    status: "Onlayn · adətən dərhal cavab verir",
    typing: "Yazır",
    placeholder: "Sualınızı yazın…",
    input: "Sualınız",
    send: "Göndər",
    note: "Demo versiya: cavablar nümunədir.",
  },
  ru: {
    hello: "Здравствуйте! Я помощник Karnegi Klub. Спросите меня о тренингах, ценах и записи.",
    quick: ["Какие есть тренинги?", "Сколько стоит?", "Есть скидка?", "Где вы находитесь?"],
    open: "Написать помощнику",
    close: "Закрыть помощника",
    name: "Помощник Karnegi",
    status: "Онлайн · обычно отвечает сразу",
    typing: "Печатает",
    placeholder: "Напишите вопрос…",
    input: "Ваш вопрос",
    send: "Отправить",
    note: "Демо-версия: ответы приведены для примера.",
  },
};

type Rule = { keys: string[]; answer: (c: Content, lang: Lang) => Omit<Msg, "from"> };

// Açar sözlər hər iki dildə yoxlanır: istifadəçi rus səhifəsində azərbaycanca yazsa da cavab alır
const RULES: Record<Lang, Rule[]> = {
  az: [
    { keys: ["endirim", "kampaniya", "aksiya", "скидк", "акци"], answer: (c, l) => ({ text: `${c.promo.title}. ${c.promo.text}`, link: { label: c.promo.primary.label, href: lp(l, c.promo.primary.href) } }) },
    { keys: ["qiymət", "neçəyə", "pul", "ödəniş", "dəyər", "цен", "стоим", "сколько"], answer: (c, l) => ({ text: `Qiymət təlimə və formata (qrup, fərdi, korporativ) görə dəyişir. Hazırda ${c.promo.title.toLocaleLowerCase("az")}. Dəqiq məbləği komandamız sizə zəng edib deyəcək.`, link: { label: "Müraciət et", href: lp(l, "/elaqe#muraciet") } }) },
    { keys: ["ünvan", "harada", "yer", "ofis", "адрес", "где"], answer: (c, l) => ({ text: `Ofisimiz: ${c.site.address}.`, link: { label: "Xəritədə bax", href: lp(l, "/elaqe") } }) },
    { keys: ["telefon", "nömrə", "zəng", "əlaqə", "whatsapp", "номер", "звон"], answer: (c) => ({ text: `Bizə ${c.site.phones[0]} nömrəsi ilə zəng edə və ya WhatsApp-da yaza bilərsiniz.` }) },
    { keys: ["korporativ", "şirkət", "komanda", "işçi", "корпорат", "компани"], answer: (_c, l) => ({ text: "Şirkətlər üçün ünsiyyət, təqdimat, satış və motivasiya təlimləri keçiririk. Proqramı komandanızın ehtiyacına görə qururuq.", link: { label: "Korporativ təlimlər", href: lp(l, "/korporativ") } }) },
    { keys: ["natiq", "çıxış", "həyəcan", "qorx", "danış", "оратор", "выступ"], answer: (c, l) => ({ text: `“${c.programs[0].title}” məhz bunun üçündür: ${c.programs[0].duration ?? ""}, 80% təcrübə. Auditoriya qarşısında həyəcanı idarə etməyi və inamla danışmağı öyrənirsiniz.`, link: { label: "Təlim haqqında", href: lp(l, `/telimler/${c.programs[0].slug}`) } }) },
    { keys: ["təlim", "kurs", "proqram", "treninq", "тренинг", "курс"], answer: (c, l) => ({ text: `Açıq təlimlərimiz: ${c.programs.map((p) => p.title).join(", ")}. Hansı sizə maraqlıdır?`, link: { label: "Bütün təlimlər", href: lp(l, "/telimler") } }) },
    { keys: ["salam", "hello", "hi", "привет", "здравств"], answer: () => ({ text: "Salam! Təlimlər, qiymətlər və ya qeydiyyat barədə nə bilmək istərdiniz?" }) },
  ],
  ru: [
    { keys: ["скидк", "акци", "endirim", "kampaniya"], answer: (c, l) => ({ text: `${c.promo.title}. ${c.promo.text}`, link: { label: c.promo.primary.label, href: lp(l, c.promo.primary.href) } }) },
    { keys: ["цен", "стоим", "сколько", "оплат", "qiymət", "neçəyə"], answer: (c, l) => ({ text: `Стоимость зависит от тренинга и формата (группа, индивидуально, корпоративно). Сейчас действует ${c.promo.title.toLocaleLowerCase("ru")}. Точную сумму вам сообщит наша команда по телефону.`, link: { label: "Оставить заявку", href: lp(l, "/elaqe#muraciet") } }) },
    { keys: ["адрес", "где", "офис", "наход", "ünvan", "harada"], answer: (c, l) => ({ text: `Наш офис: ${c.site.address}.`, link: { label: "Посмотреть на карте", href: lp(l, "/elaqe") } }) },
    { keys: ["телефон", "номер", "звон", "связ", "whatsapp", "telefon", "nömrə"], answer: (c) => ({ text: `Позвоните нам по номеру ${c.site.phones[0]} или напишите в WhatsApp.` }) },
    { keys: ["корпорат", "компани", "команд", "сотрудник", "korporativ", "şirkət"], answer: (_c, l) => ({ text: "Проводим для компаний тренинги общения, презентации, продаж и мотивации. Программу строим под задачи вашей команды.", link: { label: "Корпоративные тренинги", href: lp(l, "/korporativ") } }) },
    { keys: ["оратор", "выступ", "волн", "страх", "говор", "natiq", "çıxış"], answer: (c, l) => ({ text: `«${c.programs[0].title}» создан именно для этого: ${c.programs[0].duration ?? ""}, 80% практики. Вы научитесь управлять волнением и уверенно говорить перед аудиторией.`, link: { label: "О тренинге", href: lp(l, `/telimler/${c.programs[0].slug}`) } }) },
    { keys: ["тренинг", "курс", "программ", "обучен", "təlim", "kurs"], answer: (c, l) => ({ text: `Наши открытые тренинги: ${c.programs.map((p) => p.title).join(", ")}. Какой вас интересует?`, link: { label: "Все тренинги", href: lp(l, "/telimler") } }) },
    { keys: ["привет", "здравств", "добрый", "salam", "hello", "hi"], answer: () => ({ text: "Здравствуйте! Что вы хотели бы узнать о тренингах, ценах или записи?" }) },
  ],
};

const FALLBACK: Record<Lang, (l: Lang) => Omit<Msg, "from">> = {
  az: (l) => ({ text: "Bu sualı komandamıza ötürə bilərəm. Tez cavab üçün WhatsApp-da yazın və ya müraciət formunu doldurun.", link: { label: "Müraciət et", href: lp(l, "/elaqe#muraciet") } }),
  ru: (l) => ({ text: "Я могу передать этот вопрос нашей команде. Для быстрого ответа напишите в WhatsApp или заполните форму заявки.", link: { label: "Оставить заявку", href: lp(l, "/elaqe#muraciet") } }),
};

function reply(q: string, lang: Lang, c: Content): Msg {
  const t = q.toLocaleLowerCase(lang);
  const rule = RULES[lang].find((r) => r.keys.some((k) => t.includes(k)));
  return { from: "bot", ...(rule ? rule.answer(c, lang) : FALLBACK[lang](lang)) };
}

export default function ChatDemo() {
  const lang = useLang();
  const content = useContent();
  const tx = TEXT[lang];
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([{ from: "bot", text: tx.hello }]);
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
      setMsgs((m) => [...m, reply(v, lang, content)]);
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
        aria-label={open ? tx.close : tx.open}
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
        <div id="chat-panel" className="chat" role="dialog" aria-label={tx.name}>
          <div className="chat__head">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/icon.png" alt="" width={40} height={40} />
            <div>
              <p className="chat__name">
                {tx.name} <span>Demo</span>
              </p>
              <p className="chat__status">{tx.status}</p>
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
              <div className="chat__msg chat__msg--bot chat__typing" aria-label={tx.typing}>
                <span />
                <span />
                <span />
              </div>
            )}
          </div>

          {msgs.length < 3 && (
            <div className="chat__quick">
              {tx.quick.map((q) => (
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
            <input ref={input} value={text} onChange={(e) => setText(e.target.value)} placeholder={tx.placeholder} aria-label={tx.input} />
            <button type="submit" aria-label={tx.send} disabled={!text.trim() || typing}>
              <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
                <path d="M4 12l16-8-6 16-2.5-6.5L4 12z" fill="currentColor" />
              </svg>
            </button>
          </form>
          <p className="chat__note">{tx.note}</p>
        </div>
      )}
    </>
  );
}
