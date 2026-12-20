import "server-only";

// Telegram botu ilə qısa bildiriş. TELEGRAM_BOT_TOKEN və TELEGRAM_CHAT_ID yoxdursa, heç nə etmir.
// Xəta saytın işini dayandırmır: yalnız loqa yazılır.

export const tgEscape = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

export async function notifyTelegram(lines: string[]) {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chats = (process.env.TELEGRAM_CHAT_ID ?? "").split(",").map((s) => s.trim()).filter(Boolean);
  if (!token || !chats.length) return;
  await Promise.all(
    chats.map(async (chat_id) => {
      try {
        const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ chat_id, text: lines.join("\n"), parse_mode: "HTML", disable_web_page_preview: true }),
          signal: AbortSignal.timeout(8000),
        });
        if (!res.ok) console.error("Telegram bildirişi getmədi:", res.status, await res.text());
      } catch (e) {
        console.error("Telegram bildirişi getmədi:", (e as Error).message);
      }
    }),
  );
}
