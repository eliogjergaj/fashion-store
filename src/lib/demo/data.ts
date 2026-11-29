/**
 * Demo catalog used when Supabase is not configured, and as the source for
 * supabase/seed.sql (see scripts/generate-seed.mts). Brands are fictional.
 * Photos are Unsplash placeholders — replace them with real product photos
 * from the admin panel before going live.
 */
import type { Banner, Brand, Catalog, Category, Collection, Department, Gender, Product, ProductVariant } from "../types";

const img = (id: string, w = 1200) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=80`;

export const PHOTOS = {
  tracksuitYellow: "1515886657613-9f3515b0c78f",
  rackLight: "1490481651871-ab68de25d43d",
  shopperCoat: "1483985988355-763728e1935b",
  storeInterior: "1441986300917-64674bd600d8",
  teesGreen: "1523381210434-271e8be1f52b",
  backpackNavy: "1553062407-98eeb64c6a62",
  watchWhite: "1523275335684-37898b6baf30",
  teeWhiteMan: "1521572163474-6864f9cf17ab",
  coatBlue: "1539109136881-3be0616acf4b",
  pantsStriped: "1509631179647-0177331693ae",
  dressFloral: "1496747611176-843222e1e57c",
  coatPlaid: "1485968579580-b6d095142e6e",
  bomberRust: "1591047139829-d91aecb6caea",
  leatherJacket: "1551028719-00167b16eac5",
  joggersPink: "1594633312681-425c7b97ccd1",
  hoodieGrey: "1556821840-3a63f95609a7",
  sweatWhite: "1620799140408-edc6dcb6d633",
  handbagRed: "1584917865442-de89df76afd3",
  suitNavy: "1507679799987-c73779587ccf",
  suitWalk: "1617137968427-85924c800a22",
  menFlatlay: "1490114538077-0a7f8cb49891",
  womanSunglasses: "1469334031218-e382a71b716b",
  rackStore: "1445205170230-053b83016050",
  heelsFloral: "1543163521-1bf539c55dd2",
  watchLeather: "1524805444758-089113d48a6d",
  sunglassesRound: "1511499767150-a48a237f0083",
  ponchoKnit: "1434389677669-e08b4cac3105",
  womanTeeBlack: "1503342217505-b0a15ec3261c",
  teesFolded: "1562157873-818bc0726f68",
  shirtWhiteTie: "1598033129183-c4f50c736f10",
  shirtsFlat: "1602810318383-e386cc2a3ccf",
  teeBlack: "1618354691373-d851c5c3a990",
  jeansDark: "1624378439575-d8705ad7ae80",
  teeBlackPrint: "1583743814966-8936f5b7be1a",
  teeBlue: "1564584217132-2271feaeb3c5",
  rackMinimal: "1551232864-3f0890e580d9",
  dressRedFlow: "1595777457583-95e059d581b8",
  dressRed: "1612336307429-8a898d10e223",
  dressPurple: "1566174053879-31528523f8ae",
  manBrownJacket: "1617114919297-3c8ddb01f599",
  boots: "1605812860427-4024433a70fd",
  manLeather: "1520975954732-35dd22299614",
  rackDenim: "1495121605193-b116b5b9c5fe",
  manBlackSuit: "1617127365659-c47fa864d8bc",
  denimJacket: "1611312449408-fcece27cdbb7",
  basketBag: "1590874103328-eac38a683ce7",
  leatherShoes: "1614252235316-8c857d38b5f4",
  manTeeBlack: "1622519407650-3df9883f76a5",
  suitCheck: "1594938298603-c8148c4dae35",
  manSweatPink: "1516826957135-700dedea698c",
} as const;

export const demoImage = (key: keyof typeof PHOTOS, w?: number) => img(PHOTOS[key], w);

// ---------------------------------------------------------------------------
// Brands (fictional)
// ---------------------------------------------------------------------------
const brandDefs: [string, string, string][] = [
  ["Atelier Nord", "atelier-nord", "Tailoring skandinave me linja të pastra."],
  ["Maison Ivo", "maison-ivo", "Elegancë mesdhetare për çdo ditë."],
  ["Vesta", "vesta", "Fustane dhe veshje feminine me detaje të kujdesshme."],
  ["Orra", "orra", "Aksesorë minimalistë dhe ora klasike."],
  ["Kalt Studio", "kalt-studio", "Streetwear premium me materiale të qëndrueshme."],
  ["Drift Denim", "drift-denim", "Xhinse me prerje moderne dhe pambuk organik."],
  ["Sela", "sela", "Këpucë lëkure të punuara me dorë."],
  ["Lumen & Co", "lumen-co", "Çanta dhe lëkurë artizanale."],
];
export const demoBrands: Brand[] = brandDefs.map(([name, slug, description], i) => ({
  id: `brand-${slug}`,
  name,
  slug,
  description,
  logoUrl: null,
  isFeatured: true,
  sortOrder: i,
}));

// ---------------------------------------------------------------------------
// Categories
// ---------------------------------------------------------------------------
const W: Gender[] = ["women"];
const M: Gender[] = ["men"];
const WM: Gender[] = ["women", "men"];
const catDefs: [string, string, Department, Gender[], keyof typeof PHOTOS][] = [
  ["Dresses", "dresses", "clothing", W, "dressRedFlow"],
  ["Tops", "tops", "clothing", W, "womanSunglasses"],
  ["Blouses", "blouses", "clothing", W, "ponchoKnit"],
  ["Hoodies", "hoodies", "clothing", M, "hoodieGrey"],
  ["T-Shirts", "t-shirts", "clothing", WM, "teeWhiteMan"],
  ["Shirts", "shirts", "clothing", WM, "shirtsFlat"],
  ["Jackets", "jackets", "clothing", WM, "leatherJacket"],
  ["Coats", "coats", "clothing", WM, "coatPlaid"],
  ["Jeans", "jeans", "clothing", WM, "jeansDark"],
  ["Pants", "pants", "clothing", WM, "pantsStriped"],
  ["Skirts", "skirts", "clothing", W, "dressFloral"],
  ["Shorts", "shorts", "clothing", M, "rackDenim"],
  ["Outfits", "outfits", "clothing", W, "tracksuitYellow"],
  ["Tracksuits", "tracksuits", "clothing", M, "manSweatPink"],
  ["Swimwear", "swimwear", "clothing", W, "womanSunglasses"],
  ["Shoes", "shoes", "shoes", WM, "heelsFloral"],
  ["Bags", "bags", "accessories", WM, "handbagRed"],
  ["Watches", "watches", "accessories", M, "watchLeather"],
  ["Accessories", "accessories", "accessories", WM, "sunglassesRound"],
];
export const demoCategories: Category[] = catDefs.map(([name, slug, department, genders, photo], i) => ({
  id: `cat-${slug}`,
  name,
  slug,
  department,
  genders,
  imageUrl: demoImage(photo, 800),
  sortOrder: i,
  isActive: true,
}));

// ---------------------------------------------------------------------------
// Collections
// ---------------------------------------------------------------------------
export const demoCollections: Collection[] = [
  { id: "col-winter-edit", title: "The Winter Edit", slug: "winter-edit", description: "Pallto, xhaketa dhe shtresa të ngrohta për ditët e ftohta.", imageUrl: demoImage("coatBlue"), isFeatured: true, sortOrder: 0 },
  { id: "col-evening", title: "Evening & Occasion", slug: "evening", description: "Fustane dhe kostume për mbrëmje të veçanta.", imageUrl: demoImage("dressPurple"), isFeatured: true, sortOrder: 1 },
  { id: "col-essentials", title: "Everyday Essentials", slug: "essentials", description: "Bazat e garderobës që vishen çdo ditë.", imageUrl: demoImage("teesFolded"), isFeatured: true, sortOrder: 2 },
];

// ---------------------------------------------------------------------------
// Products
// ---------------------------------------------------------------------------
const COLORS: Record<string, string> = {
  "E zezë": "#111111",
  "E bardhë": "#f5f5f2",
  Bezhë: "#d8c8b0",
  Gri: "#9a9a9a",
  Blu: "#27406b",
  "Blu e çelët": "#9fb7d4",
  "E kuqe": "#9b1c1c",
  Kafe: "#6b4226",
  Kamel: "#b88a57",
  Rozë: "#e4b6b4",
  "E gjelbër": "#556b4f",
  Vjollcë: "#5b2a5e",
  "Krem": "#efe6d6",
};

const APPAREL = ["XS", "S", "M", "L", "XL"];
const MEN_APPAREL = ["S", "M", "L", "XL", "XXL"];
const WAIST = ["28", "30", "32", "34", "36"];
const W_SHOES = ["36", "37", "38", "39", "40", "41"];
const M_SHOES = ["40", "41", "42", "43", "44", "45"];
const ONE = ["One Size"];

interface Def {
  name: string;
  brand: string;
  cat: string;
  gender: Gender;
  price: number;
  sale?: number;
  photos: (keyof typeof PHOTOS)[];
  sizes: string[];
  colors: string[];
  flags?: ("featured" | "new" | "best" | "preorder")[];
  collections?: string[];
  description: string;
  /** deterministic stock pattern seed */
  stock?: number;
  daysAgo: number;
}

const defs: Def[] = [
  { name: "Fustan Midi me Lule", brand: "vesta", cat: "dresses", gender: "women", price: 89, sale: 64, photos: ["dressFloral", "dressRedFlow"], sizes: APPAREL, colors: ["Krem"], flags: ["featured", "best"], collections: ["essentials"], description: "Fustan midi i lehtë me motive lulesh, prerje e rrjedhshme dhe rrip në bel. Ideal për ditë të ngrohta dhe raste gjysmë-formale.", daysAgo: 4 },
  { name: "Fustan Mbrëmjeje Satin", brand: "vesta", cat: "dresses", gender: "women", price: 149, photos: ["dressRed", "dressRedFlow"], sizes: APPAREL, colors: ["E kuqe", "E zezë"], flags: ["featured", "new"], collections: ["evening"], description: "Fustan i gjatë satin me shpatulla të strukturuara dhe çarje anësore. Material me shkëlqim të butë që bie natyrshëm mbi trup.", daysAgo: 1 },
  { name: "Fustan Off-Shoulder Velur", brand: "maison-ivo", cat: "dresses", gender: "women", price: 129, sale: 99, photos: ["dressPurple", "dressRed"], sizes: ["XS", "S", "M", "L"], colors: ["Vjollcë"], flags: ["best"], collections: ["evening"], description: "Fustan velur me dekolte off-shoulder dhe siluetë të ngushtë. Një zgjedhje e sofistikuar për mbrëmje.", stock: 2, daysAgo: 20 },
  { name: "Fustan i Gjatë Flowing", brand: "vesta", cat: "dresses", gender: "women", price: 119, photos: ["dressRedFlow", "dressRed"], sizes: APPAREL, colors: ["E kuqe"], flags: ["new", "preorder"], collections: ["evening"], description: "Fustan maxi me fund të gjerë që lëviz bukur në çdo hap. Mbërrin brenda 15 ditëve.", stock: 0, daysAgo: 0 },
  { name: "Top Bralette Thurje", brand: "kalt-studio", cat: "tops", gender: "women", price: 39, photos: ["womanSunglasses", "womanTeeBlack"], sizes: ["XS", "S", "M", "L"], colors: ["E gjelbër", "E zezë"], flags: ["new"], description: "Top i shkurtër me thurje teksturuar, i përshtatshëm për t'u kombinuar me xhaketa të gjera ose kostume.", daysAgo: 3 },
  { name: "Bluzë Poncho Thurje", brand: "maison-ivo", cat: "blouses", gender: "women", price: 69, sale: 49, photos: ["ponchoKnit", "rackLight"], sizes: ONE, colors: ["Krem"], flags: ["featured"], collections: ["essentials"], description: "Poncho e thurur me dorë me thekë në fund. Shtresë e lehtë për mbrëmjet e freskëta.", daysAgo: 30 },
  { name: "T-Shirt Grafik Oversize", brand: "kalt-studio", cat: "t-shirts", gender: "women", price: 35, photos: ["womanTeeBlack", "teeBlackPrint"], sizes: APPAREL, colors: ["E zezë"], flags: ["best"], collections: ["essentials"], description: "T-shirt pambuku 240gsm me printim grafik dhe prerje oversize.", daysAgo: 12 },
  { name: "Pallto Wool Oversize", brand: "atelier-nord", cat: "coats", gender: "women", price: 229, sale: 179, photos: ["coatBlue", "shopperCoat"], sizes: APPAREL, colors: ["Blu e çelët", "Bezhë"], flags: ["featured", "best"], collections: ["winter-edit"], description: "Pallto oversize nga leshi i përzier me kapuç të gjerë dhe xhepa anësorë. Shtresë statement për dimrin.", daysAgo: 8 },
  { name: "Pallto Kuadrate Classic", brand: "atelier-nord", cat: "coats", gender: "women", price: 199, photos: ["coatPlaid", "shopperCoat"], sizes: APPAREL, colors: ["Blu"], flags: ["new"], collections: ["winter-edit"], description: "Pallto me motiv kuadrati, kopsa me dy rreshta dhe astar të butë.", stock: 3, daysAgo: 2 },
  { name: "Pallto Bordo Elegante", brand: "maison-ivo", cat: "coats", gender: "women", price: 249, photos: ["shopperCoat", "coatPlaid"], sizes: ["XS", "S", "M", "L"], colors: ["E kuqe"], flags: ["featured"], collections: ["winter-edit", "evening"], description: "Pallto e gjatë me jakë të gjerë dhe rrip, nga leshi italian.", daysAgo: 15 },
  { name: "Xhaketë Lëkure Biker", brand: "kalt-studio", cat: "jackets", gender: "women", price: 189, photos: ["leatherJacket", "manLeather"], sizes: APPAREL, colors: ["E zezë"], flags: ["best", "featured"], collections: ["winter-edit"], description: "Xhaketë biker nga lëkurë e butë me zinxhirë metalikë dhe jakë klasike.", daysAgo: 25 },
  { name: "Pantallona të Gjera me Vija", brand: "maison-ivo", cat: "pants", gender: "women", price: 79, sale: 55, photos: ["pantsStriped", "rackMinimal"], sizes: APPAREL, colors: ["E zezë"], description: "Pantallona palazzo me vija vertikale dhe bel të lartë.", daysAgo: 40 },
  { name: "Pantallona Jogger Satin", brand: "vesta", cat: "pants", gender: "women", price: 59, photos: ["joggersPink", "pantsStriped"], sizes: APPAREL, colors: ["Rozë"], flags: ["new"], description: "Jogger satin me bel elastik dhe pranga në fund. Komoditet me pamje elegante.", daysAgo: 5 },
  { name: "Fund Midi Plisé", brand: "vesta", cat: "skirts", gender: "women", price: 65, photos: ["dressFloral", "rackLight"], sizes: APPAREL, colors: ["Krem", "E zezë"], description: "Fund midi plisé me lëvizje të lehtë, i kombinueshëm me bluza dhe triko.", daysAgo: 18 },
  { name: "Komplet Tuta Sport", brand: "kalt-studio", cat: "outfits", gender: "women", price: 95, sale: 75, photos: ["tracksuitYellow", "joggersPink"], sizes: APPAREL, colors: ["Kamel"], flags: ["best"], description: "Komplet me duks të shkurtër dhe pantallona jogger nga pambuku i krehur.", daysAgo: 22 },
  { name: "Takë me Motive Lulesh", brand: "sela", cat: "shoes", gender: "women", price: 139, photos: ["heelsFloral"], sizes: W_SHOES, colors: ["Blu"], flags: ["featured", "new"], collections: ["evening"], description: "Takë stiletto me printim lulesh dhe majë të mprehtë. Taka 10 cm.", daysAgo: 6 },
  { name: "Çantë Dore Lëkure", brand: "lumen-co", cat: "bags", gender: "women", price: 169, photos: ["handbagRed"], sizes: ONE, colors: ["E kuqe"], flags: ["featured", "best"], collections: ["evening"], description: "Çantë strukturuese nga lëkura e lëmuar me mbyllje metalike dhe rrip të heqshëm.", stock: 2, daysAgo: 10 },
  { name: "Çantë Kosh e Thurur", brand: "lumen-co", cat: "bags", gender: "women", price: 89, sale: 69, photos: ["basketBag"], sizes: ONE, colors: ["Kamel"], description: "Çantë e thurur me doreza lëkure, e përsosur për pushime dhe ditë verore.", daysAgo: 35 },
  { name: "Syze Dielli Round", brand: "orra", cat: "accessories", gender: "unisex", price: 79, photos: ["sunglassesRound", "womanSunglasses"], sizes: ONE, colors: ["E gjelbër"], flags: ["new"], description: "Syze dielli me skelet metalik të hollë dhe lente UV400.", daysAgo: 7 },

  // Men
  { name: "T-Shirt Pambuku Premium", brand: "kalt-studio", cat: "t-shirts", gender: "men", price: 29, photos: ["teeWhiteMan", "teesFolded"], sizes: MEN_APPAREL, colors: ["E bardhë", "E zezë", "Blu"], flags: ["best", "featured"], collections: ["essentials"], description: "T-shirt klasik nga pambuku organik 220gsm me jakë të përforcuar. Prerje regular.", daysAgo: 14 },
  { name: "T-Shirt Logo Minimal", brand: "kalt-studio", cat: "t-shirts", gender: "men", price: 32, photos: ["teeBlack", "manTeeBlack"], sizes: MEN_APPAREL, colors: ["E zezë"], flags: ["new"], collections: ["essentials"], description: "T-shirt i zi me logo të vogël të qëndisur në gjoks.", daysAgo: 2 },
  { name: "T-Shirt Typography", brand: "kalt-studio", cat: "t-shirts", gender: "men", price: 34, sale: 24, photos: ["teeBlackPrint", "teeBlack"], sizes: MEN_APPAREL, colors: ["E zezë"], description: "T-shirt me printim tipografik në gjoks, pambuk i butë.", daysAgo: 45 },
  { name: "T-Shirt Basic Blu", brand: "drift-denim", cat: "t-shirts", gender: "men", price: 25, photos: ["teeBlue", "teesGreen"], sizes: MEN_APPAREL, colors: ["Blu e çelët", "E gjelbër"], collections: ["essentials"], description: "T-shirt basic me ngjyrë të zbehtë, i lehtë dhe i freskët.", daysAgo: 28 },
  { name: "Këmishë Oxford e Bardhë", brand: "atelier-nord", cat: "shirts", gender: "men", price: 69, photos: ["shirtWhiteTie", "shirtsFlat"], sizes: MEN_APPAREL, colors: ["E bardhë", "Blu e çelët"], flags: ["best"], collections: ["essentials"], description: "Këmishë Oxford me jakë klasike, ideale për zyrë dhe raste formale.", daysAgo: 16 },
  { name: "Duks me Kapuç Heavyweight", brand: "kalt-studio", cat: "hoodies", gender: "men", price: 79, sale: 59, photos: ["hoodieGrey", "sweatWhite"], sizes: MEN_APPAREL, colors: ["Gri", "E zezë"], flags: ["best", "featured"], collections: ["winter-edit"], description: "Duks 400gsm me kapuç të dyfishtë dhe xhep kangur. Shumë i ngrohtë.", daysAgo: 11 },
  { name: "Duks Crewneck Bardhë", brand: "kalt-studio", cat: "hoodies", gender: "men", price: 65, photos: ["sweatWhite", "manSweatPink"], sizes: MEN_APPAREL, colors: ["E bardhë"], flags: ["new"], description: "Duks pa kapuç me qafë të rrumbullakët dhe pranga të thurura.", daysAgo: 3 },
  { name: "Xhaketë Bomber", brand: "atelier-nord", cat: "jackets", gender: "men", price: 139, photos: ["bomberRust", "manBrownJacket"], sizes: MEN_APPAREL, colors: ["Kamel"], flags: ["featured", "new"], collections: ["winter-edit"], description: "Xhaketë bomber e lehtë me zinxhir metalik dhe pranga elastike.", daysAgo: 1 },
  { name: "Xhaketë Lëkure Classic", brand: "kalt-studio", cat: "jackets", gender: "men", price: 259, sale: 209, photos: ["manLeather", "leatherJacket"], sizes: MEN_APPAREL, colors: ["E zezë"], flags: ["best"], collections: ["winter-edit"], description: "Xhaketë lëkure nga lëkurë qengji me astar të ngrohtë.", stock: 2, daysAgo: 33 },
  { name: "Xhaketë Xhins Sherpa", brand: "drift-denim", cat: "jackets", gender: "men", price: 119, photos: ["denimJacket", "rackDenim"], sizes: MEN_APPAREL, colors: ["Blu"], flags: ["featured"], collections: ["winter-edit"], description: "Xhaketë xhins me jakë kadife dhe astar sherpa.", daysAgo: 19 },
  { name: "Xhaketë Suede Kafe", brand: "maison-ivo", cat: "jackets", gender: "men", price: 199, photos: ["manBrownJacket", "bomberRust"], sizes: MEN_APPAREL, colors: ["Kafe"], flags: ["preorder"], description: "Xhaketë trucker nga suede e butë. Preorder — mbërrin për 2 javë.", stock: 0, daysAgo: 0 },
  { name: "Xhinse Slim Dark Wash", brand: "drift-denim", cat: "jeans", gender: "men", price: 89, photos: ["jeansDark", "rackDenim"], sizes: WAIST, colors: ["Blu"], flags: ["best"], collections: ["essentials"], description: "Xhinse slim fit nga denim 13oz me pak elasticitet. Larje e errët.", daysAgo: 26 },
  { name: "Xhinse Relaxed Light", brand: "drift-denim", cat: "jeans", gender: "men", price: 85, sale: 65, photos: ["manSweatPink", "rackDenim"], sizes: WAIST, colors: ["Blu e çelët"], description: "Xhinse me prerje relaxed dhe larje të çelët vintage.", daysAgo: 50 },
  { name: "Blazer Slim Navy", brand: "atelier-nord", cat: "jackets", gender: "men", price: 349, photos: ["suitWalk", "suitNavy"], sizes: ["46", "48", "50", "52", "54"], colors: ["Blu"], flags: ["featured"], collections: ["evening"], description: "Blazer nga leshi super 110s me prerje slim dhe jakë notch. Kombinohet me pantallonat përkatëse.", daysAgo: 9 },
  { name: "Blazer Kuadrate Prince of Wales", brand: "atelier-nord", cat: "jackets", gender: "men", price: 429, sale: 359, photos: ["suitCheck", "suitNavy"], sizes: ["46", "48", "50", "52"], colors: ["Blu"], flags: ["featured"], collections: ["evening"], description: "Blazer me motiv kuadrati Prince of Wales, dy kopsa dhe astar të plotë.", stock: 3, daysAgo: 21 },
  { name: "Blazer Tuxedo i Zi", brand: "maison-ivo", cat: "jackets", gender: "men", price: 399, photos: ["manBlackSuit", "suitNavy"], sizes: ["46", "48", "50", "52", "54"], colors: ["E zezë"], flags: ["new"], collections: ["evening"], description: "Blazer tuxedo me jakë satin, i përsosur për dasma dhe gala.", daysAgo: 4 },
  { name: "Tuta Sportive Komplet", brand: "kalt-studio", cat: "tracksuits", gender: "men", price: 110, photos: ["manSweatPink", "hoodieGrey"], sizes: MEN_APPAREL, colors: ["Rozë", "Gri"], description: "Komplet tuta me duks dhe jogger nga pambuk french terry.", daysAgo: 17 },
  { name: "Çizme Lëkure Work", brand: "sela", cat: "shoes", gender: "men", price: 159, photos: ["boots"], sizes: M_SHOES, colors: ["Kafe"], flags: ["best", "featured"], collections: ["winter-edit"], description: "Çizme pune nga lëkurë nubuk me shollë gome dhe qepje Goodyear.", daysAgo: 13 },
  { name: "Këpucë Derby Lëkure", brand: "sela", cat: "shoes", gender: "men", price: 149, sale: 119, photos: ["leatherShoes"], sizes: M_SHOES, colors: ["Kafe"], collections: ["evening"], description: "Këpucë derby nga lëkurë e lëmuar me shollë lëkure.", daysAgo: 38 },
  { name: "Çantë Shpine Urban", brand: "lumen-co", cat: "bags", gender: "men", price: 99, photos: ["backpackNavy"], sizes: ONE, colors: ["Blu"], flags: ["new"], description: "Çantë shpine rezistente ndaj ujit me ndarje për laptop 15\".", daysAgo: 6 },
  { name: "Orë Automatike Heritage", brand: "orra", cat: "watches", gender: "men", price: 289, photos: ["watchLeather", "menFlatlay"], sizes: ONE, colors: ["Kafe"], flags: ["featured", "best"], description: "Orë automatike me xham safiri, rrip lëkure dhe rezervë 40 orë.", stock: 3, daysAgo: 24 },
  { name: "Orë Minimal e Bardhë", brand: "orra", cat: "watches", gender: "unisex", price: 149, sale: 119, photos: ["watchWhite"], sizes: ONE, colors: ["E bardhë"], description: "Orë kuarci me dizajn minimal dhe rrip silikoni.", daysAgo: 42 },
];

function code(text: string, n: number) {
  return text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^A-Za-z]/g, "")
    .toUpperCase()
    .slice(0, n)
    .padEnd(n, "X");
}

function slug(text: string) {
  return text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

const BASE_DATE = Date.UTC(2026, 10, 25);

export const demoProducts: Product[] = defs.map((d, i) => {
  const brand = demoBrands.find((b) => b.slug === d.brand)!;
  const category = demoCategories.find((c) => c.slug === d.cat)!;
  const productSlug = slug(d.name);
  const sku = `${code(brand.name, 2)}-${code(category.slug, 3)}-${String(1001 + i)}`;
  const preorder = d.flags?.includes("preorder") ?? false;
  const variants: ProductVariant[] = [];
  d.colors.forEach((color, ci) => {
    d.sizes.forEach((size, si) => {
      let stock: number;
      if (d.stock !== undefined) stock = si === Math.min(1, d.sizes.length - 1) ? d.stock : 0;
      else stock = (i * 7 + si * 3 + ci * 5) % 9; // deterministic mix incl. some zeros
      variants.push({
        id: `var-${i}-${ci}-${si}`,
        sku: `${sku}-${code(color, 3)}-${size.replace(/\s+/g, "").toUpperCase()}`,
        size: size === "One Size" && d.sizes.length === 1 ? null : size,
        color,
        colorHex: COLORS[color] ?? null,
        stock: preorder ? 0 : stock,
        isActive: true,
      });
    });
  });
  return {
    id: `prod-${i + 1}`,
    name: d.name,
    slug: productSlug,
    sku,
    brand: { id: brand.id, name: brand.name, slug: brand.slug },
    category: { id: category.id, name: category.name, slug: category.slug, department: category.department },
    gender: d.gender,
    description: d.description,
    price: d.price,
    salePrice: d.sale ?? null,
    status: "active",
    isFeatured: d.flags?.includes("featured") ?? false,
    isNewArrival: d.flags?.includes("new") ?? d.daysAgo <= 7,
    isBestSeller: d.flags?.includes("best") ?? false,
    isPreorder: preorder,
    preorderNote: preorder ? "Mbërrin brenda 15 ditëve" : null,
    lowStockThreshold: 3,
    images: d.photos.map((p, pi) => ({
      id: `img-${i}-${pi}`,
      url: demoImage(p),
      alt: `${d.name} — ${brand.name}`,
      color: null,
      sortOrder: pi,
    })),
    variants,
    collectionSlugs: d.collections ?? [],
    createdAt: new Date(BASE_DATE - d.daysAgo * 86_400_000 - i * 60_000).toISOString(),
  };
});

// ---------------------------------------------------------------------------
// Banners
// ---------------------------------------------------------------------------
export const demoBanners: Banner[] = [
  { id: "b-ann-1", placement: "announcement", title: "Porositni përmes WhatsApp — konfirmim i shpejtë dhe personal", subtitle: null, eyebrow: null, imageUrl: null, mobileImageUrl: null, ctaLabel: null, ctaHref: null, theme: "dark", sortOrder: 0 },
  { id: "b-ann-2", placement: "announcement", title: "Winter Sale — deri në 30% ulje", subtitle: null, eyebrow: null, imageUrl: null, mobileImageUrl: null, ctaLabel: "Bli tani", ctaHref: "/collections/sale", theme: "dark", sortOrder: 1 },
  { id: "b-ann-3", placement: "announcement", title: "Transport falas për porositë mbi €80", subtitle: null, eyebrow: null, imageUrl: null, mobileImageUrl: null, ctaLabel: null, ctaHref: null, theme: "dark", sortOrder: 2 },
  { id: "b-hero-1", placement: "hero", eyebrow: "Koleksioni Dimër 2026", title: "Elegancë që zgjat përtej stinës", subtitle: "Pallto, xhaketa dhe shtresa të punuara me materiale të zgjedhura.", imageUrl: demoImage("shopperCoat", 2000), mobileImageUrl: demoImage("shopperCoat", 900), ctaLabel: "Zbulo koleksionin", ctaHref: "/collections/winter-edit", theme: "dark", sortOrder: 0 },
  { id: "b-hero-2", placement: "hero", eyebrow: "Men", title: "Tailoring për mbrëmjet e dimrit", subtitle: "Kostume, këmisha dhe aksesorë me prerje të përsosur.", imageUrl: demoImage("suitWalk", 2000), mobileImageUrl: demoImage("suitWalk", 900), ctaLabel: "Bli për meshkuj", ctaHref: "/collections/men", theme: "dark", sortOrder: 1 },
  { id: "b-hero-3", placement: "hero", eyebrow: "Evening", title: "Fustane për çdo rast të veçantë", subtitle: "Satin, velur dhe siluete që lënë përshtypje.", imageUrl: demoImage("dressPurple", 2000), mobileImageUrl: demoImage("dressPurple", 900), ctaLabel: "Bli për femra", ctaHref: "/collections/evening", theme: "dark", sortOrder: 2 },
  { id: "b-promo-1", placement: "promo", eyebrow: "Sale", title: "Deri në 30% ulje", subtitle: "Artikuj të përzgjedhur nga koleksioni i sezonit. Sasi e kufizuar.", imageUrl: demoImage("rackStore", 1800), mobileImageUrl: null, ctaLabel: "Shiko ofertat", ctaHref: "/collections/sale", theme: "dark", sortOrder: 0 },
  { id: "b-camp-1", placement: "campaign", eyebrow: "Kampanjë", title: "The Leather Story", subtitle: "Xhaketa dhe aksesorë lëkure.", imageUrl: demoImage("manLeather", 1200), mobileImageUrl: null, ctaLabel: "Zbulo", ctaHref: "/search?q=lekure", theme: "dark", sortOrder: 0 },
  { id: "b-camp-2", placement: "campaign", eyebrow: "Preorder", title: "Rezervo para të tjerëve", subtitle: "Artikujt e rinj që mbërrijnë së shpejti.", imageUrl: demoImage("dressRedFlow", 1200), mobileImageUrl: null, ctaLabel: "Shiko preorder", ctaHref: "/collections/preorder", theme: "dark", sortOrder: 1 },
  { id: "b-camp-3", placement: "campaign", eyebrow: "Essentials", title: "Bazat e garderobës", subtitle: "T-shirt, xhinse dhe këmisha për çdo ditë.", imageUrl: demoImage("teesFolded", 1200), mobileImageUrl: null, ctaLabel: "Bli tani", ctaHref: "/collections/essentials", theme: "dark", sortOrder: 2 },
  { id: "b-menu-w", placement: "menu_women", eyebrow: "New Season", title: "Pallto & Fustane", subtitle: null, imageUrl: demoImage("coatBlue", 700), mobileImageUrl: null, ctaLabel: "Bli tani", ctaHref: "/collections/women?sort=newest", theme: "dark", sortOrder: 0 },
  { id: "b-menu-m", placement: "menu_men", eyebrow: "New Season", title: "Tailoring & Outerwear", subtitle: null, imageUrl: demoImage("manBrownJacket", 700), mobileImageUrl: null, ctaLabel: "Bli tani", ctaHref: "/collections/men?sort=newest", theme: "dark", sortOrder: 0 },
];

export const demoCatalog: Catalog = {
  products: demoProducts,
  brands: demoBrands,
  categories: demoCategories,
  collections: demoCollections,
};
