import "server-only";
import path from "node:path";

// Admin paneldən yüklənən şəkillərin qovluğu. Docker-də ayrıca volume-a bağlanır.
export const UPLOAD_DIR = path.resolve(/* turbopackIgnore: true */ process.env.UPLOAD_DIR ?? "uploads");

// Faylın ilk baytlarına görə növü: uzantıya və brauzerin dediyinə güvənmirik
export function imageType(buf: Uint8Array): { ext: string; mime: string } | null {
  const b = (i: number) => buf[i];
  if (b(0) === 0xff && b(1) === 0xd8 && b(2) === 0xff) return { ext: "jpg", mime: "image/jpeg" };
  if (b(0) === 0x89 && b(1) === 0x50 && b(2) === 0x4e && b(3) === 0x47) return { ext: "png", mime: "image/png" };
  const ascii = (from: number, to: number) => String.fromCharCode(...buf.slice(from, to));
  if (ascii(0, 4) === "RIFF" && ascii(8, 12) === "WEBP") return { ext: "webp", mime: "image/webp" };
  if (ascii(4, 12) === "ftypavif") return { ext: "avif", mime: "image/avif" };
  return null;
}

export const MIME: Record<string, string> = { jpg: "image/jpeg", png: "image/png", webp: "image/webp", avif: "image/avif" };
