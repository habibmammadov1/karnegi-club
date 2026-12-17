import "server-only";
import { createHash, randomBytes } from "node:crypto";
import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { query } from "@/db";

// Admin panelə giriş: email + şifrə, sessiya httpOnly cookie-də.
// Bazada tokenin özü yox, sha256-sı saxlanılır: baza sızsa belə sessiya oğurlanmır.

export type Role = "admin" | "editor";
export type User = { id: number; email: string; name: string; role: Role };

const COOKIE = "kk_admin";
const DAYS = 30;

const sha256 = (s: string) => createHash("sha256").update(s).digest("hex");

export const hashPassword = (password: string) => bcrypt.hash(password, 12);

let dummyHash: string | undefined;

export async function verifyLogin(email: string, password: string): Promise<User | null> {
  const [row] = await query<User & { password_hash: string }>(
    "SELECT id, email, name, role, password_hash FROM users WHERE email = $1",
    [email.trim().toLowerCase()],
  );
  // İstifadəçi tapılmasa da bcrypt işləyir ki, cavab müddətindən email-in olub-olmadığı bilinməsin
  dummyHash ??= await bcrypt.hash("dummy", 12);
  const ok = await bcrypt.compare(password, row?.password_hash ?? dummyHash);
  if (!row || !ok) return null;
  return { id: row.id, email: row.email, name: row.name, role: row.role };
}

export async function startSession(userId: number) {
  const token = randomBytes(32).toString("base64url");
  const expires = new Date(Date.now() + DAYS * 864e5);
  await query("INSERT INTO sessions (token_hash, user_id, expires_at) VALUES ($1, $2, $3)", [sha256(token), userId, expires]);
  await query("DELETE FROM sessions WHERE expires_at < now()");
  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires,
  });
}

export async function endSession() {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (token) await query("DELETE FROM sessions WHERE token_hash = $1", [sha256(token)]);
  jar.delete(COOKIE);
}

// Bir sorğu ərzində bir dəfə oxunur
export const currentUser = cache(async (): Promise<User | null> => {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  const [row] = await query<User>(
    "SELECT u.id, u.email, u.name, u.role FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.token_hash = $1 AND s.expires_at > now()",
    [sha256(token)],
  );
  return row ?? null;
});

// Səhifələrdə və hər server action-da çağırılır
export async function requireUser(role?: Role): Promise<User> {
  const user = await currentUser();
  if (!user) redirect("/admin/giris");
  if (role === "admin" && user.role !== "admin") redirect("/admin");
  return user;
}

export async function audit(userId: number, action: string, target: string) {
  await query("INSERT INTO audit_log (user_id, action, target) VALUES ($1, $2, $3)", [userId, action, target]);
}

// Şifrə sınama hücumlarına qarşı: bir IP-dən 15 dəqiqədə 10 uğursuz cəhd
const attempts = new Map<string, { n: number; until: number }>();

export function loginBlocked(ip: string) {
  const a = attempts.get(ip);
  return !!a && a.n >= 10 && a.until > Date.now();
}

export function loginFailed(ip: string) {
  const a = attempts.get(ip);
  const fresh = !a || a.until < Date.now();
  attempts.set(ip, { n: fresh ? 1 : a.n + 1, until: Date.now() + 15 * 60e3 });
}

export const loginSucceeded = (ip: string) => attempts.delete(ip);
