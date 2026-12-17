"use server";

import { headers } from "next/headers";
import { query } from "@/db";

// Saytdakı formalardan (əlaqə, sınaq dərsi) gələn müraciəti bazaya yazır.
// Spam qarşısı: bir IP-dən saatda 10 müraciət.

const hits = new Map<string, number[]>();

function tooMany(ip: string) {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < 3600e3);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > 10;
}

const clean = (v: FormDataEntryValue | null, max: number) => String(v ?? "").trim().slice(0, max);

export async function submitLead(source: "contact" | "trial", lang: string, form: FormData): Promise<boolean> {
  const name = clean(form.get("name"), 120) || [clean(form.get("firstName"), 60), clean(form.get("lastName"), 60)].filter(Boolean).join(" ");
  const phone = clean(form.get("phone"), 40);
  const program = clean(form.get("program"), 80) || null;
  if (!name || phone.replace(/\D/g, "").length < 7) return false;

  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0].trim() ?? "local";
  if (tooMany(ip)) return false;

  try {
    await query("INSERT INTO leads (name, phone, program, source, lang) VALUES ($1, $2, $3, $4, $5)", [
      name,
      phone,
      program,
      source,
      lang === "ru" ? "ru" : "az",
    ]);
    return true;
  } catch (e) {
    console.error("Müraciət yazılmadı:", (e as Error).message);
    return false;
  }
}
