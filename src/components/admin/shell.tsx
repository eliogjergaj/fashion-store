"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowLeftRight,
  BadgePercent,
  Boxes,
  ExternalLink,
  FolderTree,
  GalleryHorizontalEnd,
  LayoutDashboard,
  Layers,
  LogOut,
  Mail,
  Menu,
  Package,
  Palette,
  Plus,
  Sparkles,
  Star,
  Tag,
  TrendingUp,
  X,
} from "lucide-react";
import { useState, type ReactNode } from "react";
import { signOut } from "@/app/admin/actions";
import { siteConfig } from "@/lib/config";

const groups = [
  {
    title: "Përmbledhje",
    items: [{ href: "/admin", label: "Dashboard", icon: LayoutDashboard }],
  },
  {
    title: "Katalogu",
    items: [
      { href: "/admin/products", label: "Produktet", icon: Package },
      { href: "/admin/products/new", label: "Shto produkt", icon: Plus },
      { href: "/admin/inventory", label: "Stoku", icon: Boxes },
      { href: "/admin/stock-movements", label: "Lëvizjet e stokut", icon: ArrowLeftRight },
      { href: "/admin/pricing", label: "Çmimet & uljet", icon: BadgePercent },
      { href: "/admin/categories", label: "Kategoritë", icon: FolderTree },
      { href: "/admin/brands", label: "Markat", icon: Tag },
      { href: "/admin/attributes", label: "Madhësitë & ngjyrat", icon: Palette },
    ],
  },
  {
    title: "Merchandising",
    items: [
      { href: "/admin/banners", label: "Bannerat", icon: GalleryHorizontalEnd },
      { href: "/admin/collections", label: "Koleksionet", icon: Layers },
      { href: "/admin/products?flag=featured", label: "Featured", icon: Star },
      { href: "/admin/products?flag=best", label: "Best Sellers", icon: TrendingUp },
      { href: "/admin/products?flag=new", label: "New Arrivals", icon: Sparkles },
    ],
  },
  {
    title: "Marketing",
    items: [{ href: "/admin/newsletter", label: "Newsletter", icon: Mail }],
  },
];

export function AdminShell({ email, children }: { email: string; children: ReactNode }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const isActive = (href: string) => {
    if (href.includes("?")) return false;
    if (href === "/admin") return pathname === "/admin";
    if (href === "/admin/products") return pathname === href || (pathname.startsWith(`${href}/`) && pathname !== "/admin/products/new");
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const nav = (
    <nav className="flex h-full flex-col" aria-label="Menuja e administrimit">
      <div className="flex h-16 items-center justify-between border-b border-paper/10 px-5">
        <Link href="/admin" className="display text-xl tracking-[0.3em]">
          {siteConfig.name}
        </Link>
        <button className="lg:hidden" onClick={() => setOpen(false)} aria-label="Mbyll menunë">
          <X className="size-5" />
        </button>
      </div>
      <div className="flex-1 overflow-y-auto px-3 py-4">
        {groups.map((g) => (
          <div key={g.title} className="mb-5">
            <p className="px-3 pb-2 text-[0.62rem] tracking-[0.14em] text-paper/40 uppercase">{g.title}</p>
            <ul className="space-y-0.5">
              {g.items.map((item) => {
                const active = isActive(item.href);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={() => setOpen(false)}
                      className={`flex items-center gap-3 px-3 py-2 text-sm transition-colors ${active ? "bg-paper/10 text-paper" : "text-paper/65 hover:bg-paper/5 hover:text-paper"}`}
                      aria-current={active ? "page" : undefined}
                    >
                      <item.icon className="size-4" strokeWidth={1.5} />
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>
      <div className="space-y-2 border-t border-paper/10 p-4 text-xs text-paper/60">
        <Link href="/" target="_blank" className="flex items-center gap-2 hover:text-paper">
          <ExternalLink className="size-3.5" /> Shiko dyqanin
        </Link>
        <p className="truncate" title={email}>
          {email}
        </p>
        <form action={signOut}>
          <button type="submit" className="flex items-center gap-2 hover:text-paper">
            <LogOut className="size-3.5" /> Dil
          </button>
        </form>
      </div>
    </nav>
  );

  return (
    <div className="lg:grid lg:grid-cols-[240px_minmax(0,1fr)]">
      <aside className="sticky top-0 hidden h-dvh bg-ink text-paper lg:block">{nav}</aside>
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-ink/40" onClick={() => setOpen(false)} />
          <aside className="relative h-full w-64 animate-slide-in-left bg-ink text-paper">{nav}</aside>
        </div>
      )}
      <div className="min-w-0">
        <div className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-stone-200 bg-paper px-4 lg:hidden">
          <button onClick={() => setOpen(true)} aria-label="Hap menunë">
            <Menu className="size-5" />
          </button>
          <span className="display text-lg tracking-[0.25em]">{siteConfig.name}</span>
        </div>
        <main className="mx-auto max-w-[1400px] p-4 md:p-8">{children}</main>
      </div>
    </div>
  );
}

export function PageHeader({ title, description, actions }: { title: string; description?: string; actions?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-2xl font-medium tracking-tight">{title}</h1>
        {description && <p className="mt-1 text-sm text-stone-500">{description}</p>}
      </div>
      {actions && <div className="flex gap-2">{actions}</div>}
    </div>
  );
}
