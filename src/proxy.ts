import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { SUPABASE_PUBLIC_KEY, SUPABASE_URL, isSupabaseConfigured } from "@/lib/supabase/env";
import { DEFAULT_LOCALE, LOCALES } from "@/lib/i18n/config";

/**
 * 1. /admin — refreshes the Supabase session cookie and performs an optimistic
 *    redirect to the login page. Real authorization (admin role) is enforced
 *    again on the server in every admin page and Server Action, and by Row
 *    Level Security in the database.
 * 2. Store — language routing. Albanian keeps the original URLs (/products/x is
 *    rewritten internally to /sq/products/x); English lives under /en/…;
 *    /sq/… is redirected to the clean URL so each page has one address.
 */
export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname === "/admin" || pathname.startsWith("/admin/")) return adminSession(request);

  // /sq/x → /x (permanent), so the default language never has two URLs.
  if (pathname === `/${DEFAULT_LOCALE}` || pathname.startsWith(`/${DEFAULT_LOCALE}/`)) {
    const url = request.nextUrl.clone();
    url.pathname = pathname.slice(DEFAULT_LOCALE.length + 1) || "/";
    return NextResponse.redirect(url, 308);
  }

  // Other locales are real path prefixes: /en, /en/…
  const prefixed = LOCALES.some((l) => l !== DEFAULT_LOCALE && (pathname === `/${l}` || pathname.startsWith(`/${l}/`)));
  if (prefixed) return NextResponse.next();

  // Everything else is the default language.
  const url = request.nextUrl.clone();
  url.pathname = `/${DEFAULT_LOCALE}${pathname === "/" ? "" : pathname}`;
  return NextResponse.rewrite(url);
}

async function adminSession(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const isLogin = pathname === "/admin/login";
  let response = NextResponse.next({ request });

  if (!isSupabaseConfigured) return response;

  const supabase = createServerClient(SUPABASE_URL, SUPABASE_PUBLIC_KEY, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      },
    },
  });

  const { data } = await supabase.auth.getClaims();
  const signedIn = Boolean(data?.claims?.sub);

  if (!signedIn && !isLogin) {
    const url = request.nextUrl.clone();
    url.pathname = "/admin/login";
    url.search = "";
    return NextResponse.redirect(url);
  }
  return response;
}

export const config = {
  matcher: [
    // Everything except Next.js internals and files with an extension
    // (sitemap.xml, robots.txt, icon.svg, apple-icon.png, images…).
    "/((?!_next/|.*\\.[a-zA-Z0-9]+$).*)",
  ],
};
