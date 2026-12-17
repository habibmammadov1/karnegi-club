import { randomBytes } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { currentUser } from "@/lib/auth";
import { imageType, UPLOAD_DIR } from "@/lib/uploads";

// Admin paneldən şəkil yükləmə. Cavab: { url: "/uploads/2026/abc.jpg" }
const MAX = 8 * 1024 * 1024;

export async function POST(request: Request) {
  if (!(await currentUser())) return Response.json({ error: "Giriş tələb olunur." }, { status: 401 });
  // Vercel-də disk yalnız oxumaq üçündür: şəkil yükləmə öz serverdə (Docker volume) işləyir
  if (process.env.VERCEL)
    return Response.json({ error: "Bu serverdə şəkil yükləmə hələ yoxdur. Şəklin linkini (məsələn /images/...) yazın." }, { status: 501 });

  const file = (await request.formData()).get("file");
  if (!(file instanceof File)) return Response.json({ error: "Fayl seçilməyib." }, { status: 400 });
  if (file.size > MAX) return Response.json({ error: "Şəkil 8 MB-dan böyük olmamalıdır." }, { status: 400 });

  const buf = new Uint8Array(await file.arrayBuffer());
  const type = imageType(buf);
  if (!type) return Response.json({ error: "Yalnız JPG, PNG, WebP və AVIF şəkillər qəbul olunur." }, { status: 400 });

  const year = String(new Date().getFullYear());
  const name = `${randomBytes(9).toString("base64url")}.${type.ext}`;
  await mkdir(path.join(UPLOAD_DIR, year), { recursive: true });
  await writeFile(path.join(/* turbopackIgnore: true */ UPLOAD_DIR, year, name), buf);
  return Response.json({ url: `/uploads/${year}/${name}` });
}
