/**
 * Social profile links from env vars, validated so a typo can never send
 * customers to an unexpected site. Pure — unit tested in tests/i18n.test.ts.
 */

const HOSTS = {
  instagram: ["instagram.com"],
  tiktok: ["tiktok.com"],
  facebook: ["facebook.com", "fb.com"],
} as const;

export type SocialNetwork = keyof typeof HOSTS;

/** Returns a normalized https URL for the given network, or null if invalid. */
export function socialUrl(network: SocialNetwork, raw: string | null | undefined): string | null {
  const value = (raw ?? "").trim();
  if (!value) return null;
  let url: URL;
  try {
    url = new URL(/^https?:\/\//i.test(value) ? value : `https://${value}`);
  } catch {
    return null;
  }
  if (url.protocol !== "https:" && url.protocol !== "http:") return null;
  const host = url.hostname.toLowerCase().replace(/^www\.|^m\./, "");
  if (!HOSTS[network].some((h) => host === h)) return null;
  if (url.username || url.password) return null;
  url.protocol = "https:";
  url.hostname = `www.${host}`;
  return url.toString();
}
