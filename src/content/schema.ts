// Admin paneldə redaktə olunan bölmələrin sahələri.
// Eyni təsvirdən həm admin formaları qurulur, həm də bazadakı iki dilli sənəd
// saytın gözlədiyi bir dilli formaya çevrilir.
//
// Bazadakı forma: tərcümə olunan sahə (tr: true) { az, ru } obyektidir, qalanları adi dəyərdir.
// Məsələn: { slug: "xarizmatik-natiq", title: { az: "Xarizmatik Natiq", ru: "Харизматичный оратор" } }

import type { Lang } from "@/i18n";

export type Field =
  | { key: string; label: string; kind: "text" | "textarea" | "lines"; tr?: boolean; hint?: string; required?: boolean }
  | { key: string; label: string; kind: "image" | "url" | "slug" | "number" | "datetime"; hint?: string; required?: boolean }
  | { key: string; label: string; kind: "group"; of: Field[] }
  | { key: string; label: string; kind: "list"; of: Field[]; item: string; titleKey: string };

export type Section = {
  key: SectionKey;
  title: string;
  lead: string;
  // list: elementlər siyahısı; object: tək forma
  shape: "list" | "object";
  fields: Field[];
  // siyahıda elementin başlığı kimi göstərilən sahə
  titleKey?: string;
  item?: string;
};

export type SectionKey = "programs" | "events" | "promo" | "trial" | "reviews" | "stories" | "gallery";

const cta = (label: string): Field => ({
  key: "cta",
  label,
  kind: "group",
  of: [
    { key: "label", label: "Düymənin mətni", kind: "text", tr: true },
    { key: "href", label: "Link", kind: "url", hint: "Saytdakı səhifə üçün /elaqe kimi yazın" },
  ],
});

export const sections: Section[] = [
  {
    key: "programs",
    title: "Təlimlər",
    lead: "Təlimlər səhifəsi, ana səhifədəki siyahı və hər təlimin öz səhifəsi.",
    shape: "list",
    item: "təlim",
    titleKey: "title",
    fields: [
      { key: "title", label: "Ad", kind: "text", tr: true, required: true },
      { key: "slug", label: "Ünvan", kind: "slug", required: true, hint: "Səhifənin ünvanı: /telimler/<ünvan>. Yalnız kiçik latın hərfləri, rəqəm və tire." },
      { key: "short", label: "Qısa təsvir", kind: "text", tr: true, hint: "Siyahıda adın yanında görünür" },
      { key: "lead", label: "Giriş mətni", kind: "textarea", tr: true },
      { key: "duration", label: "Müddət", kind: "text", tr: true, hint: "Məsələn: 12 saat · 4 dərs" },
      { key: "audience", label: "Kimlər üçündür", kind: "lines", tr: true, hint: "Hər sətir ayrıca bənd" },
      { key: "goals", label: "Məqsədlər", kind: "lines", tr: true, hint: "Hər sətir ayrıca bənd" },
      {
        key: "outline",
        label: "Proqram",
        kind: "list",
        item: "mövzu",
        titleKey: "title",
        of: [
          { key: "title", label: "Mövzu", kind: "text", tr: true },
          { key: "points", label: "Bəndlər", kind: "lines", tr: true, hint: "Hər sətir ayrıca bənd" },
        ],
      },
    ],
  },
  {
    key: "events",
    title: "Tədbirlər",
    lead: "Sağda üzən tədbir kartları və Tədbirlər səhifəsi.",
    shape: "list",
    item: "tədbir",
    titleKey: "title",
    fields: [
      { key: "title", label: "Ad", kind: "text", tr: true, required: true },
      { key: "short", label: "Qısa ad", kind: "text", tr: true, hint: "Kiçik kartda görünür" },
      { key: "id", label: "Kod", kind: "slug", required: true, hint: "Daxili ad, məsələn amf-2026" },
      { key: "kind", label: "Növ", kind: "text", tr: true, hint: "Forum, Efir, Masterklass..." },
      { key: "startsAt", label: "Tarix və başlama saatı", kind: "datetime", required: true, hint: "Tədbir günü bitəndə saytdan özü gizlənir" },
      { key: "time", label: "Saat (saytda göstərilən)", kind: "text", hint: "Məsələn: 15:00–18:00" },
      { key: "place", label: "Məkan", kind: "text", tr: true },
      { key: "image", label: "Afişa", kind: "image", required: true },
      { key: "text", label: "Təsvir", kind: "textarea", tr: true },
      { key: "points", label: "Əlavə məlumat", kind: "lines", tr: true, hint: "Hər sətir ayrıca bənd" },
      { key: "link", label: "Link", kind: "url" },
      { key: "linkLabel", label: "Linkin mətni", kind: "text", tr: true },
    ],
  },
  {
    key: "promo",
    title: "Endirim banneri",
    lead: "Ana səhifədəki endirim banneri. Bitmə tarixindən sonra özü gizlənir.",
    shape: "object",
    fields: [
      { key: "endsAt", label: "Bitmə tarixi", kind: "datetime", required: true },
      { key: "percent", label: "Faiz", kind: "text", hint: "Məsələn: 25%" },
      { key: "kicker", label: "Kiçik başlıq", kind: "text", tr: true },
      { key: "title", label: "Başlıq", kind: "text", tr: true },
      { key: "text", label: "Mətn", kind: "textarea", tr: true },
      { ...cta("Əsas düymə"), key: "primary" },
      { ...cta("İkinci düymə"), key: "secondary" },
    ],
  },
  {
    key: "trial",
    title: "Sınaq dərsi pəncərəsi",
    lead: "Sayt açılandan bir müddət sonra çıxan qeydiyyat pəncərəsi.",
    shape: "object",
    fields: [
      { key: "delayMs", label: "Gecikmə (millisaniyə)", kind: "number", hint: "35000 = 35 saniyə" },
      { key: "kicker", label: "Kiçik başlıq", kind: "text", tr: true },
      { key: "title", label: "Başlıq", kind: "text", tr: true },
      { key: "text", label: "Mətn", kind: "textarea", tr: true },
      { key: "button", label: "Düymə", kind: "text", tr: true },
      { key: "fine", label: "Aşağıdakı qeyd", kind: "text", tr: true },
      { key: "doneText", label: "Göndərildikdən sonra mətn", kind: "textarea", tr: true },
    ],
  },
  {
    key: "reviews",
    title: "Rəylər",
    lead: "Ana səhifədəki və Fikirlər səhifəsindəki məzun rəyləri.",
    shape: "list",
    item: "rəy",
    titleKey: "name",
    fields: [
      { key: "name", label: "Ad və soyad", kind: "text", required: true },
      { key: "role", label: "Vəzifə və ya iş yeri", kind: "text", tr: true },
      { key: "text", label: "Rəy", kind: "textarea", tr: true, required: true },
      { key: "photo", label: "Foto", kind: "image", hint: "Kvadrat şəkil. Yoxdursa, adın baş hərfləri göstərilir." },
      { key: "video", label: "Video rəy linki", kind: "url", hint: "YouTube və ya Instagram" },
    ],
  },
  {
    key: "stories",
    title: "Story-lər",
    lead: "Ana səhifənin yuxarısındakı dairələr və açılan slaydlar.",
    shape: "list",
    item: "story",
    titleKey: "label",
    fields: [
      { key: "label", label: "Ad", kind: "text", tr: true, required: true },
      { key: "id", label: "Kod", kind: "slug", required: true },
      { key: "cover", label: "Dairədəki şəkil", kind: "image" },
      { key: "mark", label: "Şəkil yoxdursa, dairədəki mətn", kind: "text", hint: "1–3 simvol" },
      {
        key: "slides",
        label: "Slaydlar",
        kind: "list",
        item: "slayd",
        titleKey: "title",
        of: [
          { key: "kicker", label: "Kiçik başlıq", kind: "text", tr: true },
          { key: "title", label: "Başlıq", kind: "text", tr: true },
          { key: "body", label: "Mətn", kind: "textarea", tr: true },
          { key: "image", label: "Şəkil", kind: "image" },
          cta("Düymə"),
        ],
      },
    ],
  },
  {
    key: "gallery",
    title: "Qalereya",
    lead: "Qalereya səhifəsindəki şəkillər.",
    shape: "list",
    item: "şəkil",
    titleKey: "alt",
    fields: [
      { key: "src", label: "Şəkil", kind: "image", required: true },
      { key: "alt", label: "Şəklin təsviri", kind: "text", tr: true, hint: "Görmə imkanı məhdud insanlar və Google üçün" },
    ],
  },
];

export const sectionKeys = sections.map((s) => s.key);
export const getSection = (key: string) => sections.find((s) => s.key === key);

type Obj = Record<string, unknown>;
const isObj = (v: unknown): v is Obj => typeof v === "object" && v !== null && !Array.isArray(v);
const isEmpty = (v: unknown) => v === undefined || v === null || v === "" || (Array.isArray(v) && v.length === 0);

// İki dilli sənəd → bir dilli (sayt üçün). Boş sahələr ümumiyyətlə yazılmır,
// ona görə saytdakı "s.cover ? ... : ..." kimi yoxlamalar əvvəlki kimi işləyir.
function pickObject(fields: Field[], value: Obj, lang: Lang): Obj | undefined {
  const out: Obj = {};
  for (const f of fields) {
    const v = pickField(f, value[f.key], lang);
    if (!isEmpty(v)) out[f.key] = v;
  }
  return Object.keys(out).length ? out : undefined;
}

function pickField(f: Field, v: unknown, lang: Lang): unknown {
  if (f.kind === "group") return isObj(v) ? pickObject(f.of, v, lang) : undefined;
  if (f.kind === "list") return Array.isArray(v) ? v.filter(isObj).map((item) => pickObject(f.of, item, lang) ?? {}) : [];
  if ("tr" in f && f.tr) {
    if (!isObj(v)) return v;
    const own = v[lang];
    return isEmpty(own) ? v.az : own;
  }
  return v;
}

export function toLang(section: Section, doc: unknown, lang: Lang): unknown {
  if (section.shape === "list") return pickField({ key: "", label: "", kind: "list", of: section.fields, item: "", titleKey: "" }, doc, lang);
  return isObj(doc) ? (pickObject(section.fields, doc, lang) ?? {}) : {};
}

// Bir dilli iki versiya (az, ru) → iki dilli sənəd. Mövcud mətnləri bazaya köçürmək üçün.
function joinObject(fields: Field[], az: Obj, ru: Obj | undefined): Obj {
  const out: Obj = {};
  for (const f of fields) out[f.key] = joinField(f, az[f.key], ru?.[f.key]);
  return out;
}

function joinField(f: Field, az: unknown, ru: unknown): unknown {
  if (f.kind === "group") return isObj(az) ? joinObject(f.of, az, isObj(ru) ? ru : undefined) : undefined;
  if (f.kind === "list")
    return Array.isArray(az) ? az.map((item, i) => joinObject(f.of, item as Obj, Array.isArray(ru) && isObj(ru[i]) ? ru[i] : undefined)) : [];
  if ("tr" in f && f.tr) return { az: az ?? "", ru: ru ?? "" };
  return az;
}

export function fromLangs(section: Section, az: unknown, ru: unknown): unknown {
  if (section.shape === "list")
    return joinField({ key: "", label: "", kind: "list", of: section.fields, item: "", titleKey: "" }, az, ru);
  return joinObject(section.fields, az as Obj, ru as Obj);
}
