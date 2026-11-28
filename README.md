# Karnegi Klub — yeni vebsayt

Karnegi Klub (Azərbaycan) üçün yeni sayt: natiqlik, ünsiyyət və şəxsi inkişaf təlimləri. Hazırkı mərhələ dizaynı göstərmək üçün **statik** versiyadır.

## Texnologiyalar

- **Next.js 16** (App Router, TypeScript) — bütün səhifələr statik generasiya olunur
- **PostgreSQL 17** — `docker-compose.yml`-də hazırdır, növbəti mərhələdə (admin panel, müraciətlər) qoşulacaq
- **Docker** — `Dockerfile` (standalone build) və `docker-compose.yml` (web + db)
- Şrift: Montserrat (`@fontsource-variable/montserrat`, saytın özündən yüklənir, Azərbaycan hərflərini tam dəstəkləyir). Endirim bannerində Gilroy (`src/fonts/`, “ə/Ə” hərfləri əlavə edilib). Gilroy kommersiya şriftidir, veb lisenziyası lazımdır

## İşə salmaq

```bash
npm install
npm run dev          # http://localhost:3000
```

Docker ilə:

```bash
cp .env.example .env
docker compose up --build
```

## Struktur

```
public/images/         logo, təlimçinin şəkilləri, qalereya/, musteriler/, stories/, tedbirler/
public/video/          ana səhifə videosu
src/
  proxy.ts             dil marşrutları: /... azərbaycanca, /ru/... rusca
  i18n.ts              dillər, lp() (linki dilə uyğunlaşdırır), səhifə metadata-sı
  app/[lang]/          bütün səhifələr hər iki dil üçün (layout, /, /telimler, /telimler/[slug],
                       /korporativ, /fikirler, /tedbirler, /qalereya, /videobloq, /haqqimizda, /elaqe)
  app/sitemap.ts       hər iki dilin ünvanları
  components/          Header (üst zolaq, dil düyməsi, menyu), Footer, Blocks, Stories, Events,
                       Promo, TrialPopup, ChatDemo, HeroVideo, WhatsAppButton, Motion
  content/site.ts      azərbaycanca məzmun: menyu, təlimlər, rəylər, story-lər, tədbirlər, endirim
  content/ru.ts        rusca məzmun (site.ts ilə eyni quruluş)
  content/ui.ts        düymə və səhifə mətnləri hər iki dildə
  fonts/               Gilroy (yalnız endirim bannerində)
```

## Dillər

- Azərbaycanca ünvanlar prefikssizdir (`/telimler`), rusca `/ru` ilə başlayır (`/ru/telimler`). `/az/...` prefikssiz ünvana yönləndirilir.
- Dil üst zolaqdakı AZ | RU düyməsi ilə dəyişir, eyni səhifənin digər dildəki versiyası açılır.
- Mətni dəyişəndə hər iki faylı yeniləyin: məzmun `site.ts` və `ru.ts`-də, interfeys mətnləri `ui.ts`-də. Şəkillər və linklər `ru.ts`-ə `site.ts`-dən gəlir.
- Rusca tərcümələri doğma dil daşıyıcısının yoxlaması tövsiyə olunur.

## SEO

- Hər təlimin ayrıca səhifəsi, başlığı və təsviri var
- `schema.org` strukturlaşdırılmış məlumatları (EducationalOrganization, Course)
- Avtomatik `sitemap.xml` və `robots.txt`
- `NEXT_PUBLIC_SITE_URL` dəyişəni ilə canonical ünvan
