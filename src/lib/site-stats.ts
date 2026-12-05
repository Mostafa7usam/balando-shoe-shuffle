import { supabase } from "@/integrations/supabase/client";

export type SiteStats = {
  productCount: number;
  storeCount: number;
} | null;

const CACHE_DURATION_MS = 60 * 60 * 1000;
let cache: { expiresAt: number; data: SiteStats } | null = null;

/**
 * Live counts for the homepage hero. Backed by the read-only Postgres function
 * public.get_site_stats(), which only sees public footwear rows.
 * Returns null when the lookup fails so the hero can fall back to copy without numbers.
 */
export async function fetchSiteStats(): Promise<SiteStats> {
  if (cache && cache.expiresAt > Date.now()) return cache.data;

  try {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data, error } = await (supabase as any).rpc("get_site_stats");
    if (error) throw error;

    const row = Array.isArray(data) ? data[0] : data;
    const productCount = Number(row?.product_count);
    const storeCount = Number(row?.store_count);
    const result: SiteStats =
      Number.isFinite(productCount) &&
      Number.isFinite(storeCount) &&
      productCount > 0 &&
      storeCount > 0
        ? { productCount, storeCount }
        : null;

    cache = { expiresAt: Date.now() + CACHE_DURATION_MS, data: result };
    return result;
  } catch (error) {
    console.error("[site stats]", error);
    return null;
  }
}

/** 18,508 -> 18,500 and 940 -> 900, so the hero never overstates the catalog. */
export function roundDownForDisplay(value: number): number {
  if (value >= 1000) return Math.floor(value / 500) * 500;
  if (value >= 100) return Math.floor(value / 100) * 100;
  return value;
}
