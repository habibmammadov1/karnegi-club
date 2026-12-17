import { NextResponse, type NextRequest } from "next/server";

// Dil marşrutları:
//  /ru/...           → rusca səhifələr (olduğu kimi)
//  /az/...           → prefikssiz ünvana yönləndirilir (/az/telimler → /telimler)
//  qalan hər ünvan    → daxildə /az/... səhifəsinə ötürülür, brauzerdə ünvan dəyişmir
// Hər sorğuya x-lang başlığı əlavə olunur (məsələn, "tapılmadı" səhifəsi dili ondan bilir).
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const headers = new Headers(request.headers);

  if (pathname === "/ru" || pathname.startsWith("/ru/")) {
    headers.set("x-lang", "ru");
    return NextResponse.next({ request: { headers } });
  }

  if (pathname === "/az" || pathname.startsWith("/az/")) {
    const url = request.nextUrl.clone();
    url.pathname = pathname.slice(3) || "/";
    return NextResponse.redirect(url, 308);
  }

  headers.set("x-lang", "az");
  const url = request.nextUrl.clone();
  url.pathname = `/az${pathname === "/" ? "" : pathname}`;
  return NextResponse.rewrite(url, { request: { headers } });
}

export const config = {
  // Next-in daxili ünvanları (_next, __nextjs...), public faylları (nöqtəli adlar), api, admin panel
  // və yüklənən şəkillər (/uploads) istisnadır
  matcher: ["/((?!_next|__next|api|admin|uploads/|images/|video/|.*\\..*).*)"],
};
