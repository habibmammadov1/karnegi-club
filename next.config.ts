import type { NextConfig } from "next";

const dev = process.env.NODE_ENV !== "production";

// Təhlükəsizlik başlıqları. Saytın bütün faylları (şəkil, video, şrift) öz domenindədir;
// kənardan yalnız əlaqə səhifəsindəki Google Maps xəritəsi (iframe) yüklənir.
// Next.js hidratasiya üçün daxili <script> yazır, ona görə 'unsafe-inline' lazımdır.
// Yeni kənar xidmət (analitika, çat, video) qoşulanda onun domenini buraya əlavə edin.
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${dev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self' data:",
  "media-src 'self'",
  `connect-src 'self'${dev ? " ws:" : ""}`,
  "frame-src https://www.google.com",
  "frame-ancestors 'none'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  ...(dev ? [] : ["upgrade-insecure-requests"]),
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: csp },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=()" },
];

// Köhnə WordPress saytının (karnegi.az) ünvanları: Google-dakı linklər və mövqe yeni səhifələrə keçsin.
// Eyni adlı səhifələr (/elaqe, /telimler, /haqqimizda ...) yönləndirmə tələb etmir.
// Mağaza, səbət, demo dərslər kimi şablon qalıqları qəsdən 404 verir.
const oldSite: [string, string][] = [
  ["/natiqlik-kursu", "/telimler/xarizmatik-natiq"],
  ["/mind-map-beyin-xeritesi-kursu", "/telimler/beyin-xeritesi"],
  ["/ideyalar-generatoru-kursu", "/telimler/ideyalar-generatoru"],
  ["/time-management-treninqi", "/telimler/time-management"],
  ["/effektiv-satish-telimi", "/telimler/effektiv-satis"],
  ["/stressin-idare-edilmesi-treninqi", "/telimler/stress-management"],
  ["/bio-lecturer", "/haqqimizda"],
  ["/faq", "/"],
  ["/home-learning", "/"],
  ["/courses-grid", "/telimler"],
  ["/home-courses", "/telimler"],
  ["/gallery/:path*", "/qalereya"],
  ["/gallery_category/:path*", "/qalereya"],
  ["/testimonials/:path*", "/fikirler"],
  ["/testimonials_category/:path*", "/fikirler"],
];

const nextConfig: NextConfig = {
  async redirects() {
    return oldSite.map(([source, destination]) => ({ source, destination, permanent: true }));
  },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
  // Docker üçün kiçik, müstəqil build
  output: "standalone",
  poweredByHeader: false,
  // PGlite (lokal baza) WASM faylını öz qovluğundan oxuyur, bundle edilməməlidir
  serverExternalPackages: ["@electric-sql/pglite"],
};

export default nextConfig;
