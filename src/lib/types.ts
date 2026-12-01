export type Gender = "women" | "men" | "unisex";
type ProductStatus = "draft" | "active" | "archived";
export type Department = "clothing" | "shoes" | "accessories";
export type BannerPlacement = "hero" | "promo" | "campaign" | "announcement" | "menu_women" | "menu_men";

export const BANNER_PLACEMENTS: { value: BannerPlacement; label: string; hint: string }[] = [
  { value: "hero", label: "Hero (slider kryesor)", hint: "Foto e madhe në krye të faqes kryesore. 2000×1100px." },
  { value: "announcement", label: "Announcement bar", hint: "Vetëm teksti (titulli) + link opsional." },
  { value: "promo", label: "Sale & Offers", hint: "Banner i gjerë i seksionit të ofertave." },
  { value: "campaign", label: "Promotional campaign", hint: "Pllakat e kampanjave (deri në 3)." },
  { value: "menu_women", label: "Mega menu — Women", hint: "Foto në menunë Women. 700×875px." },
  { value: "menu_men", label: "Mega menu — Men", hint: "Foto në menunë Men. 700×875px." },
];

export interface Brand {
  id: string;
  name: string;
  slug: string;
  logoUrl: string | null;
  description: string | null;
  /** Optional English translations (fall back to the Albanian field). */
  descriptionEn?: string | null;
  isFeatured: boolean;
  sortOrder: number;
}

export interface Category {
  id: string;
  name: string;
  nameEn?: string | null;
  slug: string;
  department: Department;
  /** Which gender menus this category appears in. */
  genders: Gender[];
  imageUrl: string | null;
  sortOrder: number;
  isActive: boolean;
}

export interface ProductImage {
  id: string;
  url: string;
  alt: string | null;
  /** Optional: image belongs to a specific colour. */
  color: string | null;
  sortOrder: number;
}

export interface ProductVariant {
  id: string;
  sku: string;
  size: string | null;
  color: string | null;
  colorHex: string | null;
  stock: number;
  isActive: boolean;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  sku: string;
  brand: Pick<Brand, "id" | "name" | "slug"> | null;
  category: Pick<Category, "id" | "name" | "slug" | "department"> | null;
  gender: Gender;
  description: string;
  nameEn?: string | null;
  descriptionEn?: string | null;
  preorderNoteEn?: string | null;
  price: number;
  salePrice: number | null;
  status: ProductStatus;
  isFeatured: boolean;
  isNewArrival: boolean;
  isBestSeller: boolean;
  isPreorder: boolean;
  preorderNote: string | null;
  lowStockThreshold: number;
  images: ProductImage[];
  variants: ProductVariant[];
  collectionSlugs: string[];
  createdAt: string;
}

export interface Banner {
  id: string;
  title: string;
  subtitle: string | null;
  eyebrow: string | null;
  titleEn?: string | null;
  subtitleEn?: string | null;
  eyebrowEn?: string | null;
  ctaLabelEn?: string | null;
  imageUrl: string | null;
  mobileImageUrl: string | null;
  ctaLabel: string | null;
  ctaHref: string | null;
  placement: BannerPlacement;
  theme: "light" | "dark";
  sortOrder: number;
}

export interface Collection {
  id: string;
  title: string;
  slug: string;
  description: string | null;
  titleEn?: string | null;
  descriptionEn?: string | null;
  imageUrl: string | null;
  isFeatured: boolean;
  sortOrder: number;
}

/** Colour option with its English name, used to translate variant colours. */
export interface ColorOption {
  name: string;
  nameEn: string | null;
  hex: string | null;
}

export interface Catalog {
  products: Product[];
  brands: Brand[];
  categories: Category[];
  collections: Collection[];
  colors?: ColorOption[];
}

/** What the browser stores for a cart line — no personal data, only references. */
export interface CartLine {
  productId: string;
  variantId: string;
  quantity: number;
  /** Display snapshot so the cart renders instantly; refreshed from the server. */
  snapshot: {
    slug: string;
    name: string;
    brand: string | null;
    sku: string;
    size: string | null;
    color: string | null;
    unitPrice: number;
    image: string | null;
  };
}

