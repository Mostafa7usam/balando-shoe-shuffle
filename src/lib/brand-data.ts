import { supabase } from "@/integrations/supabase/client";
import { getBrand, type BrandConfig, type BrandModel } from "@/lib/brands";

const FEATURED_PRODUCT_COUNT = 24;
const PAGE_SIZE = 1000;
const MAX_PAGES = 8;
const CACHE_DURATION_MS = 60 * 60 * 1000;
const ADULT_SIZE_MIN = 36;
const ADULT_SIZE_MAX = 48;

export type ProductRow = {
  id: string | number;
  product_title: string;
  price: number | string | null;
  product_image_src: string | null;
  product_url: string | null;
  sizes: string[] | null;
  display_name: string | null;
  profile_pic_url: string | null;
};

export type StoreOffer = {
  storeName: string;
  productUrl: string | null;
  imageUrl: string;
  profilePicUrl: string | null;
  price: number;
};

export type FeaturedProduct = {
  key: string;
  title: string;
  minPrice: number;
  maxPrice: number;
  stores: StoreOffer[];
  cheapestOffer: StoreOffer;
};

export type ModelStats = {
  name: string;
  term: string;
  listings: number;
  medianPrice: number | null;
};

export type BrandData = {
  ok: true;
  totalListings: number;
  sellerCount: number;
  p10: number;
  p90: number;
  median: number;
  models: ModelStats[];
  products: FeaturedProduct[];
};

export type BrandLoadResult = BrandData | { ok: false };

const brandCache = new Map<string, { expiresAt: number; data: BrandData }>();

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function applyBaseFilters(q: any, match: string) {
  return q
    .eq("footwear", true)
    .ilike("product_title", `%${match}%`)
    .not("product_title", "ilike", "%replica%")
    .not("product_title", "ilike", "%kids%")
    .not("product_image_src", "is", null)
    .neq("product_image_src", "")
    .or("product_description.is.null,product_description.not.ilike.%replica%");
}

function parsePrice(value: number | string | null) {
  const parsed = Number(String(value ?? "").replace(/[^0-9.]/g, ""));
  return parsed > 0 ? parsed : null;
}

function getStoreName(value: string | null) {
  if (!value) return null;

  try {
    const hostname = new URL(value).hostname.toLowerCase().replace(/^www\./, "");
    if (hostname.endsWith(".myshopify.com")) {
      return hostname.slice(0, -".myshopify.com".length);
    }
    return hostname || null;
  } catch {
    return null;
  }
}

export function getProductUrl(value: string | null) {
  if (!value) return null;

  try {
    const url = new URL(value);
    if (url.protocol !== "http:" && url.protocol !== "https:") return null;
    if (url.protocol === "http:") url.protocol = "https:";
    return url.href;
  } catch {
    return null;
  }
}

function hasAdultSize(sizes: string[] | null) {
  return (sizes ?? []).some((size) => {
    const parsed = Number.parseFloat(size);
    return parsed >= ADULT_SIZE_MIN && parsed <= ADULT_SIZE_MAX;
  });
}

function median(values: number[]) {
  if (values.length === 0) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  const middleValue = sorted[middle];
  if (middleValue === undefined) return null;
  if (sorted.length % 2 !== 0) return middleValue;
  const lowerValue = sorted[middle - 1];
  return lowerValue === undefined ? null : (lowerValue + middleValue) / 2;
}

function percentile(values: number[], fraction: number) {
  const sorted = [...values].sort((a, b) => a - b);
  if (sorted.length === 0) return 0;
  const position = (sorted.length - 1) * fraction;
  const lowerIndex = Math.floor(position);
  const upperIndex = Math.ceil(position);
  const interpolation = position - lowerIndex;
  const lowerValue = sorted[lowerIndex] ?? 0;
  const upperValue = sorted[upperIndex] ?? lowerValue;
  return lowerValue + (upperValue - lowerValue) * interpolation;
}

function groupFeaturedProducts(
  rows: ProductRow[],
  modelsConfig: readonly BrandModel[],
): FeaturedProduct[] {
  const groups = new Map<
    string,
    { title: string; offers: StoreOffer[]; prices: number[]; hasAdultImageListing: boolean }
  >();

  for (const row of rows) {
    const title = row.product_title.trim().replace(/\s+/g, " ");
    const key = title.toLowerCase();
    if (!key) continue;

    const group = groups.get(key) ?? {
      title,
      offers: [],
      prices: [],
      hasAdultImageListing: false,
    };
    const price = parsePrice(row.price);
    const storeName = getStoreName(row.product_url);
    if (price !== null) group.prices.push(price);
    if (price !== null && storeName) {
      group.offers.push({
        storeName,
        productUrl: row.product_url,
        imageUrl: row.product_image_src ?? "",
        profilePicUrl: row.profile_pic_url,
        price,
      });
    }
    if (row.product_image_src && hasAdultSize(row.sizes)) {
      group.hasAdultImageListing = true;
    }
    groups.set(key, group);
  }

  const featuredGroups = Array.from(groups, ([key, group]) => {
    const uniqueOffers = new Map<string, StoreOffer>();
    for (const offer of group.offers) {
      const current = uniqueOffers.get(offer.storeName);
      if (!current || offer.price < current.price) uniqueOffers.set(offer.storeName, offer);
    }
    const stores = Array.from(uniqueOffers.values()).sort(
      (a, b) => a.price - b.price || a.storeName.localeCompare(b.storeName),
    );
    if (!group.hasAdultImageListing || stores.length === 0) return null;

    return {
      key,
      title: group.title,
      minPrice: Math.min(...group.prices),
      maxPrice: Math.max(...group.prices),
      stores,
      cheapestOffer: stores[0],
    };
  }).filter((group): group is FeaturedProduct => group !== null);

  const groupsByModel = modelsConfig.map((model) =>
    featuredGroups
      .filter((group) => group.title.toLowerCase().includes(model.term))
      .sort((a, b) => b.stores.length - a.stores.length || a.minPrice - b.minPrice),
  );
  const products: FeaturedProduct[] = [];
  const seenGroups = new Set<string>();

  for (
    let round = 0;
    products.length < FEATURED_PRODUCT_COUNT && round < featuredGroups.length;
    round += 1
  ) {
    for (const modelGroups of groupsByModel) {
      const group = modelGroups[round];
      if (!group || seenGroups.has(group.key)) continue;
      products.push(group);
      seenGroups.add(group.key);
      if (products.length === FEATURED_PRODUCT_COUNT) break;
    }
  }

  return products;
}

export function buildBrandResult(brand: BrandConfig, rows: ProductRow[]): BrandData {
  return buildListingResult(brand.models, rows);
}

// Shared by brand and category pages: stats, model/type breakdown and featured products.
export function buildListingResult(
  modelsConfig: readonly BrandModel[],
  rows: ProductRow[],
): BrandData {
  const prices = rows
    .map((row) => parsePrice(row.price))
    .filter((price): price is number => price !== null);
  const sellers = new Set(
    rows.map((row) => getStoreName(row.product_url)).filter((name): name is string => !!name),
  );
  const models: ModelStats[] = modelsConfig
    .map(({ name, term }) => {
      const modelRows = rows.filter((row) => row.product_title.toLowerCase().includes(term));
      const modelPrices = modelRows
        .map((row) => parsePrice(row.price))
        .filter((price): price is number => price !== null);
      return {
        name,
        term,
        listings: modelRows.length,
        medianPrice: median(modelPrices),
      };
    })
    .filter((model) => model.listings > 0)
    .sort((a, b) => b.listings - a.listings);

  return {
    ok: true,
    totalListings: rows.length,
    sellerCount: sellers.size,
    p10: percentile(prices, 0.1),
    p90: percentile(prices, 0.9),
    median: median(prices) ?? 0,
    models,
    products: groupFeaturedProducts(rows, modelsConfig),
  };
}

export async function loadBrandData(slug: string): Promise<BrandLoadResult> {
  const brand: BrandConfig | undefined = getBrand(slug);
  if (!brand) return { ok: false };
  const cached = brandCache.get(brand.slug);
  if (cached && cached.expiresAt > Date.now()) return cached.data;

  try {
    const rows = await fetchListingRows(brand.match, brand.name);
    if (!rows) return { ok: false };

    const result = buildBrandResult(brand, rows);
    brandCache.set(brand.slug, { expiresAt: Date.now() + CACHE_DURATION_MS, data: result });
    return result;
  } catch (error) {
    console.error(`Could not load ${brand.name} page data:`, error);
    return { ok: false };
  }
}

// Loads every matching listing (paged) for one lower-case title match.
export async function fetchListingRows(match: string, label: string): Promise<ProductRow[] | null> {
  const rows: ProductRow[] = [];

  for (let page = 0; page < MAX_PAGES; page += 1) {
    const start = page * PAGE_SIZE;
    const { data, error } = await applyBaseFilters(
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (supabase as any)
        .from("scraper_products")
        .select(
          "id, product_title, price, product_image_src, product_url, sizes, display_name, profile_pic_url",
        ),
      match,
    )
      .order("id", { ascending: true })
      .range(start, start + PAGE_SIZE - 1);

    if (error) {
      console.error(`Could not load ${label} listings:`, error);
      return null;
    }

    const pageRows = (data as ProductRow[] | null) ?? [];
    rows.push(...pageRows);
    if (pageRows.length < PAGE_SIZE) break;
  }

  return rows;
}
