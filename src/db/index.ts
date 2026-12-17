import "server-only";
import { mkdir } from "node:fs/promises";
import { homedir } from "node:os";
import path from "node:path";
import { SCHEMA } from "./schema";

// Bazaya qoşulma. DATABASE_URL varsa adi PostgreSQL (serverdə docker-compose "db"),
// yoxdursa lokal inkişaf üçün PGlite: fayla yazılan PostgreSQL. Qovluq layihədən kənardadır
// (~/.karnegi-club/pglite), çünki OneDrive layihə qovluğunu kilidləyir və bazanı korlayır.
// PGLITE_DIR ilə dəyişmək olar.
// Hər iki halda eyni funksiya: query("SELECT ... $1", [dəyər]) → sətirlər.

type Row = Record<string, unknown>;
type Runner = (text: string, params: unknown[]) => Promise<Row[]>;

async function connect(): Promise<Runner> {
  const url = process.env.DATABASE_URL;
  if (url) {
    const postgres = (await import("postgres")).default;
    // Vercel-də hər funksiya nüsxəsi öz qoşulmasını açır: bazanın qoşulma limitini doldurmamaq üçün 1
    const sql = postgres(url, { max: process.env.VERCEL ? 1 : 5, idle_timeout: 20 });
    await sql.unsafe(SCHEMA);
    return (text, params) => sql.unsafe(text, params as never[]) as unknown as Promise<Row[]>;
  }
  if (process.env.NODE_ENV === "production") throw new Error("DATABASE_URL təyin edilməyib");
  const { PGlite } = await import("@electric-sql/pglite");
  const dir = process.env.PGLITE_DIR ?? path.join(homedir(), ".karnegi-club", "pglite");
  await mkdir(dir, { recursive: true });
  const db = new PGlite(dir);
  await db.exec(SCHEMA);
  return async (text, params) => (await db.query<Row>(text, params)).rows;
}

// Dev-də hot reload zamanı qoşulma təkrarlanmasın deyə globalda saxlanılır
const g = globalThis as unknown as { __db?: Promise<Runner> };

export async function query<T = Row>(text: string, params: unknown[] = []): Promise<T[]> {
  g.__db ??= connect().catch((e) => {
    g.__db = undefined;
    throw e;
  });
  return (await (await g.__db)(text, params)) as T[];
}
