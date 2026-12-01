-- =============================================================================
-- OPTIONAL — English texts for the DEMO catalogue (seed.sql).
-- Run after 0004_translations.sql if you are still using the demo products.
-- Only fills English fields that are still empty: it never overwrites text you
-- have written in the admin. Safe to run more than once.
-- When you replace the demo products with real ones, you don't need this file.
-- =============================================================================

-- Colours (also in 0004; repeated here for fresh installs, where seed.sql adds
-- the colours after the migrations have run) ---------------------------------
update public.colors c set name_en = v.en
  from (values
    ('Krem', 'Cream'), ('E kuqe', 'Red'), ('E zezë', 'Black'), ('Vjollcë', 'Purple'),
    ('E gjelbër', 'Green'), ('Blu e çelët', 'Light blue'), ('Bezhë', 'Beige'), ('Blu', 'Blue'),
    ('Rozë', 'Pink'), ('Kamel', 'Camel'), ('E bardhë', 'White'), ('Gri', 'Grey'), ('Kafe', 'Brown')
  ) as v(sq, en)
 where c.name = v.sq and (c.name_en is null or c.name_en = '');

-- Banners (matched by their Albanian text) -----------------------------------
update public.banners b set
  title_en = coalesce(b.title_en, v.title_en),
  eyebrow_en = coalesce(b.eyebrow_en, v.eyebrow_en),
  subtitle_en = coalesce(b.subtitle_en, v.subtitle_en),
  cta_label_en = coalesce(b.cta_label_en, v.cta_en)
from (values
  ('announcement', 'Porositni përmes WhatsApp — konfirmim i shpejtë dhe personal', 'Order via WhatsApp — fast, personal confirmation', null, null, null),
  ('announcement', 'Winter Sale — deri në 30% ulje', 'Winter Sale — up to 30% off', null, null, 'Shop now'),
  ('announcement', 'Transport falas për porositë mbi €80', 'Free shipping on orders over €80', null, null, null),
  ('campaign', 'Bazat e garderobës', 'Wardrobe essentials', 'Essentials', 'T-shirts, jeans and shirts for every day.', 'Shop now'),
  ('campaign', 'The Leather Story', 'The Leather Story', 'Campaign', 'Leather jackets and accessories.', 'Discover'),
  ('campaign', 'Rezervo para të tjerëve', 'Reserve before anyone else', 'Preorder', 'New pieces arriving soon.', 'View preorder'),
  ('hero', 'Elegancë që zgjat përtej stinës', 'Elegance that outlasts the season', 'Winter Collection 2026', 'Coats, jackets and layers crafted from materials that keep you warm in style.', 'Discover the collection'),
  ('hero', 'Tailoring për mbrëmjet e dimrit', 'Tailoring for winter evenings', 'Men', 'Suits, shirts and accessories with a perfect cut.', 'Shop men'),
  ('hero', 'Fustane për çdo rast të veçantë', 'Dresses for every special occasion', 'Evening', 'Satin, velvet and silhouettes that make an impression.', 'Shop women'),
  ('menu_men', 'Tailoring & Outerwear', 'Tailoring & Outerwear', 'New Season', null, 'Shop now'),
  ('menu_women', 'Pallto & Fustane', 'Coats & Dresses', 'New Season', null, 'Shop now'),
  ('promo', 'Deri në 30% ulje', 'Up to 30% off', 'Sale', 'Selected pieces from this season''s collection. While stocks last.', 'See the offers')
) as v(placement, title_sq, title_en, eyebrow_en, subtitle_en, cta_en)
where b.placement = v.placement and b.title = v.title_sq;

-- Collections -------------------------------------------------------------------
update public.collections c set
  title_en = coalesce(c.title_en, v.title_en),
  description_en = coalesce(c.description_en, v.description_en)
from (values
  ('winter-edit', 'The Winter Edit', 'Coats, jackets and warm layers for cold days.'),
  ('evening', 'Evening & Occasion', 'Dresses and suits for special evenings.'),
  ('essentials', 'Everyday Essentials', 'Wardrobe basics to wear every day.')
) as v(slug, title_en, description_en)
where c.slug = v.slug;

-- Brands ------------------------------------------------------------------------
update public.brands b set description_en = v.en
from (values
  ('atelier-nord', 'Scandinavian tailoring with clean lines.'),
  ('maison-ivo', 'Mediterranean elegance for every day.'),
  ('vesta', 'Feminine dresses and clothing with careful details.'),
  ('orra', 'Minimalist accessories and classic watches.'),
  ('kalt-studio', 'Premium streetwear in durable materials.'),
  ('drift-denim', 'Modern-fit jeans in organic cotton.'),
  ('sela', 'Handmade leather shoes.'),
  ('lumen-co', 'Artisan bags and leather goods.')
) as v(slug, en)
where b.slug = v.slug and b.description_en is null;

-- Products (demo catalogue only, matched by slug) ------------------------------
update public.products p set
  name_en = coalesce(p.name_en, v.name_en),
  description_en = coalesce(p.description_en, v.description_en),
  preorder_note_en = coalesce(p.preorder_note_en, v.preorder_en)
from (values
  ('blazer-kuadrate-prince-of-wales', 'Prince of Wales Check Blazer', 'Prince of Wales check blazer with two buttons and a full lining.', null),
  ('blazer-slim-navy', 'Slim Navy Blazer', 'Super 110s wool blazer with a slim cut and notch lapels. Pairs with the matching trousers.', null),
  ('blazer-tuxedo-i-zi', 'Black Tuxedo Blazer', 'Tuxedo blazer with satin lapels, perfect for weddings and galas.', null),
  ('bluze-poncho-thurje', 'Knit Poncho', 'Hand-knitted poncho with a fringed hem. A light layer for cool evenings.', null),
  ('cante-dore-lekure', 'Leather Handbag', 'Structured bag in smooth leather with a metal clasp and a removable strap.', null),
  ('cante-kosh-e-thurur', 'Woven Basket Bag', 'Woven bag with leather handles, perfect for holidays and summer days.', null),
  ('cante-shpine-urban', 'Urban Backpack', 'Water-resistant backpack with a 15" laptop compartment.', null),
  ('cizme-lekure-work', 'Leather Work Boots', 'Nubuck leather work boots with a rubber sole and Goodyear welting.', null),
  ('duks-crewneck-bardhe', 'White Crewneck Sweatshirt', 'Crewneck sweatshirt with ribbed cuffs.', null),
  ('duks-me-kapuc-heavyweight', 'Heavyweight Hoodie', '400gsm hoodie with a double-lined hood and kangaroo pocket. Very warm.', null),
  ('fund-midi-plise', 'Pleated Midi Skirt', 'Pleated midi skirt with soft movement, easy to pair with blouses and knits.', null),
  ('fustan-i-gjate-flowing', 'Flowing Maxi Dress', 'Maxi dress with a full skirt that moves beautifully with every step. Arrives within 15 days.', 'Arrives within 15 days'),
  ('fustan-mbremjeje-satin', 'Satin Evening Dress', 'Long satin dress with structured shoulders and a side slit. A softly lustrous fabric that drapes naturally.', null),
  ('fustan-midi-me-lule', 'Floral Midi Dress', 'Light floral midi dress with a fluid cut and a waist tie. Ideal for warm days and semi-formal occasions.', null),
  ('fustan-off-shoulder-velur', 'Velvet Off-Shoulder Dress', 'Velvet dress with an off-shoulder neckline and a fitted silhouette. A sophisticated evening choice.', null),
  ('kemishe-oxford-e-bardhe', 'White Oxford Shirt', 'Oxford shirt with a classic collar, ideal for the office and formal occasions.', null),
  ('kepuce-derby-lekure', 'Leather Derby Shoes', 'Derby shoes in smooth leather with a leather sole.', null),
  ('komplet-tuta-sport', 'Sport Tracksuit Set', 'Set with a cropped sweatshirt and jogger trousers in combed cotton.', null),
  ('ore-automatike-heritage', 'Heritage Automatic Watch', 'Automatic watch with sapphire glass, a leather strap and a 40-hour power reserve.', null),
  ('ore-minimal-e-bardhe', 'White Minimal Watch', 'Quartz watch with a minimal design and a silicone strap.', null),
  ('pallto-bordo-elegante', 'Elegant Burgundy Coat', 'Long coat with a wide collar and belt, in Italian wool.', null),
  ('pallto-kuadrate-classic', 'Classic Check Coat', 'Check coat with double-breasted buttons and a soft lining.', null),
  ('pallto-wool-oversize', 'Oversized Wool Coat', 'Oversized coat in a wool blend with a wide collar and side pockets. A statement layer for winter.', null),
  ('pantallona-jogger-satin', 'Satin Jogger Trousers', 'Satin joggers with an elastic waist and cuffed hems. Comfort with an elegant look.', null),
  ('pantallona-te-gjera-me-vija', 'Wide-Leg Striped Trousers', 'Palazzo trousers with vertical stripes and a high waist.', null),
  ('syze-dielli-round', 'Round Sunglasses', 'Sunglasses with a thin metal frame and UV400 lenses.', null),
  ('t-shirt-basic-blu', 'Basic Blue T-Shirt', 'Basic T-shirt in a soft faded colour, light and fresh.', null),
  ('t-shirt-grafik-oversize', 'Oversized Graphic T-Shirt', '240gsm cotton T-shirt with a graphic print and an oversized fit.', null),
  ('t-shirt-logo-minimal', 'Minimal Logo T-Shirt', 'Black T-shirt with a small embroidered logo on the chest.', null),
  ('t-shirt-pambuku-premium', 'Premium Cotton T-Shirt', 'Classic T-shirt in 220gsm organic cotton with a reinforced collar. Regular fit.', null),
  ('t-shirt-typography', 'Typography T-Shirt', 'T-shirt with a typographic chest print, in soft cotton.', null),
  ('take-me-motive-lulesh', 'Floral Print Heels', 'Stiletto heels with a floral print and a pointed toe. 10 cm heel.', null),
  ('top-bralette-thurje', 'Knit Bralette Top', 'Cropped top in a textured knit, easy to pair with oversized jackets or suits.', null),
  ('tuta-sportive-komplet', 'Tracksuit Set', 'Tracksuit set with a sweatshirt and joggers in French terry cotton.', null),
  ('xhakete-bomber', 'Bomber Jacket', 'Lightweight bomber jacket with a metal zip and elastic cuffs.', null),
  ('xhakete-lekure-biker', 'Leather Biker Jacket', 'Biker jacket in soft leather with metal zips and a classic collar.', null),
  ('xhakete-lekure-classic', 'Classic Leather Jacket', 'Lambskin leather jacket with a warm lining.', null),
  ('xhakete-suede-kafe', 'Brown Suede Jacket', 'Trucker jacket in soft suede. Preorder — arrives in 2 weeks.', 'Arrives within 15 days'),
  ('xhakete-xhins-sherpa', 'Sherpa Denim Jacket', 'Denim jacket with a corduroy collar and sherpa lining.', null),
  ('xhinse-relaxed-light', 'Relaxed Light Jeans', 'Relaxed-fit jeans in a light vintage wash.', null),
  ('xhinse-slim-dark-wash', 'Slim Dark Wash Jeans', 'Slim-fit jeans in 13oz denim with a little stretch. Dark wash.', null)
) as v(slug, name_en, description_en, preorder_en)
where p.slug = v.slug;
