"use client";

import { useEffect, useRef, useState } from "react";
import type { Content } from "@/content";
import { useContent, useLang } from "@/components/LangProvider";
import { lp, type Lang } from "@/i18n";
import { askAssistant } from "@/lib/assistant";
import { submitLead } from "@/lib/leads";

// Çat köməkçisi. Cavabları Gemini yazır (src/lib/assistant.ts); açar yoxdursa, limit dolubsa və ya
// xəta olsa, aşağıdakı açar-söz cavabları işləyir. Qeydiyyat/qiymət istəyəndə ad və telefon
// soruşulur və müraciət birbaşa bazaya yazılır (Gemini-yə getmir).

type Msg = { from: "bot" | "user"; text: string; link?: { label: string; href: string }; call?: boolean };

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
    note: "Cavabları süni intellekt yazır və səhv ola bilər. Suallar Google Gemini ilə emal olunur.",
    askName: "Komandamız sizə zəng edib ətraflı məlumat versin. Adınızı yazın, zəhmət olmasa.",
    askPhone: "Telefon nömrənizi yazın (məsələn, +994 50 123 45 67).",
    badPhone: "Nömrə düzgün görünmür. Yenidən yazın, zəhmət olmasa.",
    thanks: "Təşəkkür edirik! Müraciətiniz qəbul edildi, tezliklə zəng edəcəyik.",
    failed: "Müraciəti göndərmək alınmadı. Bizə birbaşa zəng edin və ya WhatsApp-da yazın.",
    namePh: "Adınız…",
    phonePh: "Telefon nömrəniz…",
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
    note: "Ответы пишет искусственный интеллект, возможны ошибки. Вопросы обрабатываются Google Gemini.",
    askName: "Наша команда перезвонит и всё подробно расскажет. Напишите, пожалуйста, ваше имя.",
    askPhone: "Напишите номер телефона (например, +994 50 123 45 67).",
    badPhone: "Номер выглядит неверно. Напишите ещё раз, пожалуйста.",
    thanks: "Спасибо! Заявка принята, мы скоро позвоним.",
    failed: "Не удалось отправить заявку. Позвоните нам или напишите в WhatsApp.",
    namePh: "Ваше имя…",
    phonePh: "Ваш номер…",
  },
};

type Rule = { keys: string[]; answer: (c: Content, lang: Lang) => Omit<Msg, "from"> };

// Açar sözlər hər iki dildə yoxlanır: istifadəçi rus səhifəsində azərbaycanca yazsa da cavab alır
const RULES: Record<Lang, Rule[]> = {
  az: [
    { keys: ["endirim", "kampaniya", "aksiya", "скидк", "акци"], answer: (c, l) => ({ text: `${c.promo.title}. ${c.promo.text}`, link: { label: c.promo.primary.label, href: lp(l, c.promo.primary.href) } }) },
    { keys: ["qiymət", "neçəyə", "pul", "ödəniş", "dəyər", "цен", "стоим", "сколько"], answer: (c, l) => ({ text: `Qiymət təlimə və formata (qrup, fərdi, korporativ) görə dəyişir. Hazırda ${c.promo.title.toLocaleLowerCase("az")}. Dəqiq məbləği komandamız sizə zəng edib deyəcək.`, call: true }) },
    { keys: ["qeydiyyat", "yazıl", "zəng edin", "zəng sifariş", "запис", "перезвон"], answer: () => ({ text: "Məmnuniyyətlə!", call: true }) },
    { keys: ["ünvan", "harada", "yer", "ofis", "адрес", "где"], answer: (c, l) => ({ text: `Ofisimiz: ${c.site.address}.`, link: { label: "Xəritədə bax", href: lp(l, "/elaqe") } }) },
    { keys: ["telefon", "nömrə", "zəng", "əlaqə", "whatsapp", "номер", "звон"], answer: (c) => ({ text: `Bizə ${c.site.phones[0]} nömrəsi ilə zəng edə və ya WhatsApp-da yaza bilərsiniz.` }) },
    { keys: ["korporativ", "şirkət", "komanda", "işçi", "корпорат", "компани"], answer: (_c, l) => ({ text: "Şirkətlər üçün ünsiyyət, təqdimat, satış və motivasiya təlimləri keçiririk. Proqramı komandanızın ehtiyacına görə qururuq.", link: { label: "Korporativ təlimlər", href: lp(l, "/korporativ") } }) },
    { keys: ["natiq", "çıxış", "həyəcan", "qorx", "danış", "оратор", "выступ"], answer: (c, l) => ({ text: `“${c.programs[0].title}” məhz bunun üçündür: ${c.programs[0].duration ?? ""}, 80% təcrübə. Auditoriya qarşısında həyəcanı idarə etməyi və inamla danışmağı öyrənirsiniz.`, link: { label: "Təlim haqqında", href: lp(l, `/telimler/${c.programs[0].slug}`) } }) },
    { keys: ["təlim", "kurs", "proqram", "treninq", "тренинг", "курс"], answer: (c, l) => ({ text: `Açıq təlimlərimiz: ${c.programs.map((p) => p.title).join(", ")}. Hansı sizə maraqlıdır?`, link: { label: "Bütün təlimlər", href: lp(l, "/telimler") } }) },
    { keys: ["salam", "hello", "hi", "привет", "здравств"], answer: () => ({ text: "Salam! Təlimlər, qiymətlər və ya qeydiyyat barədə nə bilmək istərdiniz?" }) },
  ],
  ru: [
    { keys: ["скидк", "акци", "endirim", "kampaniya"], answer: (c, l) => ({ text: `${c.promo.title}. ${c.promo.text}`, link: { label: c.promo.primary.label, href: lp(l, c.promo.primary.href) } }) },
    { keys: ["цен", "стоим", "сколько", "оплат", "qiymət", "neçəyə"], answer: (c, l) => ({ text: `Стоимость зависит от тренинга и формата (группа, индивидуально, корпоративно). Сейчас действует ${c.promo.title.toLocaleLowerCase("ru")}. Точную сумму вам сообщит наша команда по телефону.`, call: true }) },
    { keys: ["запис", "перезвон", "позвон", "qeydiyyat", "yazıl"], answer: () => ({ text: "С удовольствием!", call: true }) },
    { keys: ["адрес", "где", "офис", "наход", "ünvan", "harada"], answer: (c, l) => ({ text: `Наш офис: ${c.site.address}.`, link: { label: "Посмотреть на карте", href: lp(l, "/elaqe") } }) },
    { keys: ["телефон", "номер", "звон", "связ", "whatsapp", "telefon", "nömrə"], answer: (c) => ({ text: `Позвоните нам по номеру ${c.site.phones[0]} или напишите в WhatsApp.` }) },
    { keys: ["корпорат", "компани", "команд", "сотрудник", "korporativ", "şirkət"], answer: (_c, l) => ({ text: "Проводим для компаний тренинги общения, презентации, продаж и мотивации. Программу строим под задачи вашей команды.", link: { label: "Корпоративные тренинги", href: lp(l, "/korporativ") } }) },
    { keys: ["оратор", "выступ", "волн", "страх", "говор", "natiq", "çıxış"], answer: (c, l) => ({ text: `«${c.programs[0].title}» создан именно для этого: ${c.programs[0].duration ?? ""}, 80% практики. Вы научитесь управлять волнением и уверенно говорить перед аудиторией.`, link: { label: "О тренинге", href: lp(l, `/telimler/${c.programs[0].slug}`) } }) },
    { keys: ["тренинг", "курс", "программ", "обучен", "təlim", "kurs"], answer: (c, l) => ({ text: `Наши открытые тренинги: ${c.programs.map((p) => p.title).join(", ")}. Какой вас интересует?`, link: { label: "Все тренинги", href: lp(l, "/telimler") } }) },
    { keys: ["привет", "здравств", "добрый", "salam", "hello", "hi"], answer: () => ({ text: "Здравствуйте! Что вы хотели бы узнать о тренингах, ценах или записи?" }) },
  ],
};

const FALLBACK: Record<Lang, (l: Lang) => Omit<Msg, "from">> = {
  az: () => ({ text: "Bu sualı komandamıza ötürə bilərəm.", call: true }),
  ru: () => ({ text: "Я могу передать этот вопрос нашей команде.", call: true }),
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
  // Zəng sifarişi: əvvəl ad, sonra telefon soruşulur
  const [step, setStep] = useState<"name" | "phone" | null>(null);
  const [leadName, setLeadName] = useState("");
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

  const bot = (m: Omit<Msg, "from">) => {
    setMsgs((all) => [...all, { from: "bot", ...m }, ...(m.call ? [{ from: "bot" as const, text: tx.askName }] : [])]);
    if (m.call) setStep("name");
  };

  const send = async (q: string) => {
    const v = q.trim();
    if (!v || typing) return;
    const history = [...msgs, { from: "user" as const, text: v }];
    setMsgs(history);
    setText("");

    if (step === "name") {
      setLeadName(v.slice(0, 120));
      setStep("phone");
      bot({ text: tx.askPhone });
      return;
    }
    if (step === "phone") {
      if (v.replace(/\D/g, "").length < 7) return bot({ text: tx.badPhone });
      setTyping(true);
      const form = new FormData();
      form.set("name", leadName);
      form.set("phone", v);
      const ok = await submitLead("chat", lang, form).catch(() => false);
      setTyping(false);
      setStep(null);
      return bot({ text: ok ? tx.thanks : tx.failed });
    }

    setTyping(true);
    const ai = await askAssistant(lang, history.map(({ from, text }) => ({ from, text }))).catch(() => null);
    setTyping(false);
    if (!ai) return bot(reply(v, lang, content));
    const call = ai.includes("[ZENG]");
    bot({ text: ai.replace(/\s*\[ZENG\]\s*/g, " ").trim(), call });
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
        <span className="chat-launch__core">
          <svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true">
            {open ? (
              <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
            ) : (
              <>
                <path
                  d="M12 3c5 0 9 3.4 9 7.6 0 4.2-4 7.6-9 7.6-1 0-2-.1-2.9-.4L4.5 20l1-3.6C4 15 3 12.9 3 10.6 3 6.4 7 3 12 3z"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinejoin="round"
                />
                <path className="chat-launch__spark" d="M12 6.2l1.15 3.1 3.1 1.15-3.1 1.15L12 14.7l-1.15-3.1-3.1-1.15 3.1-1.15z" fill="currentColor" />
                <path className="chat-launch__spark chat-launch__spark--sm" d="M16.6 5.4l.45 1 1 .45-1 .45-.45 1-.45-1-1-.45 1-.45z" fill="currentColor" />
              </>
            )}
          </svg>
        </span>
        {!open && <span className="chat-launch__badge">AI</span>}
      </button>

      {open && (
        <div id="chat-panel" className="chat" role="dialog" aria-label={tx.name}>
          <div className="chat__head">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/icon.png" alt="" width={40} height={40} />
            <div>
              <p className="chat__name">
                {tx.name} <span>AI</span>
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
            <input
              ref={input}
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder={step === "name" ? tx.namePh : step === "phone" ? tx.phonePh : tx.placeholder}
              aria-label={step === "name" ? tx.namePh : step === "phone" ? tx.phonePh : tx.input}
              type={step === "phone" ? "tel" : "text"}
              autoComplete={step === "name" ? "name" : step === "phone" ? "tel" : "off"}
              maxLength={600}
            />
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
