import type { Metadata } from "next";
import { PageHero } from "@/components/Blocks";
import { getContent } from "@/content";
import { langFrom, pageMeta, type Lang } from "@/i18n";

// Məxfilik siyasəti: saytdakı formalarla hansı məlumatın toplandığı və necə istifadə olunduğu.

const UPDATED = "2026-12-20"; // mətni dəyişəndə yeniləyin

const text: Record<Lang, { title: string; lead: string; updated: string; blocks: { h: string; p: string[] }[] }> = {
  az: {
    title: "Məxfilik siyasəti",
    lead: "Saytdakı formalarla bizə göndərdiyiniz məlumatı necə qoruduğumuz və nə üçün istifadə etdiyimiz.",
    updated: "Son yenilənmə",
    blocks: [
      {
        h: "Hansı məlumatı toplayırıq",
        p: [
          "Əlaqə forması və sınaq dərsi pəncərəsi vasitəsilə yalnız adınızı, soyadınızı, telefon nömrənizi və maraqlandığınız təlimi qəbul edirik.",
          "Sayt reklam izləyiciləri istifadə etmir. Server texniki səbəblərdən (spamın qarşısını almaq üçün) IP ünvanını qısa müddətə yaddaşda saxlaya bilər.",
        ],
      },
      {
        h: "Məlumatdan nə üçün istifadə edirik",
        p: [
          "Sizinlə əlaqə saxlamaq, təlimlər haqqında məlumat vermək və qeydiyyatı tamamlamaq üçün.",
          "Məlumatınızı satmırıq və reklam məqsədilə üçüncü şəxslərə vermirik.",
        ],
      },
      {
        h: "Saxlanma və qorunma",
        p: [
          "Məlumat qorunan serverdə saxlanılır. Ona yalnız Karnegi Klubun səlahiyyətli əməkdaşları şifrə ilə daxil olur.",
          "Müraciətiniz artıq lazım olmadıqda və ya siz istədikdə silinir.",
        ],
      },
      {
        h: "Cookie və brauzer yaddaşı",
        p: [
          "Sayt ziyarətçilər üçün cookie qoymur və reklam və ya analitika izləyicilərindən istifadə etmir.",
          "Brauzerinizin yaddaşında (localStorage) yalnız sınaq dərsi pəncərəsinin artıq göstərildiyi qeyd olunur ki, o, təkrar açılmasın.",
          "Əlaqə səhifəsindəki Google Maps xəritəsi yalnız siz “Xəritəni göstər” düyməsinə basdıqda yüklənir. Bundan sonra Google öz qaydalarına uyğun cookie qoya bilər.",
        ],
      },
      {
        h: "Çat köməkçisi",
        p: [
          "Saytdakı çat köməkçisinin cavablarını Google Gemini süni intellekt xidməti yazır. Suallarınız cavab hazırlamaq üçün Google-a göndərilir və Google onları öz xidmətlərini yaxşılaşdırmaq üçün istifadə edə bilər. Çatda şəxsi və ya həssas məlumat yazmayın.",
          "Zəng sifariş edəndə çatda yazdığınız ad və telefon nömrəsi Google-a göndərilmir: o, müraciət formaları kimi birbaşa bizim bazamıza yazılır.",
        ],
      },
      {
        h: "Hüquqlarınız",
        p: [
          "“Fərdi məlumatlar haqqında” Azərbaycan Respublikasının Qanununa uyğun olaraq məlumatınızla tanış olmağı, onu düzəltməyi və ya silinməsini tələb edə bilərsiniz.",
        ],
      },
    ],
  },
  ru: {
    title: "Политика конфиденциальности",
    lead: "Как мы защищаем данные, которые вы отправляете через формы на сайте, и для чего их используем.",
    updated: "Последнее обновление",
    blocks: [
      {
        h: "Какие данные мы собираем",
        p: [
          "Через форму обратной связи и окно пробного урока мы получаем только ваше имя, фамилию, номер телефона и интересующий тренинг.",
          "Сайт не использует рекламные трекеры. Сервер может кратковременно хранить IP-адрес по техническим причинам (защита от спама).",
        ],
      },
      {
        h: "Для чего мы используем данные",
        p: [
          "Чтобы связаться с вами, рассказать о тренингах и завершить запись.",
          "Мы не продаём ваши данные и не передаём их третьим лицам в рекламных целях.",
        ],
      },
      {
        h: "Хранение и защита",
        p: [
          "Данные хранятся на защищённом сервере. Доступ к ним по паролю есть только у уполномоченных сотрудников Karnegi Klub.",
          "Заявка удаляется, когда она больше не нужна, или по вашему запросу.",
        ],
      },
      {
        h: "Cookie и память браузера",
        p: [
          "Сайт не устанавливает cookie для посетителей и не использует рекламные или аналитические трекеры.",
          "В памяти браузера (localStorage) сохраняется только отметка о том, что окно пробного урока уже показывалось, чтобы оно не появлялось снова.",
          "Карта Google Maps на странице контактов загружается только после нажатия кнопки «Показать карту». После этого Google может устанавливать cookie по своим правилам.",
        ],
      },
      {
        h: "Чат-помощник",
        p: [
          "Ответы чат-помощника на сайте пишет сервис искусственного интеллекта Google Gemini. Ваши вопросы передаются Google для подготовки ответа, и Google может использовать их для улучшения своих сервисов. Не пишите в чате личную или конфиденциальную информацию.",
          "Имя и номер телефона, которые вы оставляете в чате для обратного звонка, в Google не передаются: они, как и заявки из форм, сразу сохраняются в нашей базе.",
        ],
      },
      {
        h: "Ваши права",
        p: [
          "В соответствии с Законом Азербайджанской Республики «О персональных данных» вы можете ознакомиться со своими данными, исправить их или потребовать их удаления.",
        ],
      },
    ],
  },
};

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const lang = await langFrom(params);
  return pageMeta(lang, "/mexfilik", text[lang].title, text[lang].lead);
}

export default async function PrivacyPage({ params }: { params: Promise<{ lang: string }> }) {
  const lang = await langFrom(params);
  const t = text[lang];
  const { site } = getContent(lang);
  const contact = lang === "ru" ? "Для запросов о ваших данных" : "Məlumatınızla bağlı müraciət üçün";
  return (
    <>
      <PageHero lang={lang} title={t.title} lead={t.lead} />
      <section className="wrap section section--tight">
        <div className="legal">
        {t.blocks.map((b) => (
          <div key={b.h}>
            <h2 className="h3">{b.h}</h2>
            {b.p.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
        ))}
        <div>
          <h2 className="h3">{lang === "ru" ? "Контакты" : "Əlaqə"}</h2>
          <p>
            {contact}: <a href={`mailto:${site.email}`}>{site.email}</a>, <a href={`tel:${site.phones[0].replace(/\s/g, "")}`}>{site.phones[0]}</a>.{" "}
            {site.legalName}, {site.address}.
          </p>
        </div>
        <p className="legal__updated">
          {t.updated}: {new Date(UPDATED).toLocaleDateString(lang === "ru" ? "ru-RU" : "az-AZ", { day: "numeric", month: "long", year: "numeric" })}
        </p>
        </div>
      </section>
    </>
  );
}
