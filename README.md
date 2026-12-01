# NOVARA — Dyqan mode me porosi përmes WhatsApp

Platformë e-commerce për veshje, këpucë dhe aksesorë ku **porosia dërgohet si mesazh WhatsApp** dhe konfirmohet manualisht nga biznesi. Pa pagesa online, pa llogari klientësh, pa ruajtje të të dhënave personale.

> Emri i dyqanit (“NOVARA”) është placeholder — ndryshohet me `NEXT_PUBLIC_STORE_NAME`. Markat dhe produktet demo janë fiktive; fotot demo janë nga Unsplash dhe duhen zëvendësuar me fotot tuaja.

**Teknologjitë:** Next.js 16 (App Router, Cache Components) · TypeScript · Tailwind CSS 4 · Lucide · Supabase (PostgreSQL, Auth, Storage, RLS) · Zod · React Hook Form · Vercel.

---

## 1. Nisja e shpejtë (lokalisht)

Kërkon Node.js ≥ 22.18.

```bash
npm install
cp .env.example .env.local      # plotësoni të paktën NEXT_PUBLIC_WHATSAPP_NUMBER
npm run dev                      # http://localhost:3000
```

Në Windows mund ta nisni edhe me dy klikime te **`Hap-Dyqanin.bat`** (hap serverin dhe browser-in).

Pa Supabase, faqja punon në **modalitet demo** (shirit bezhë sipër) me katalogun shembull nga `src/lib/demo/data.ts`. Paneli i adminit kërkon Supabase.

## 2. Konfigurimi i Supabase

1. Krijoni projekt në [supabase.com](https://supabase.com).
2. **SQL Editor** → ekzekutoni me radhë:
   - `supabase/migrations/0001_init.sql` — tabelat, RLS, bucket-i i fotove
   - `supabase/migrations/0002_admin_save_product.sql` — ruajtja atomike e produktit
   - `supabase/migrations/0003_stock_movements.sql` — lëvizjet e stokut (shitje/hyrje) me historik
   - `supabase/migrations/0004_translations.sql` — fushat në anglisht (produkte, kategori, koleksione, bannera, marka, ngjyra)
   - `supabase/seed.sql` — *(opsionale)* katalogu demo (41 produkte, markat, kategoritë, bannerat)
   - `supabase/demo-content-en.sql` — *(opsionale)* tekstet angleze të katalogut demo (plotëson vetëm fushat bosh)
   (ose me Supabase CLI: `supabase db push` dhe `supabase db reset`)
3. **Project Settings → API**: kopjoni `Project URL` dhe `publishable`/`anon` key në `.env.local`:
   ```
   NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
   ```
   Çelësi `service_role` **nuk përdoret** dhe nuk duhet vendosur askund në projekt.
4. **Krijoni administratorin:**
   - Authentication → Users → *Add user* (email + fjalëkalim, “Auto confirm”).
   - Authentication → Sign In / Providers → çaktivizoni **“Allow new users to sign up”** (askush s’mund të regjistrohet vetë).
   - SQL Editor:
     ```sql
     insert into public.profiles (id, email, role)
     select id, email, 'admin' from auth.users where email = 'admin@biznesi-juaj.com';
     ```
5. Hyni te `/admin/login`.

## 3. Numri i WhatsApp

`NEXT_PUBLIC_WHATSAPP_NUMBER` — format ndërkombëtar, **vetëm shifra**, pa `+` dhe pa hapësira (p.sh. `38344123456` për Kosovë, `355691234567` për Shqipëri). Nëse mungon ose është i pavlefshëm, butonat “Porosit përmes WhatsApp” çaktivizohen dhe shfaqet njoftim. Vlerat `NEXT_PUBLIC_*` futen në build — pas ndryshimit bëni redeploy.

## 3b. Dy gjuhë: shqip dhe anglisht

- **Shqip** (gjuha kryesore) mbetet në adresat origjinale: `/products/fustan`. **Anglisht**: `/en/products/fustan`. Butoni **SQ / EN** në krye (dhe në menunë mobile) hap të njëjtën faqe në gjuhën tjetër.
- Tekstet e ndërfaqes janë te `src/lib/i18n/dictionaries/sq.ts` dhe `en.ts` (testet kontrollojnë që të dyja kanë të njëjtat çelësa). Faqet informuese (transporti, kthimet, privatësia…) te `src/lib/info-pages.ts`.
- Përmbajtja nga databaza ka fusha opsionale **në anglisht** në admin (produkte, kategori, koleksione, bannera, marka, ngjyra). **Nëse lihen bosh, shfaqet teksti shqip** — asgjë nuk del bosh.
- Mesazhi i WhatsApp-it dërgohet në gjuhën e faqes ku ndodhet klienti. Paneli i adminit mbetet në shqip.
- Google: çdo faqe ka `hreflang` për të dyja gjuhët dhe sitemap-i përmban të dyja versionet.

## 3c. Instagram & TikTok

Vendosni `NEXT_PUBLIC_INSTAGRAM_URL` dhe `NEXT_PUBLIC_TIKTOK_URL` (p.sh. `https://www.instagram.com/emri`, `https://www.tiktok.com/@emri`) dhe bëni redeploy. Shfaqen butonat lundrues (mbi butonin e WhatsApp) dhe ikonat në footer. Linqet kontrollohen: pranohen vetëm adresa reale instagram.com / tiktok.com; një link i gabuar thjesht nuk shfaqet.

## 4. Publikimi në Vercel

1. Vendoseni projektin në GitHub dhe importojeni në Vercel (framework: Next.js, pa konfigurim shtesë).
2. Settings → Environment Variables: shtoni të gjitha vlerat nga `.env.example` (sidomos `NEXT_PUBLIC_SITE_URL=https://domeni-juaj.com` — përdoret për SEO, sitemap dhe linqet në mesazhin WhatsApp).
3. Deploy. Lidhni domenin te Settings → Domains.
4. Supabase → Authentication → URL Configuration: vendosni `Site URL` = domeni juaj.

**Kontrolli pas publikimit:** `/robots.txt`, `/sitemap.xml`, një faqe produkti (Open Graph), shtimi në shportë → mesazhi WhatsApp në telefon, hyrja në `/admin`.

---

## 5. Si funksionon porosia

1. Klienti zgjedh madhësinë/ngjyrën/sasinë (pa madhësi s’mund të shtojë në shportë).
2. Shporta ruhet në `localStorage` — vetëm referenca produktesh + një “snapshot” për shfaqje. **Asnjë e dhënë personale.**
3. Kur hapet shporta, çmimet dhe stoku **rikontrollohen në server** (`refreshCart`); artikujt pa stok përjashtohen nga mesazhi dhe sasitë kufizohen sipas stokut.
4. “Porosit përmes WhatsApp” është një link i vërtetë `https://wa.me/<numri>?text=<encodeURIComponent(mesazhi)>` që hapet në tab të ri (funksionon në telefon dhe kompjuter). Mesazhi përmban përshëndetjen, emrat, SKU-të, madhësitë, ngjyrat, sasitë, çmimet, totalin dhe linqet.
5. Pas klikimit shfaqet: *“Porosia nuk është dërguar ende — shtypni Dërgo në WhatsApp”*. Shporta **nuk fshihet automatikisht**; klienti mund ta pastrojë vetë pasi ta ketë dërguar.
6. Stoku **nuk rezervohet**. Administratori konfirmon në WhatsApp dhe e regjistron shitjen te **Admin → Lëvizjet e stokut** (stoku ulet automatikisht dhe ruhet historiku).

## 6. Paneli i administrimit (`/admin`)

| Seksioni | Çfarë bën |
|---|---|
| Dashboard | Produkte aktive/draft, pa stok, stok i ulët, në ulje, abonentë, vlera e stokut |
| Produktet | Kërkim e filtra; ndryshim statusi; Featured / New / Best Seller / Preorder me një klik; fshirje |
| Shto / Ndrysho produkt | Të dhënat, slug, SKU, marka, kategoria, gjinia, çmimi + promocional (përqindja llogaritet), foto (ngarkim, renditje, alt, ngjyrë), variante (gjenerator madhësi × ngjyrë, SKU, stok), koleksione |
| Stoku | Tabelë e të gjitha varianteve me +/−, filtra “stok i ulët” / “pa stok”, ruajtje në grup (regjistrohet si “Korrigjim”) |
| Lëvizjet e stokut | Shënohet vetëm sasia e shitur ose e hyrë; stoku llogaritet automatikisht. Nuk lejon shitje më shumë se stoku, ruan gjithçka ose asgjë, historik i pandryshueshëm, totale ditore (ora e Tiranës), eksport CSV |
| Çmimet & uljet | Ndryshim i shpejtë i çmimeve; ulje në % për produkte të zgjedhura, kategori, markë ose gjithçka; heqje uljesh |
| Kategoritë / Markat | CRUD me foto/logo; kategoritë ndërtojnë automatikisht mega menunë |
| Madhësitë & ngjyrat | Listat për gjeneratorin e varianteve |
| Bannerat | Hero slider, announcement bar, Sale, kampanja, fotot e mega menusë — me planifikim datash |
| Koleksionet | Koleksione të kuruara + zgjedhja e produkteve |
| Newsletter | Lista e abonentëve, fshirje, eksport CSV |

Çdo ndryshim në admin rifreskon menjëherë dyqanin (`updateTag`).

## 7. Siguria

- **Autentifikim:** Supabase Auth (email/fjalëkalim). Sesioni rifreskohet në `src/proxy.ts` (vetëm për `/admin`).
- **Autorizim në server:** çdo faqe admini dhe çdo Server Action verifikon JWT me `auth.getUser()` dhe rolin `admin` në `profiles` (`src/lib/auth.ts`).
- **Row Level Security** në çdo tabelë: publiku lexon vetëm produktet `active` (dhe fotot/variantet/stokun e tyre); vetëm `is_admin()` mund të shkruajë. Përdoruesit s’mund ta bëjnë veten admin. Newsletter: publiku vetëm `insert`, leximi vetëm për admin.
- **Storage:** bucket publik për lexim, ngarkim/fshirje vetëm për admin; vetëm JPG/PNG/WEBP/AVIF ≤ 8MB.
- **Validim me Zod** në çdo Server Action; URL-të e fotove pranohen vetëm nga Supabase Storage (ose Unsplash për demo).
- Kërkesat e admin-it shkojnë me sesionin e përdoruesit → RLS zbatohet edhe nëse kodi i serverit gabon.
- Header-a sigurie (HSTS, nosniff, frame-options, referrer-policy), `noindex` për `/admin`, mbrojtje nga CSV injection në eksport, honeypot në newsletter.

## 8. SEO & performanca

URL-të `/products/<slug>`, `/collections/<handle>`, `/brands/<slug>` · meta title/description dhe Open Graph për çdo faqe · JSON-LD `Product` me çmim dhe disponueshmëri · `sitemap.xml` dhe `robots.txt` dinamike · `next/image` (AVIF/WebP, lazy loading, `sizes`) · katalogu cache-ohet me `'use cache'` dhe pjesët dinamike transmetohen me Partial Prerendering · HTML semantik, breadcrumbs, `aria-*`, focus të dukshëm, `prefers-reduced-motion`.

## 9. Testet

```bash
npm run test       # WhatsApp (shqip + anglisht), filtrat/kërkimi, lëvizjet e stokut, gjuhët (fjalorët, linqet, përkthimi i katalogut), linqet sociale (39 teste)
npm run test:db    # Migrimet + seed në Postgres real (PGlite): RLS, të drejtat, RPC atomike, lëvizjet e stokut, fushat angleze (20 teste)
npm run lint && npm run typecheck && npm run build
```

Ndryshuat katalogun demo? Rigjeneroni seed-in: `npm run db:seed:generate`.

## 10. Struktura

```
src/
  app/[lang]/(store)/     dyqani (sq/en): faqja kryesore, collections, products, search, brands, cart, wishlist, info
  lib/i18n/               gjuhët: rregullat e adresave, fjalorët sq/en, përkthimi i katalogut
  proxy.ts                adresat e gjuhëve (sq pa prefiks, /en) + sesioni i adminit
  app/admin/              login, (panel)/… faqet e adminit, actions.ts (Server Actions)
  app/actions/            Server Actions publike (rifreskimi i shportës, kërkimi, newsletter)
  components/             layout, product, catalog, cart, home, admin, ui
  lib/whatsapp.ts         ndërtimi i mesazhit dhe linkut wa.me (i testuar)
  lib/catalog/query.ts    filtrat, facet-et, renditja, kërkimi (i testuar)
  lib/data/               leximi i katalogut (cache) dhe i të dhënave të adminit
  lib/supabase/           klientët (publik pa cookies, server, browser)
  lib/validation/         skemat Zod të adminit
  lib/config.ts           emri, monedha, transporti, njoftimet
  lib/info-pages.ts       tekstet e faqeve informuese (transporti, kthimet, privatësia…)
supabase/migrations/      skema + RLS + RPC
supabase/seed.sql         katalogu demo
tests/                    testet
```

## 11. Fazat e zhvillimit

| Faza | Statusi |
|---|---|
| 1. Konfigurimi & Design System | ✅ Tailwind theme (bardhë/zi/bezhë/gri), Jost + Cormorant, komponentë UI |
| 2. Homepage & Navigation | ✅ 18 seksionet, mega menu (hover desktop / click mobile), kërkim live |
| 3. Katalogu & faqja e produktit | ✅ filtra/renditje reale, galeri me zoom, lightbox, swipe, produkte të ngjashme |
| 4. Supabase & Admin | ✅ skema, RLS, storage, panel i plotë |
| 5. Shporta & Wishlist | ✅ localStorage, rikontroll çmimesh/stoku, kalim nga wishlist në shportë |
| 6. WhatsApp | ✅ nga produkti, shporta, drawer, mobile sticky bar, buton lundrues |
| 7. SEO, responsive, siguria | ✅ testuar në 360/390/768/1440px (dyqani dhe admini); teste RLS |
| 8. Deployment | ✅ Vercel (i lidhur me GitHub, publikim automatik) + Supabase |

## 12. Para se të shkoni live

- [ ] Vendosni emrin e vërtetë, numrin WhatsApp, domenin dhe rrjetet sociale në env.
- [ ] Plani: Vercel Hobby nuk lejon përdorim komercial (Pro për dyqan që shet); Supabase Free pezullohet pas ~1 jave pa aktivitet dhe s’ka backup automatik.
- [ ] Zëvendësoni fotot dhe produktet demo me katalogun tuaj (ose mos ekzekutoni `seed.sql`).
- [ ] Rishikoni tekstet e politikave te `src/lib/info-pages.ts` (transporti, kthimet, privatësia) sipas biznesit dhe ligjit vendas.
- [ ] Çaktivizoni sign-up publik në Supabase Auth dhe përdorni fjalëkalim të fortë për adminin.
