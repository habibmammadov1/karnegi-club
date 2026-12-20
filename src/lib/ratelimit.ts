import "server-only";
import { query } from "@/db";

// Bazada saxlanan sayğac: Vercel-də hər server nüsxəsinin öz yaddaşı olduğu üçün limit bazada olmalıdır.
// Sabit pəncərə: ilk sorğudan `seconds` saniyə ərzində sayılır, sonra sıfırlanır.
// Baza xəta versə, limit heç kimi bloklamır (xəta loqa yazılır).

export async function hit(key: string, limit: number, seconds: number): Promise<boolean> {
  try {
    const [row] = await query<{ n: number }>(
      `INSERT INTO rate_limits (key, n, reset_at) VALUES ($1, 1, now() + $2::int * interval '1 second')
       ON CONFLICT (key) DO UPDATE SET
         n = CASE WHEN rate_limits.reset_at < now() THEN 1 ELSE rate_limits.n + 1 END,
         reset_at = CASE WHEN rate_limits.reset_at < now() THEN EXCLUDED.reset_at ELSE rate_limits.reset_at END
       RETURNING n`,
      [key, seconds],
    );
    // Köhnə sətirləri arabir təmizlə
    if (Math.random() < 0.02) await query("DELETE FROM rate_limits WHERE reset_at < now() - interval '1 day'");
    return Number(row?.n ?? 0) > limit;
  } catch (e) {
    console.error("Limit yoxlanmadı:", (e as Error).message);
    return false;
  }
}

// Sayğacı artırmadan yoxlayır (login: yalnız uğursuz cəhdlər sayılır)
export async function over(key: string, limit: number): Promise<boolean> {
  try {
    const [row] = await query<{ n: number }>("SELECT n FROM rate_limits WHERE key = $1 AND reset_at > now()", [key]);
    return Number(row?.n ?? 0) >= limit;
  } catch (e) {
    console.error("Limit yoxlanmadı:", (e as Error).message);
    return false;
  }
}

export async function reset(key: string) {
  await query("DELETE FROM rate_limits WHERE key = $1", [key]).catch(() => {});
}
