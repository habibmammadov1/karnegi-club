import { query } from "@/db";
import { currentUser } from "@/lib/auth";
import { loadContent } from "@/content/store";
import { bakuTime, STATUS } from "../status";

// Müraciətləri Excel-də açılan CSV kimi verir. Səhifədəki filtr (status, axtarış) eynilə tətbiq olunur.
// Ayırıcı ";" və UTF-8 BOM: Azərbaycan dilli Excel faylı birbaşa düzgün sütunlarla və hərflərlə açır.

const SOURCE: Record<string, string> = { contact: "Əlaqə forması", trial: "Sınaq dərsi", chat: "Çat köməkçisi" };

// "=", "@" ilə başlayan xana Excel-də düstur kimi işləyə bilər. Telefon (+994 ...) toxunulmur.
function cell(v: unknown) {
  let s = String(v ?? "");
  if (/^[=@\t\r]/.test(s) || (/^[+-]/.test(s) && /[^\d\s()+-]/.test(s))) s = "'" + s;
  return `"${s.replace(/"/g, '""')}"`;
}

export async function GET(req: Request) {
  if (!(await currentUser())) return new Response("Giriş tələb olunur.", { status: 401 });
  const params = new URL(req.url).searchParams;
  const status = params.get("status");
  const q = (params.get("q") ?? "").trim();

  const rows = await query<{ created_at: Date; name: string; phone: string; program: string | null; source: string; lang: string; status: string; note: string }>(
    `SELECT created_at, name, phone, program, source, lang, status, note FROM leads
     WHERE ($1::text IS NULL OR status = $1)
       AND ($2 = '' OR name ILIKE '%' || $2 || '%' OR phone ILIKE '%' || $2 || '%')
     ORDER BY created_at DESC`,
    [status && status in STATUS ? status : null, q],
  );
  const { programs } = await loadContent("az");
  const names: Record<string, string> = { ...Object.fromEntries(programs.map((p) => [p.slug, p.title])), korporativ: "Korporativ təlim" };

  const lines = [
    ["Tarix", "Ad", "Telefon", "Təlim", "Haradan", "Dil", "Status", "Qeyd"],
    ...rows.map((r) => [
      bakuTime(r.created_at),
      r.name,
      r.phone,
      r.program ? (names[r.program] ?? r.program) : "",
      SOURCE[r.source] ?? r.source,
      r.lang.toUpperCase(),
      STATUS[r.status] ?? r.status,
      r.note,
    ]),
  ].map((l) => l.map(cell).join(";"));

  const day = new Date().toISOString().slice(0, 10);
  return new Response("﻿" + lines.join("\r\n"), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="muracietler-${day}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
