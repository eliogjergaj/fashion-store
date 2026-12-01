import "server-only";
import { getBannersFor, getCatalogFor } from "./data/catalog";
import { localePath, type Locale } from "./i18n/config";
import { dictionaryFor } from "./i18n/dictionaries";
import type { Category, Gender } from "./types";

interface NavLink {
  label: string;
  href: string;
  emphasis?: boolean;
}
interface NavColumn {
  title: string;
  links: NavLink[];
}
interface NavPromo {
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

/** Builds the full navigation tree (in `lang`) from live categories, brands and menu banners. */
export async function getNavigation(lang: Locale): Promise<NavItem[]> {
  const t = dictionaryFor(lang).nav;
  const L = (path: string) => localePath(lang, path);
  const [{ categories, brands }, banners] = await Promise.all([getCatalogFor(lang), getBannersFor(lang)]);
  const cats = [...categories].sort((a, b) => a.sortOrder - b.sortOrder);

  const link = (gender: Gender | "all", c: Category): NavLink => ({
    label: c.name,
    href: L(gender === "all" ? `/collections/all?category=${c.slug}` : `/collections/${gender}?category=${c.slug}`),
  });

  const genderColumns = (g: "women" | "men"): NavColumn[] => {
    const mine = forGender(cats, g);
    const clothing = mine.filter((c) => c.department === "clothing");
    const other = mine.filter((c) => c.department !== "clothing");
    const half = Math.ceil(clothing.length / 2);
    return [
      {
        title: t.highlights,
        links: [
          { label: t.newArrivals, href: L(`/collections/new-in?gender=${g}`), emphasis: true },
          { label: t.bestSellers, href: L(`/collections/best-sellers?gender=${g}`) },
          { label: t.preorder, href: L(`/collections/preorder?gender=${g}`) },
          { label: t.sale, href: L(`/collections/sale?gender=${g}`) },
          { label: dictionaryFor(lang).common.viewAll, href: L(`/collections/${g}`) },
        ],
      },
      { title: t.clothing, links: clothing.slice(0, half).map((c) => link(g, c)) },
      { title: " ", links: clothing.slice(half).map((c) => link(g, c)) },
      { title: t.shoesAndAccessories, links: other.map((c) => link(g, c)) },
    ];
  };

  // Banner links are already localized by getBannersFor.
  const promo = (placement: "menu_women" | "menu_men"): NavPromo[] =>
    banners
      .filter((b) => b.placement === placement && b.imageUrl)
      .slice(0, 1)
      .map((b) => ({ image: b.imageUrl!, eyebrow: b.eyebrow, title: b.title, href: b.ctaHref || L("/"), cta: b.ctaLabel }));

  const clothing = cats.filter((c) => c.department === "clothing");
  const shoes = cats.filter((c) => c.department === "shoes");
  const accessories = cats.filter((c) => c.department === "accessories");
  const viewAll = dictionaryFor(lang).common.viewAll;

  const brandCols: NavColumn[] = [];
  const sortedBrands = [...brands].sort((a, b) => a.name.localeCompare(b.name));
  for (let i = 0; i < sortedBrands.length; i += 8) {
    brandCols.push({
      title: i === 0 ? t.brandsTitle : " ",
      links: sortedBrands.slice(i, i + 8).map((b) => ({ label: b.name, href: L(`/brands/${b.slug}`) })),
    });
  }
  brandCols.push({ title: " ", links: [{ label: t.allBrands, href: L("/brands"), emphasis: true }] });

  return [
    {
      label: t.newIn,
      href: L("/collections/new-in"),
      columns: [
        {
          title: t.newIn,
          links: [
            { label: t.allNew, href: L("/collections/new-in"), emphasis: true },
            { label: t.female, href: L("/collections/new-in?gender=women") },
            { label: t.male, href: L("/collections/new-in?gender=men") },
          ],
        },
        {
          title: t.byCategory,
          links: [
            { label: t.clothing, href: L("/collections/clothing?sort=newest") },
            { label: t.shoes, href: L("/collections/shoes?sort=newest") },
            { label: t.accessories, href: L("/collections/accessories?sort=newest") },
          ],
        },
      ],
    },
    { label: t.women, href: L("/collections/women"), columns: genderColumns("women"), promos: promo("menu_women") },
    { label: t.men, href: L("/collections/men"), columns: genderColumns("men"), promos: promo("menu_men") },
    {
      label: t.clothing,
      href: L("/collections/clothing"),
      columns: [
        { title: t.female, links: forGender(clothing, "women").map((c) => link("women", c)) },
        { title: t.male, links: forGender(clothing, "men").map((c) => link("men", c)) },
        { title: t.all, links: [{ label: t.allClothing, href: L("/collections/clothing"), emphasis: true }] },
      ],
    },
    {
      label: t.shoes,
      href: L("/collections/shoes"),
      columns: [
        {
          title: t.shoes,
          links: [
            { label: t.womensShoes, href: L("/collections/shoes?gender=women") },
            { label: t.mensShoes, href: L("/collections/shoes?gender=men") },
            ...shoes.filter((c) => c.slug !== "shoes").map((c) => link("all", c)),
            { label: viewAll, href: L("/collections/shoes"), emphasis: true },
          ],
        },
      ],
    },
    {
      label: t.accessories,
      href: L("/collections/accessories"),
      columns: [
        { title: t.accessories, links: [...accessories.map((c) => link("all", c)), { label: viewAll, href: L("/collections/accessories"), emphasis: true }] },
        {
          title: t.byGender,
          links: [
            { label: t.female, href: L("/collections/accessories?gender=women") },
            { label: t.male, href: L("/collections/accessories?gender=men") },
          ],
        },
      ],
    },
    { label: t.brands, href: L("/brands"), columns: brandCols },
    { label: t.preorder, href: L("/collections/preorder") },
    {
      label: t.sale,
      href: L("/collections/sale"),
      tone: "sale",
      columns: [
        {
          title: t.sale,
          links: [
            { label: t.allOffers, href: L("/collections/sale"), emphasis: true },
            { label: t.female, href: L("/collections/sale?gender=women") },
            { label: t.male, href: L("/collections/sale?gender=men") },
            { label: t.shoes, href: L("/collections/sale?category=shoes") },
          ],
        },
      ],
    },
  ];
}
