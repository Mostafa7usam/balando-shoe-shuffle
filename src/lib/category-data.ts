import {
  buildListingResult,
  fetchListingRows,
  type BrandData,
  type BrandLoadResult,
  type ProductRow,
} from "@/lib/brand-data";
import { getCategory, type CategoryConfig } from "@/lib/categories";

const CACHE_DURATION_MS = 60 * 60 * 1000;
const categoryCache = new Map<string, { expiresAt: number; data: BrandData }>();

export async function loadCategoryData(slug: string): Promise<BrandLoadResult> {
  const category: CategoryConfig | undefined = getCategory(slug);
  if (!category) return { ok: false };
  const cached = categoryCache.get(category.slug);
  if (cached && cached.expiresAt > Date.now()) return cached.data;

  try {
    // One query per match term, then de-duplicate by id (a title can match several terms).
    const results = await Promise.all(
      category.matches.map((match) => fetchListingRows(match, category.name)),
    );
    if (results.some((rows) => rows === null)) return { ok: false };

    const byId = new Map<string, ProductRow>();
    for (const rows of results) {
      for (const row of rows ?? []) byId.set(String(row.id), row);
    }

    const result = buildListingResult(category.groups, Array.from(byId.values()));
    categoryCache.set(category.slug, {
      expiresAt: Date.now() + CACHE_DURATION_MS,
      data: result,
    });
    return result;
  } catch (error) {
    console.error(`Could not load ${category.name} page data:`, error);
    return { ok: false };
  }
}
