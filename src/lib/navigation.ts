import "server-only";
import { getBanners, getCatalog } from "./data/catalog";
import type { Category, Gender } from "./types";

export interface NavLink {
  label: string;
  href: string;
  emphasis?: boolean;
}
export interface NavColumn {
  title: string;
  links: NavLink[];
}
export interface NavPromo {
  image: string;
  eyebrow: string | null;
  title: string;
  href: string;
  cta: string | null;
}
export interface NavItem {
  label: string;
  href: string;
  tone?: "sale";
  columns?: NavColumn[];
  promos?: NavPromo[];
}

const forGender = (cats: Category[], g: Gender) => cats.filter((c) => c.genders.includes(g));
const link = (gender: Gender | "all", c: Category): NavLink => ({
  label: c.name,
  href: gender === "all" ? `/collections/all?category=${c.slug}` : `/collections/${gender}?category=${c.slug}`,
});

function genderColumns(cats: Category[], g: "women" | "men"): NavColumn[] {
  const mine = forGender(cats, g);
  const clothing = mine.filter((c) => c.department === "clothing");
  const other = mine.filter((c) => c.department !== "clothing");
  const half = Math.ceil(clothing.length / 2);
  return [
    {
      title: "Highlights",
      links: [
        { label: "New Arrivals", href: `/collections/new-in?gender=${g}`, emphasis: true },
        { label: "Best Sellers", href: `/collections/best-sellers?gender=${g}` },
        { label: "Preorder", href: `/collections/preorder?gender=${g}` },
        { label: "Sale", href: `/collections/sale?gender=${g}` },
        { label: "Shiko të gjitha", href: `/collections/${g}` },
      ],
    },
    { title: "Clothing", links: clothing.slice(0, half).map((c) => link(g, c)) },
    { title: " ", links: clothing.slice(half).map((c) => link(g, c)) },
    { title: "Shoes & Accessories", links: other.map((c) => link(g, c)) },
  ];
}

/** Builds the full navigation tree from live categories, brands and menu banners. */
export async function getNavigation(): Promise<NavItem[]> {
  const [{ categories, brands }, banners] = await Promise.all([getCatalog(), getBanners()]);
  const cats = [...categories].sort((a, b) => a.sortOrder - b.sortOrder);
  const promo = (placement: "menu_women" | "menu_men"): NavPromo[] =>
    banners
      .filter((b) => b.placement === placement && b.imageUrl)
      .slice(0, 1)
      .map((b) => ({ image: b.imageUrl!, eyebrow: b.eyebrow, title: b.title, href: b.ctaHref || "/", cta: b.ctaLabel }));

  const clothing = cats.filter((c) => c.department === "clothing");
  const shoes = cats.filter((c) => c.department === "shoes");
  const accessories = cats.filter((c) => c.department === "accessories");

  const brandCols: NavColumn[] = [];
  const sortedBrands = [...brands].sort((a, b) => a.name.localeCompare(b.name));
  for (let i = 0; i < sortedBrands.length; i += 8) {
    brandCols.push({
      title: i === 0 ? "Markat" : " ",
      links: sortedBrands.slice(i, i + 8).map((b) => ({ label: b.name, href: `/brands/${b.slug}` })),
    });
  }
  brandCols.push({ title: " ", links: [{ label: "Të gjitha markat", href: "/brands", emphasis: true }] });

  return [
    {
      label: "New In",
      href: "/collections/new-in",
      columns: [
        {
          title: "New In",
          links: [
            { label: "Të gjitha risitë", href: "/collections/new-in", emphasis: true },
            { label: "Femra", href: "/collections/new-in?gender=women" },
            { label: "Meshkuj", href: "/collections/new-in?gender=men" },
          ],
        },
        {
          title: "Sipas kategorisë",
          links: [
            { label: "Clothing", href: "/collections/clothing?sort=newest" },
            { label: "Shoes", href: "/collections/shoes?sort=newest" },
            { label: "Accessories", href: "/collections/accessories?sort=newest" },
          ],
        },
      ],
    },
    {
      label: "Women",
      href: "/collections/women",
      columns: genderColumns(cats, "women"),
      promos: promo("menu_women"),
    },
    {
      label: "Men",
      href: "/collections/men",
      columns: genderColumns(cats, "men"),
      promos: promo("menu_men"),
    },
    {
      label: "Clothing",
      href: "/collections/clothing",
      columns: [
        { title: "Femra", links: forGender(clothing, "women").map((c) => link("women", c)) },
        { title: "Meshkuj", links: forGender(clothing, "men").map((c) => link("men", c)) },
        { title: "Të gjitha", links: [{ label: "Shiko të gjitha veshjet", href: "/collections/clothing", emphasis: true }] },
      ],
    },
    {
      label: "Shoes",
      href: "/collections/shoes",
      columns: [
        {
          title: "Shoes",
          links: [
            { label: "Këpucë për femra", href: "/collections/shoes?gender=women" },
            { label: "Këpucë për meshkuj", href: "/collections/shoes?gender=men" },
            ...shoes.filter((c) => c.slug !== "shoes").map((c) => link("all", c)),
            { label: "Shiko të gjitha", href: "/collections/shoes", emphasis: true },
          ],
        },
      ],
    },
    {
      label: "Accessories",
      href: "/collections/accessories",
      columns: [
        { title: "Accessories", links: [...accessories.map((c) => link("all", c)), { label: "Shiko të gjitha", href: "/collections/accessories", emphasis: true }] },
        {
          title: "Sipas gjinisë",
          links: [
            { label: "Femra", href: "/collections/accessories?gender=women" },
            { label: "Meshkuj", href: "/collections/accessories?gender=men" },
          ],
        },
      ],
    },
    { label: "Brands", href: "/brands", columns: brandCols },
    { label: "Preorder", href: "/collections/preorder" },
    {
      label: "Sale",
      href: "/collections/sale",
      tone: "sale",
      columns: [
        {
          title: "Sale",
          links: [
            { label: "Të gjitha ofertat", href: "/collections/sale", emphasis: true },
            { label: "Femra", href: "/collections/sale?gender=women" },
            { label: "Meshkuj", href: "/collections/sale?gender=men" },
            { label: "Shoes", href: "/collections/sale?category=shoes" },
          ],
        },
      ],
    },
  ];
}
