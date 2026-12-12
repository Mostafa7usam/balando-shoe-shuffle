import { supabase } from "@/integrations/supabase/client";

// Stores whose shoes are listed on waggado. Backed by the read-only Postgres
// function public.get_sellers(), which only returns public profile fields.
export type Seller = {
  username: string;
  instagramUrl: string;
  displayName: string | null;
  profilePicUrl: string | null;
  storeDomain: string;
  listingCount: number;
  followers: number | null;
};

const CACHE_DURATION_MS = 60 * 60 * 1000;
let cache: { expiresAt: number; data: Seller[] } | null = null;

// "https://www.parosstore.com/p/1" -> "parosstore.com"
export function normalizeDomain(value: string | null | undefined) {
  if (!value) return null;
  try {
    return new URL(value).hostname.toLowerCase().replace(/^www\./, "") || null;
  } catch {
    return null;
  }
}

const USERNAME = /^[a-z0-9._]{1,30}$/;

export function parseSellers(data: unknown): Seller[] {
  if (!Array.isArray(data)) return [];
  const sellers: Seller[] = [];
  type Row = {
    username?: unknown;
    display_name?: unknown;
    profile_pic_url?: unknown;
    store_domain?: unknown;
    listing_count?: unknown;
    followers?: unknown;
  };
  for (const row of data as Row[]) {
    const username = String(row.username ?? "").toLowerCase();
    const storeDomain = String(row.store_domain ?? "").toLowerCase();
    if (!USERNAME.test(username) || !storeDomain) continue;
    const followers = Number(row.followers);
    sellers.push({
      username,
      // Built here rather than trusted from the row, so links always go to Instagram.
      instagramUrl: `https://www.instagram.com/${username}/`,
      displayName: typeof row.display_name === "string" ? row.display_name.trim() || null : null,
      profilePicUrl:
        typeof row.profile_pic_url === "string" && row.profile_pic_url.startsWith("https://")
          ? row.profile_pic_url
          : null,
      storeDomain,
      listingCount: Number(row.listing_count) || 0,
      followers: Number.isFinite(followers) && followers > 0 ? followers : null,
    });
  }
  return sellers.sort(
    (a, b) => b.listingCount - a.listingCount || a.username.localeCompare(b.username),
  );
}

export async function fetchSellers(): Promise<Seller[]> {
  if (cache && cache.expiresAt > Date.now()) return cache.data;
  try {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data, error } = await (supabase as any).rpc("get_sellers");
    if (error) throw error;
    const sellers = parseSellers(data);
    cache = { expiresAt: Date.now() + CACHE_DURATION_MS, data: sellers };
    return sellers;
  } catch (error) {
    console.error("[sellers]", error);
    return [];
  }
}

export function findSeller(sellers: readonly Seller[], productUrl: string | null | undefined) {
  const domain = normalizeDomain(productUrl);
  if (!domain) return undefined;
  return sellers.find((seller) => seller.storeDomain === domain);
}
