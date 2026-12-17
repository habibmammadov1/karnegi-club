import { readFile } from "node:fs/promises";
import path from "node:path";
import { MIME, UPLOAD_DIR } from "@/lib/uploads";

// Yüklənmiş şəkilləri verir. Fayl adları təsadüfidir və dəyişmir, ona görə uzun müddət keşlənir.
export async function GET(_: Request, { params }: { params: Promise<{ path: string[] }> }) {
  const parts = (await params).path;
  const file = path.resolve(UPLOAD_DIR, ...parts);
  const ext = path.extname(file).slice(1).toLowerCase();
  if (!file.startsWith(UPLOAD_DIR + path.sep) || !MIME[ext]) return new Response("Not found", { status: 404 });
  try {
    return new Response(await readFile(file), {
      headers: { "Content-Type": MIME[ext], "Cache-Control": "public, max-age=31536000, immutable", "X-Content-Type-Options": "nosniff" },
    });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}
