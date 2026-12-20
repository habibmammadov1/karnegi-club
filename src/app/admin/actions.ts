"use server";

import { timingSafeEqual } from "node:crypto";
import { revalidatePath, updateTag } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { query } from "@/db";
import {
  audit,
  endSession,
  hashPassword,
  loginBlocked,
  loginFailed,
  loginSucceeded,
  requireUser,
  startSession,
  verifyLogin,
  type Role,
} from "@/lib/auth";
import { getSection, type Field } from "@/content/schema";
import { CONTENT_TAG } from "@/content/store";

// Admin panelin bütün dəyişiklikləri. Hər funksiya əvvəlcə sessiyanı yoxlayır:
// server action-lar səhifədən asılı olmayaraq birbaşa çağırıla bilər.

export type FormState = { error?: string; ok?: string } | undefined;

const str = (f: FormData, k: string) => String(f.get(k) ?? "").trim();
const ROLES: Role[] = ["admin", "editor"];

async function clientIp() {
  return (await headers()).get("x-forwarded-for")?.split(",")[0].trim() ?? "local";
}

// ── Giriş ──────────────────────────────────────────────

export async function login(_: FormState, form: FormData): Promise<FormState> {
  const ip = await clientIp();
  if (await loginBlocked(ip)) return { error: "Çox sayda uğursuz cəhd. 15 dəqiqə sonra yenidən yoxlayın." };
  const user = await verifyLogin(str(form, "email"), String(form.get("password") ?? ""));
  if (!user) {
    await loginFailed(ip);
    return { error: "Email və ya şifrə yanlışdır." };
  }
  await loginSucceeded(ip);
  await startSession(user.id);
  redirect("/admin");
}

// Bazada heç bir istifadəçi yoxdursa, ilk admin yaradılır.
// Serverdə (production) əlavə olaraq ADMIN_SETUP_CODE lazımdır ki, saytı ilk açan kənar şəxs admin olmasın.
export async function setupFirstAdmin(_: FormState, form: FormData): Promise<FormState> {
  const [{ n }] = await query<{ n: number }>("SELECT count(*)::int AS n FROM users");
  if (n > 0) return { error: "Admin artıq yaradılıb. Giriş edin." };
  if (process.env.NODE_ENV === "production") {
    const code = process.env.ADMIN_SETUP_CODE;
    if (!code || str(form, "code") !== code) return { error: "Quraşdırma kodu yanlışdır." };
  }
  const res = await validateNewUser(form);
  if ("error" in res) return res;
  const [user] = await query<{ id: number }>(
    "INSERT INTO users (email, name, password_hash, role) VALUES ($1, $2, $3, 'admin') RETURNING id",
    [res.email, res.name, await hashPassword(res.password)],
  );
  await audit(user.id, "İlk admin yaradıldı", res.email);
  await startSession(user.id);
  redirect("/admin");
}

// "Şifrəni unutdum": email + serverdəki ADMIN_SETUP_CODE + yeni şifrə.
// Email göndərmə servisi lazım deyil; kodu yalnız Vercel-ə çıxışı olan (sahib) bilir.
// Kod səhv olanda giriş cəhdi kimi sayılır (15 dəqiqədə 10 cəhd).
export async function recoverPassword(_: FormState, form: FormData): Promise<FormState> {
  const ip = await clientIp();
  if (await loginBlocked(ip)) return { error: "Çox sayda uğursuz cəhd. 15 dəqiqə sonra yenidən yoxlayın." };
  const code = process.env.ADMIN_SETUP_CODE;
  if (!code) return { error: "Serverdə ADMIN_SETUP_CODE təyin edilməyib. Onu Vercel-ə əlavə edin." };
  const password = String(form.get("password") ?? "");
  if (password.length < 10) return { error: "Yeni şifrə ən azı 10 simvol olmalıdır." };
  if (password !== form.get("confirm")) return { error: "Yeni şifrələr eyni deyil." };

  const given = Buffer.from(str(form, "code"));
  const codeOk = given.length === Buffer.byteLength(code) && timingSafeEqual(given, Buffer.from(code));
  const [user] = await query<{ id: number }>("SELECT id FROM users WHERE email = $1", [str(form, "email").toLowerCase()]);
  if (!codeOk || !user) {
    await loginFailed(ip);
    return { error: "Email və ya bərpa kodu yanlışdır." };
  }
  await loginSucceeded(ip);
  await query("UPDATE users SET password_hash = $2 WHERE id = $1", [user.id, await hashPassword(password)]);
  await query("DELETE FROM sessions WHERE user_id = $1", [user.id]);
  await audit(user.id, "Şifrə bərpa kodu ilə dəyişdirildi", str(form, "email").toLowerCase());
  await startSession(user.id);
  redirect("/admin");
}

export async function logout() {
  await endSession();
  redirect("/admin/giris");
}

// ── Müraciətlər ────────────────────────────────────────

const STATUSES = ["new", "called", "enrolled", "declined"];

export async function updateLead(id: number, status: string, note: string) {
  const user = await requireUser();
  if (!STATUSES.includes(status)) return;
  await query("UPDATE leads SET status = $2, note = $3, updated_at = now() WHERE id = $1", [id, status, note.slice(0, 2000)]);
  await audit(user.id, "Müraciət yeniləndi", `#${id}`);
  revalidatePath("/admin", "layout");
}

export async function deleteLead(id: number) {
  const user = await requireUser("admin");
  await query("DELETE FROM leads WHERE id = $1", [id]);
  await audit(user.id, "Müraciət silindi", `#${id}`);
  revalidatePath("/admin", "layout");
}

// ── Məzmun ─────────────────────────────────────────────

type Obj = Record<string, unknown>;

// Məcburi sahələri və ünvanların (slug) formatını yoxlayır; ilk xətanı qaytarır
function check(fields: Field[], value: Obj, where: string): string | null {
  for (const f of fields) {
    const v = value[f.key];
    if (f.kind === "list") {
      const items = Array.isArray(v) ? v : [];
      for (let i = 0; i < items.length; i++) {
        const e = check(f.of, items[i] as Obj, `${where}${f.label} ${i + 1}: `);
        if (e) return e;
      }
      continue;
    }
    if (f.kind === "group") continue;
    const empty = typeof v === "object" && v !== null ? !String((v as Obj).az ?? "").trim() : !String(v ?? "").trim();
    if ("required" in f && f.required && empty) return `${where}“${f.label}” boş ola bilməz.`;
    if (f.kind === "slug" && !empty && !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(String(v)))
      return `${where}“${f.label}” yalnız kiçik latın hərfləri, rəqəm və tiredən ibarət olmalıdır.`;
  }
  return null;
}

export async function saveSection(key: string, data: unknown): Promise<FormState> {
  const user = await requireUser();
  const section = getSection(key);
  if (!section) return { error: "Belə bölmə yoxdur." };

  if (section.shape === "list") {
    if (!Array.isArray(data)) return { error: "Məlumat düzgün deyil." };
    for (let i = 0; i < data.length; i++) {
      const e = check(section.fields, data[i] as Obj, `${section.item} ${i + 1}: `);
      if (e) return { error: e[0].toUpperCase() + e.slice(1) };
    }
    const slugField = section.fields.find((f) => f.kind === "slug");
    if (slugField) {
      const slugs = data.map((d) => (d as Obj)[slugField.key]);
      const dup = slugs.find((s, i) => slugs.indexOf(s) !== i);
      if (dup) return { error: `“${slugField.label}” təkrarlanır: ${dup}` };
    }
  } else {
    if (typeof data !== "object" || data === null || Array.isArray(data)) return { error: "Məlumat düzgün deyil." };
    const e = check(section.fields, data as Obj, "");
    if (e) return { error: e };
  }

  await query(
    `INSERT INTO content (key, data, updated_at, updated_by) VALUES ($1, $2::text::jsonb, now(), $3)
     ON CONFLICT (key) DO UPDATE SET data = EXCLUDED.data, updated_at = now(), updated_by = EXCLUDED.updated_by`,
    [key, JSON.stringify(data), user.id],
  );
  await audit(user.id, "Məzmun dəyişdirildi", section.title);
  refreshSite();
  return { ok: "Yadda saxlanıldı. Saytda dərhal görünür." };
}

export async function resetSection(key: string): Promise<FormState> {
  const user = await requireUser("admin");
  const section = getSection(key);
  if (!section) return { error: "Belə bölmə yoxdur." };
  await query("DELETE FROM content WHERE key = $1", [key]);
  await audit(user.id, "Məzmun ilkin vəziyyətə qaytarıldı", section.title);
  refreshSite();
  return { ok: "İlkin mətnlər bərpa olundu." };
}

function refreshSite() {
  updateTag(CONTENT_TAG);
  revalidatePath("/[lang]", "layout");
}

// ── İstifadəçilər ──────────────────────────────────────

async function validateNewUser(form: FormData) {
  const email = str(form, "email").toLowerCase();
  const name = str(form, "name");
  const password = String(form.get("password") ?? "");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { error: "Email düzgün deyil." };
  if (!name) return { error: "Adı yazın." };
  if (password.length < 10) return { error: "Şifrə ən azı 10 simvol olmalıdır." };
  return { email, name, password };
}

export async function createUser(_: FormState, form: FormData): Promise<FormState> {
  const admin = await requireUser("admin");
  const res = await validateNewUser(form);
  if ("error" in res) return res;
  const role = ROLES.includes(str(form, "role") as Role) ? str(form, "role") : "editor";
  const [exists] = await query("SELECT 1 FROM users WHERE email = $1", [res.email]);
  if (exists) return { error: "Bu email ilə istifadəçi artıq var." };
  await query("INSERT INTO users (email, name, password_hash, role) VALUES ($1, $2, $3, $4)", [
    res.email,
    res.name,
    await hashPassword(res.password),
    role,
  ]);
  await audit(admin.id, "İstifadəçi əlavə edildi", res.email);
  revalidatePath("/admin/istifadeciler");
  return { ok: `${res.name} əlavə edildi. Email və şifrəni ona özünüz çatdırın.` };
}

async function adminCount() {
  const [{ n }] = await query<{ n: number }>("SELECT count(*)::int AS n FROM users WHERE role = 'admin'");
  return n;
}

export async function setUserRole(id: number, role: string) {
  const admin = await requireUser("admin");
  if (!ROLES.includes(role as Role)) return;
  // Sonuncu admin özünü redaktora çevirə bilməz, yoxsa paneli idarə edən qalmaz
  if (role === "editor" && id === admin.id && (await adminCount()) <= 1) return;
  await query("UPDATE users SET role = $2 WHERE id = $1", [id, role]);
  await audit(admin.id, `Rol dəyişdirildi: ${role}`, `istifadəçi #${id}`);
  revalidatePath("/admin/istifadeciler");
}

export async function deleteUser(id: number) {
  const admin = await requireUser("admin");
  if (id === admin.id) return;
  const [u] = await query<{ email: string }>("DELETE FROM users WHERE id = $1 RETURNING email", [id]);
  if (u) await audit(admin.id, "İstifadəçi silindi", u.email);
  revalidatePath("/admin/istifadeciler");
}

export async function resetUserPassword(_: FormState, form: FormData): Promise<FormState> {
  const admin = await requireUser("admin");
  const id = Number(form.get("id"));
  const password = String(form.get("password") ?? "");
  if (password.length < 10) return { error: "Şifrə ən azı 10 simvol olmalıdır." };
  await query("UPDATE users SET password_hash = $2 WHERE id = $1", [id, await hashPassword(password)]);
  await query("DELETE FROM sessions WHERE user_id = $1", [id]);
  await audit(admin.id, "Şifrə yeniləndi", `istifadəçi #${id}`);
  return { ok: "Şifrə yeniləndi. Köhnə sessiyalar bağlandı." };
}

export async function changeOwnPassword(_: FormState, form: FormData): Promise<FormState> {
  const user = await requireUser();
  const ok = await verifyLogin(user.email, String(form.get("current") ?? ""));
  if (!ok) return { error: "Hazırkı şifrə yanlışdır." };
  const password = String(form.get("password") ?? "");
  if (password.length < 10) return { error: "Yeni şifrə ən azı 10 simvol olmalıdır." };
  if (password !== form.get("confirm")) return { error: "Yeni şifrələr eyni deyil." };
  await query("UPDATE users SET password_hash = $2 WHERE id = $1", [user.id, await hashPassword(password)]);
  await audit(user.id, "Öz şifrəsini dəyişdi", user.email);
  return { ok: "Şifrə dəyişdirildi." };
}
