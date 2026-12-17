# Admin panel

Ünvan: `/admin`. Yalnız Azərbaycan dilində. Sayt səhifələrinə link yoxdur.

## Nə idarə olunur

| Bölmə | Nə edir |
| --- | --- |
| Müraciətlər | Əlaqə formasından və sınaq dərsi pəncərəsindən gələn müraciətlər. Status: yeni → zəng edildi → yazıldı / imtina. Qeyd yazmaq olur. |
| Təlimlər | Siyahı, əlavə et, redaktə et, sil. Mətnlər AZ və RU. |
| Tədbirlər | Afişa, tarix, saat, məkan, təsvir, link. |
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

Lokalda (`npm run dev`) heç nə lazım deyil: baza `~/.karnegi-club/pglite`-də özü yaranır, kod soruşulmur.

Bazaya köçürmə ayrıca addım deyil: bölmə ilk dəfə admin paneldə yadda saxlananda saytdakı indiki mətnlər bazaya yazılır.

## Vercel haqqında

Admin panel bazaya ehtiyac duyur, Vercel-də isə baza yoxdur. Ona görə bu iş `admin-panel` budağındadır və sayt öz serverə (Docker) köçənə qədər `main`-ə birləşdirilməməlidir.
