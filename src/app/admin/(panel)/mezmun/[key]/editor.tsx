"use client";

import { useEffect, useId, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { getSection, type Field, type SectionKey } from "@/content/schema";
import { resetSection, saveSection, type FormState } from "../../../actions";
import { Message } from "../../../ui";
import { Icon } from "../../nav";

// Bölmə redaktoru: sahələr content/schema.ts-dəki təsvirdən qurulur.
// Tərcümə olunan sahələr AZ və RU yan-yana göstərilir; RU boşdursa saytda AZ mətni çıxır.

type Obj = Record<string, unknown>;
type Tr = { az: unknown; ru: unknown };
const isObj = (v: unknown): v is Obj => typeof v === "object" && v !== null && !Array.isArray(v);

function blank(fields: Field[]): Obj {
  const o: Obj = {};
  for (const f of fields) {
    if (f.kind === "list") o[f.key] = [];
    else if (f.kind === "lines") o[f.key] = f.tr ? { az: [], ru: [] } : [];
    else if ("tr" in f && f.tr) o[f.key] = { az: "", ru: "" };
  }
  return o;
}

// Yadda saxlamadan əvvəl: "Hər sətir ayrıca bənd" sahələrindən boş sətirlər atılır
function tidy(fields: Field[], v: Obj): Obj {
  const out: Obj = { ...v };
  for (const f of fields) {
    const x = v[f.key];
    if (f.kind === "lines") {
      const clean = (a: unknown) => (Array.isArray(a) ? a.map((s) => String(s).trim()).filter(Boolean) : []);
      out[f.key] = f.tr && isObj(x) ? { az: clean(x.az), ru: clean(x.ru) } : clean(x);
    } else if (f.kind === "list" && Array.isArray(x)) out[f.key] = x.map((i) => tidy(f.of, i as Obj));
    else if (f.kind === "group" && isObj(x)) out[f.key] = tidy(f.of, x);
  }
  return out;
}

const titleOf = (item: Obj, key: string) => {
  const v = item[key];
  return String((isObj(v) ? v.az : v) ?? "").trim();
};

// ── Sahələr ──────────────────────────────────────────

function Input({ field, value, onChange, id }: { field: Field; value: unknown; onChange: (v: unknown) => void; id?: string }) {
  if (field.kind === "textarea") return <textarea id={id} rows={4} value={String(value ?? "")} onChange={(e) => onChange(e.target.value)} />;
  if (field.kind === "lines")
    return (
      <textarea
        id={id}
        rows={4}
        value={Array.isArray(value) ? value.join("\n") : ""}
        onChange={(e) => onChange(e.target.value.split("\n"))}
      />
    );
  if (field.kind === "number")
    return <input id={id} type="number" min={0} step={1000} value={String(value ?? "")} onChange={(e) => onChange(e.target.value === "" ? undefined : Number(e.target.value))} />;
  if (field.kind === "datetime")
    // Saytda tarix Bakı vaxtı ilə saxlanılır: 2026-12-15T23:59:59+04:00
    return (
      <input
        id={id}
        type="datetime-local"
        value={String(value ?? "").slice(0, 16)}
        onChange={(e) => onChange(e.target.value ? `${e.target.value}:59+04:00` : "")}
      />
    );
  return (
    <input
      id={id}
      inputMode={field.kind === "url" ? "url" : undefined}
      spellCheck={field.kind === "slug" || field.kind === "url" ? false : undefined}
      value={String(value ?? "")}
      onChange={(e) => onChange(field.kind === "slug" ? e.target.value.toLowerCase().replace(/\s+/g, "-") : e.target.value)}
    />
  );
}

function ImageInput({ value, onChange, label }: { value: unknown; onChange: (v: unknown) => void; label: string }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const file = useRef<HTMLInputElement>(null);
  const src = String(value ?? "");

  async function upload(f: File) {
    setBusy(true);
    setError("");
    const body = new FormData();
    body.append("file", f);
    try {
      const res = await fetch("/api/upload", { method: "POST", body });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Yükləmək alınmadı.");
      onChange(json.url);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
      if (file.current) file.current.value = "";
    }
  }

  return (
    <div className="img-field">
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt="" />
      ) : (
        <span className="img-empty">Şəkil yoxdur</span>
      )}
      <div className="img-field__side">
        <div className="img-field__btns">
          <input
            ref={file}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/avif"
            className="sr"
            aria-label={`${label}: fayl seç`}
            onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])}
          />
          <button type="button" className="btn btn--ghost btn--sm" disabled={busy} onClick={() => file.current?.click()}>
            {busy ? "Yüklənir…" : src ? "Dəyiş" : "Şəkil yüklə"}
          </button>
          {src && (
            <button type="button" className="btn btn--ghost btn--sm" onClick={() => onChange("")}>
              Götür
            </button>
          )}
        </div>
        <input aria-label={`${label}: ünvan`} value={src} placeholder="/images/... və ya yüklə" spellCheck={false} onChange={(e) => onChange(e.target.value)} />
        {error && (
          <small className="msg msg--error" role="alert">
            {error}
          </small>
        )}
      </div>
    </div>
  );
}

function FieldView({ field, value, onChange }: { field: Field; value: unknown; onChange: (v: unknown) => void }) {
  const id = useId();
  const hint = "hint" in field && field.hint ? <small>{field.hint}</small> : null;
  const label = (
    <>
      {field.label}
      {"required" in field && field.required ? <span aria-hidden="true"> *</span> : null}
    </>
  );

  if (field.kind === "list")
    return (
      <div className="field">
        <span>{field.label}</span>
        <List fields={field.of} item={field.item} titleKey={field.titleKey} value={Array.isArray(value) ? (value as Obj[]) : []} onChange={onChange} nested />
      </div>
    );

  if (field.kind === "group") {
    const v = isObj(value) ? value : {};
    return (
      <fieldset className="fieldset">
        <legend>{field.label}</legend>
        {field.of.map((f) => (
          <FieldView key={f.key} field={f} value={v[f.key]} onChange={(x) => onChange({ ...v, [f.key]: x })} />
        ))}
      </fieldset>
    );
  }

  if (field.kind === "image")
    return (
      <div className="field">
        <span>{label}</span>
        <ImageInput value={value} onChange={onChange} label={field.label} />
        {hint}
      </div>
    );

  if ("tr" in field && field.tr) {
    const v = (isObj(value) ? value : { az: value, ru: field.kind === "lines" ? [] : "" }) as Tr;
    return (
      <div className="field" role="group" aria-labelledby={id}>
        <span id={id}>{label}</span>
        <div className="tr">
          <label>
            <i>
              <b>AZ</b>Azərbaycanca
            </i>
            <Input field={field} value={v.az} onChange={(x) => onChange({ ...v, az: x })} />
          </label>
          <label>
            <i>
              <b>RU</b>Rusca
            </i>
            <Input field={field} value={v.ru} onChange={(x) => onChange({ ...v, ru: x })} />
          </label>
        </div>
        {hint}
      </div>
    );
  }

  return (
    <div className="field">
      <label htmlFor={id}>
        <span style={{ fontWeight: 600, fontSize: 14 }}>{label}</span>
      </label>
      <Input field={field} value={value} onChange={onChange} id={id} />
      {hint}
    </div>
  );
}

// ── Siyahı ───────────────────────────────────────────

function List({
  fields,
  item,
  titleKey,
  value,
  onChange,
  nested,
}: {
  fields: Field[];
  item: string;
  titleKey: string;
  value: Obj[];
  onChange: (v: Obj[]) => void;
  nested?: boolean;
}) {
  const [open, setOpen] = useState<number | null>(null);
  const thumbKey = fields.find((f) => f.kind === "image")?.key;

  const move = (i: number, d: number) => {
    const next = [...value];
    [next[i], next[i + d]] = [next[i + d], next[i]];
    onChange(next);
    if (open === i) setOpen(i + d);
    else if (open === i + d) setOpen(i);
  };

  return (
    <div className="editor">
      {value.map((it, i) => {
        const title = titleOf(it, titleKey) || `Yeni ${item}`;
        const thumb = thumbKey ? String(it[thumbKey] ?? "") : "";
        const isOpen = open === i;
        return (
          <div className="item" key={i} data-open={isOpen}>
            <div className="item__head">
              <button type="button" className="item__title" aria-expanded={isOpen} onClick={() => setOpen(isOpen ? null : i)}>
                <Icon name="chevron" />
                <span className="num">{i + 1}</span>
                {thumb && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img className="item__thumb" src={thumb} alt="" />
                )}
                <em>{title}</em>
              </button>
              <button type="button" className="icon-btn" aria-label={`${title}: yuxarı`} disabled={i === 0} onClick={() => move(i, -1)}>
                <Icon name="up" />
              </button>
              <button type="button" className="icon-btn" aria-label={`${title}: aşağı`} disabled={i === value.length - 1} onClick={() => move(i, 1)}>
                <Icon name="down" />
              </button>
              <button
                type="button"
                className="icon-btn"
                aria-label={`${title}: sil`}
                onClick={() => {
                  if (!confirm(`“${title}” silinsin? Yadda saxlamasanız geri qayıdacaq.`)) return;
                  onChange(value.filter((_, j) => j !== i));
                  setOpen(null);
                }}
              >
                <Icon name="trash" />
              </button>
            </div>
            {isOpen && (
              <div className="item__body">
                {fields.map((f) => (
                  <FieldView key={f.key} field={f} value={it[f.key]} onChange={(x) => onChange(value.map((o, j) => (j === i ? { ...o, [f.key]: x } : o)))} />
                ))}
              </div>
            )}
          </div>
        );
      })}
      {!value.length && <p className="muted" style={{ margin: 0 }}>Siyahı boşdur.</p>}
      <div>
        <button
          type="button"
          className={nested ? "btn btn--ghost btn--sm" : "btn btn--ghost"}
          onClick={() => {
            onChange([...value, blank(fields)]);
            setOpen(value.length);
          }}
        >
          + {item[0].toUpperCase() + item.slice(1)} əlavə et
        </button>
      </div>
    </div>
  );
}

// ── Redaktor ─────────────────────────────────────────

export function Editor({ sectionKey, initial, canReset }: { sectionKey: SectionKey; initial: unknown; canReset: boolean }) {
  const section = getSection(sectionKey)!;
  const [value, setValue] = useState(initial);
  const [saved, setSaved] = useState(() => JSON.stringify(initial));
  const [state, setState] = useState<FormState>();
  const [pending, start] = useTransition();
  const router = useRouter();
  const dirty = JSON.stringify(value) !== saved;

  // Yadda saxlanılmamış dəyişiklik varsa, səhifədən çıxanda xəbərdarlıq
  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const change = (v: unknown) => {
    setValue(v);
    setState(undefined);
  };

  function save() {
    const data = section.shape === "list" ? (value as Obj[]).map((i) => tidy(section.fields, i)) : tidy(section.fields, value as Obj);
    start(async () => {
      const res = await saveSection(sectionKey, data);
      setState(res);
      if (res?.ok) {
        setValue(data);
        setSaved(JSON.stringify(data));
        router.refresh();
      }
    });
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        save();
      }}
    >
      {section.shape === "list" ? (
        <List fields={section.fields} item={section.item!} titleKey={section.titleKey!} value={value as Obj[]} onChange={change} />
      ) : (
        <div className="card form">
          {section.fields.map((f) => (
            <FieldView key={f.key} field={f} value={(value as Obj)[f.key]} onChange={(x) => change({ ...(value as Obj), [f.key]: x })} />
          ))}
        </div>
      )}

      <div className="savebar">
        <span className={dirty ? "savebar__state dirty" : "savebar__state"} aria-live="polite">
          {dirty ? "Yadda saxlanılmamış dəyişikliklər var" : "Bütün dəyişikliklər yadda saxlanılıb"}
        </span>
        <Message state={state} />
        <div className="head__actions">
          {canReset && (
            <button
              type="button"
              className="btn btn--danger"
              disabled={pending}
              onClick={() =>
                confirm("Bu bölmə ilkin mətnlərə (saytın ilk versiyasına) qaytarılsın? Bütün dəyişikliklər silinəcək.") &&
                start(async () => {
                  const res = await resetSection(sectionKey);
                  // İlkin mətnlər serverdə hazırlanır: səhifəni tam yeniləmək ən sadə yoldur
                  if (res?.ok) window.location.reload();
                  else setState(res);
                })
              }
            >
              İlkin vəziyyətə qaytar
            </button>
          )}
          {dirty && (
            <button type="button" className="btn btn--ghost" disabled={pending} onClick={() => change(JSON.parse(saved))}>
              Ləğv et
            </button>
          )}
          <button className="btn" disabled={!dirty || pending}>
            {pending ? "Saxlanılır…" : "Yadda saxla"}
          </button>
        </div>
      </div>
    </form>
  );
}
