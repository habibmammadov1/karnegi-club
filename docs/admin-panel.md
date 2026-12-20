# Admin panel

Ünvan: `/admin`. Yalnız Azərbaycan dilində. Sayt səhifələrinə link yoxdur.

## Nə idarə olunur

| Bölmə | Nə edir |
| --- | --- |
| Müraciətlər | Əlaqə formasından və sınaq dərsi pəncərəsindən gələn müraciətlər. Status: yeni → zəng edildi → yazıldı / imtina. Qeyd yazmaq olur. **Excel-ə yüklə** düyməsi seçilmiş filtrə uyğun CSV verir. |
| Təlimlər | Siyahı, əlavə et, redaktə et, sil. Mətnlər AZ və RU. |
| Tədbirlər | Afişa, tarix və başlama saatı, məkan, təsvir, link. Tədbir günü (Bakı vaxtı ilə) bitəndə saytdan özü gizlənir. |
| Endirim və sınaq dərsi | Endirim banneri (faiz, mətnlər, bitmə tarixi) və sınaq dərsi pəncərəsi (mətnlər, gecikmə). |
| Rəylər | Mətn, ad, vəzifə, foto, video linki. |
| Story-lər | Dairə (şəkil və ya qısa mətn) və slaydlar. |
| Qalereya | Şəkillər və alt mətnləri. |
| İstifadəçilər | Yalnız `admin` rolu: istifadəçi əlavə et, rolu dəyiş, sil. |
| Dəyişiklik tarixçəsi | Kim, nə vaxt, nəyi dəyişdi. |

## Necə qurulub

- **Baza:** PostgreSQL. Serverdə `DATABASE_URL` (docker-compose `db` servisi). Lokalda `DATABASE_URL` yoxdursa, `~/.karnegi-club/pglite` qovluğunda PGlite (fayla yazılan PostgreSQL) işləyir. Qovluq layihədən kənardadır, çünki OneDrive layihə qovluğunu kilidləyir; `PGLITE_DIR` ilə dəyişmək olar, heç nə quraşdırmaq lazım deyil.
- **Cədvəllər:** `users`, `sessions`, `leads`, `content`, `audit_log` (`src/db/schema.ts`). Sayt açılanda cədvəllər özü yaranır.
- **Məzmun:** hər bölmə `content` cədvəlində bir JSON sənədidir. Tərcümə olunan sahələr `{ az, ru }` şəklindədir. Bazada olmayan bölmə üçün sayt `src/content/site.ts` və `ru.ts`-dəki standart mətni göstərir.
- **Keş:** sayt məzmunu `content` teqi ilə keşlənir. Admin yadda saxlayanda keş dərhal yenilənir.
- **Şəkillər:** `UPLOAD_DIR` qovluğuna (standart `./uploads`) yazılır, `/uploads/...` ünvanı ilə verilir. Docker-də ayrıca volume-dur.
- **Giriş:** email + şifrə (bcrypt). Sessiya httpOnly cookie-də, bazada yalnız hash saxlanılır, 30 gün. Rollar: `admin` (hər şey + istifadəçilər) və `editor` (məzmun və müraciətlər). Hər server action sessiyanı özü yoxlayır.

## İlk işə salma

1. Serverdə `.env` faylını `.env.example`-dən yaradın: `POSTGRES_PASSWORD`, `DATABASE_URL` və `ADMIN_SETUP_CODE` (uzun təsadüfi sətir) yazın.
2. `docker compose up -d --build`
3. `/admin/giris` səhifəsini açın. Bazada istifadəçi yoxdursa, ilk admin yaratma forması çıxır və `ADMIN_SETUP_CODE` soruşulur.
4. Digər işçiləri **İstifadəçilər** bölməsindən əlavə edin.

## Telegram bildirişi

Yeni müraciət gələndə Telegram-a mesaj gedir: ad, telefon, təlim, haradan gəldiyi və admin panelə link.

1. Telegram-da **@BotFather** → `/newbot` → bota ad verin. Verdiyi tokeni saxlayın.
2. Bota (və ya botu əlavə etdiyiniz qrupa) istənilən mesaj yazın.
3. Brauzerdə `https://api.telegram.org/bot<TOKEN>/getUpdates` açın. `"chat":{"id": ...}` rəqəmi çat ID-sidir (qrupda mənfi rəqəmdir).
4. Vercel → Settings → Environment Variables (Production): `TELEGRAM_BOT_TOKEN` və `TELEGRAM_CHAT_ID`. Bir neçə çat üçün ID-ləri vergüllə yazın. Sonra Redeploy.

Dəyişənlər boşdursa, bildiriş göndərilmir; müraciət yenə bazaya yazılır.

## Çat köməkçisi (Gemini)

Saytdakı çat saytın bütün məzmununa (admin paneldə redaktə olunan) əsasən cavab verir. Cavabları Google Gemini yazır, pulsuz planda.

1. https://aistudio.google.com/apikey açın, Google hesabı ilə daxil olun, **Create API key** basın.
2. Vercel → Settings → Environment Variables (Production): `GEMINI_API_KEY`. Sonra Redeploy.

- Açar yoxdursa, pulsuz limit dolubsa və ya Gemini cavab vermirsə, çat sadə açar-söz cavablarına keçir.
- Bir ziyarətçi saatda 30 sualdan çox verə bilməz.
- Ziyarətçi qeydiyyat və ya qiymət istəyəndə çat ad və telefon soruşur. Müraciət "Çat köməkçisi" mənbəyi ilə Müraciətlər bölməsinə düşür və Telegram bildirişi gəlir.
- Pulsuz planda Google suallardan öz məhsullarını yaxşılaşdırmaq üçün istifadə edə bilər. Bu, məxfilik siyasətində yazılıb. Ad və telefon Google-a getmir.

## Şifrəni unutduqda

- **Redaktor:** admin onun şifrəsini **İstifadəçilər** bölməsindən yeniləyir.
- **Admin:** girişdəki **Şifrəni unutmusunuz?** linki → email, bərpa kodu (`ADMIN_SETUP_CODE`) və yeni şifrə. Köhnə sessiyalar bağlanır, dəyişiklik tarixçəyə yazılır. Kod səhv olanda giriş cəhdi kimi sayılır (15 dəqiqədə 10 cəhd).

Lokalda (`npm run dev`) heç nə lazım deyil: baza `~/.karnegi-club/pglite`-də özü yaranır, kod soruşulmur.

Bazaya köçürmə ayrıca addım deyil: bölmə ilk dəfə admin paneldə yadda saxlananda saytdakı indiki mətnlər bazaya yazılır.

## Vercel haqqında

Hazırda sayt Vercel-dədir, baza isə Azure-dakı `the9thway-pg` serverindədir (ayrıca `karnegi` bazası və `karnegi_app` istifadəçisi).

- Baza və istifadəçi `scripts/azure-db-setup.ps1` ilə yaradılır. Skript admin şifrəsini soruşur və Vercel üçün `DATABASE_URL` və `ADMIN_SETUP_CODE` dəyərlərini çıxarır. Bunları Vercel-in Environment Variables bölməsinə özünüz yazırsınız.
- `vercel.json` funksiyaları Stokholma (`arn1`) qoyur, çünki baza Sweden Central-dadır. Uzaq regionda hər sorğu gecikərdi.
- Vercel-də disk yalnız oxumaq üçündür, ona görə paneldən şəkil yükləmə orada işləmir. Şəklin linkini yazmaq olar. Şəkil yükləmə öz serverdə (Docker) və ya ayrıca fayl saxlama qoşulanda işləyəcək.
