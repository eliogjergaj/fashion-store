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

Pa Supabase, faqja punon në **modalitet demo** (shirit bezhë sipër) me katalogun shembull nga `src/lib/demo/data.ts`. Paneli i adminit kërkon Supabase.

## 2. Konfigurimi i Supabase

1. Krijoni projekt në [supabase.com](https://supabase.com).
2. **SQL Editor** → ekzekutoni me radhë:
   - `supabase/migrations/0001_init.sql` — tabelat, RLS, bucket-i i fotove
   - `supabase/migrations/0002_admin_save_product.sql` — ruajtja atomike e produktit
   - `supabase/seed.sql` — *(opsionale)* katalogu demo (41 produkte, markat, kategoritë, bannerat)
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
6. Stoku **nuk rezervohet**. Administratori konfirmon në WhatsApp dhe zbret stokun te **Admin → Stoku**.

## 6. Paneli i administrimit (`/admin`)

| Seksioni | Çfarë bën |
|---|---|
| Dashboard | Produkte aktive/draft, pa stok, stok i ulët, në ulje, abonentë, vlera e stokut |
| Produktet | Kërkim e filtra; ndryshim statusi; Featured / New / Best Seller / Preorder me një klik; fshirje |
| Shto / Ndrysho produkt | Të dhënat, slug, SKU, marka, kategoria, gjinia, çmimi + promocional (përqindja llogaritet), foto (ngarkim, renditje, alt, ngjyrë), variante (gjenerator madhësi × ngjyrë, SKU, stok), koleksione |
| Stoku | Tabelë e të gjitha varianteve me +/−, filtra “stok i ulët” / “pa stok”, ruajtje në grup |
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
npm run test       # WhatsApp (kodimi, numri, mesazhi, totali) + motori i filtrave/renditjes/kërkimit
npm run test:db    # Migrimet + seed në Postgres real (PGlite): RLS, të drejtat, RPC atomik
npm run lint && npm run typecheck && npm run build
```

Ndryshuat katalogun demo? Rigjeneroni seed-in: `npm run db:seed:generate`.

## 10. Struktura

```
src/
  app/(store)/            dyqani: faqja kryesore, collections, products, search, brands, cart, wishlist, info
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
| 7. SEO, responsive, siguria | ✅ testuar në 360/390/768/1440px; teste RLS |
| 8. Deployment | ⏳ ndiqni seksionin 4 (kërkon llogaritë tuaja Vercel/Supabase) |

## 12. Para se të shkoni live

- [ ] Vendosni emrin e vërtetë, numrin WhatsApp, domenin dhe rrjetet sociale në env.
- [ ] Zëvendësoni fotot dhe produktet demo me katalogun tuaj (ose mos ekzekutoni `seed.sql`).
- [ ] Rishikoni tekstet e politikave te `src/lib/info-pages.ts` (transporti, kthimet, privatësia) sipas biznesit dhe ligjit vendas.
- [ ] Çaktivizoni sign-up publik në Supabase Auth dhe përdorni fjalëkalim të fortë për adminin.
