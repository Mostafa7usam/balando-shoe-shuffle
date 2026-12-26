import { Link, createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { Logo } from "@/components/logo";
import { SiteHeader } from "@/components/site-header";
import { Search, X } from "lucide-react";
import { z } from "zod";
import { fetchSearchPage } from "@/lib/search-products";
import { SellerBadge } from "@/components/seller-badge";
import { getSellerName } from "@/lib/seller";
import { track } from "@/lib/analytics";
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";

export const Route = createFileRoute("/shoes/search")({
  validateSearch: z.object({
    q: z.string().optional(),
    size: z
      .string()
      .regex(/^\d{2}$/)
      .optional()
      .catch(undefined),
  }),
  loaderDeps: ({ search }) => ({ q: search.q, size: search.size }),
  loader: async ({ deps }) => {
    const size = deps.size ?? null;
    try {
      return {
        q: deps.q ?? "",
        size,
        productPage: await fetchSearchPage({ q: deps.q ?? "", size, page: 1 }),
      };
    } catch (error) {
      console.error("[search loader]", error);
      return { q: deps.q ?? "", size, productPage: null };
    }
  },
  head: ({ loaderData }) => {
    const q = loaderData?.q ?? "";
    const loadedSize = loaderData?.size ?? null;
    const title = q
      ? `${q} shoes in Egypt – waggado`
      : "Shoes in Egypt – Search & Compare Prices | waggado";
    return {
      meta: [
        { title },
        {
          name: "description",
          content:
            "waggado is your one stop shop for finding the perfect shoes in Egypt. Filter by size, color, price and search across top brands.",
        },
        { property: "og:title", content: title },
        {
          property: "og:description",
          content:
            "Filter shoes by size, color, price and search term. Your one stop shoe shop for Egypt.",
        },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary_large_image" },
        ...(q || loadedSize ? [{ name: "robots", content: "noindex, follow" }] : []),
      ],
      links: [{ rel: "canonical", href: "https://waggado.app/shoes/search" }],
    };
  },
  staticData: { sitemap: true },
  component: SearchPage,
});

const COLOR_SWATCHES: Record<string, string> = {
  black: "#1a1a1a",
  white: "#f5f5f5",
  red: "#d43a2f",
  blue: "#2f5fd4",
  grey: "#9a9a9a",
  green: "#3d7a4a",
  navy: "#24355e",
  orange: "#e8792b",
  pink: "#e8a0bf",
  silver: "#c8c8cc",
  brown: "#7a5230",
  beige: "#d9c9a8",
  yellow: "#e8c53a",
  purple: "#7a4a9e",
};

const SIZES = ["36", "37", "38", "39", "40", "41", "42", "43", "44", "45", "46", "47", "48"];
const PAGE_SIZE = 30;

function formatEGP(n: number) {
  return `EGP ${n.toLocaleString("en-EG")}`;
}

function getProductUrl(value: string | null) {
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

function ProductImage({
  src,
  title,
  loading,
}: {
  src: string | null;
  title: string;
  loading: "eager" | "lazy";
}) {
  const [hasError, setHasError] = useState(false);

  if (!src || hasError) {
    return (
      <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
        Image unavailable
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={title}
      loading={loading}
      decoding="async"
      onError={() => setHasError(true)}
      className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-105"
    />
  );
}

function SearchPage() {
  const { q, size: urlSize } = Route.useSearch();
  const loaderData = Route.useLoaderData();
  const [search, setSearch] = useState(q ?? "");
  const [size, setSize] = useState<string | null>(urlSize ?? null);
  const [colors, setColors] = useState<string[]>([]);
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [page, setPage] = useState(1);
  const [debouncedSearch, setDebouncedSearch] = useState(search);

  useEffect(() => {
    setSearch(q ?? "");
    setSize(urlSize ?? null);
    setPage(1);
  }, [q, urlSize]);

  useEffect(() => {
    const timeout = setTimeout(() => setDebouncedSearch(search), 250);
    return () => clearTimeout(timeout);
  }, [search]);

  const {
    data: productPage = { products: [], totalCount: 0 },
    isLoading,
    error,
  } = useQuery({
    queryKey: [
      "scraper_products",
      page,
      debouncedSearch.trim(),
      size,
      [...colors].sort(),
      minPrice,
      maxPrice,
    ],
    queryFn: () =>
      fetchSearchPage({
        q: debouncedSearch,
        size,
        colors,
        minPrice,
        maxPrice,
        page,
      }),
    ...(debouncedSearch === loaderData.q &&
    size === loaderData.size &&
    colors.length === 0 &&
    minPrice === "" &&
    maxPrice === "" &&
    page === 1
      ? { initialData: loaderData.productPage ?? undefined, staleTime: 60_000 }
      : {}),
  });

  // Record a search once the visitor stops typing (1.5s), with how many results it found.
  const searchTerm = debouncedSearch.trim();
  const resultCount = productPage.totalCount;
  useEffect(() => {
    if (!searchTerm || isLoading) return;
    const timeout = setTimeout(
      () =>
        track("search", { search_term: searchTerm, results_count: resultCount, size: size ?? "" }),
      1500,
    );
    return () => clearTimeout(timeout);
  }, [searchTerm, resultCount, isLoading, size]);

  const products = productPage.products;
  const availableColors = Object.keys(COLOR_SWATCHES);

  const hasFilters =
    search.trim() !== "" ||
    size !== null ||
    colors.length > 0 ||
    minPrice !== "" ||
    maxPrice !== "";
  const pageCount = Math.ceil(productPage.totalCount / PAGE_SIZE);
  const paginationItems: (number | "ellipsis")[] = [];
  const visiblePages = [...new Set([1, page - 1, page, page + 1, pageCount])]
    .filter((pageNumber) => pageNumber >= 1 && pageNumber <= pageCount)
    .sort((a, b) => a - b);
  visiblePages.forEach((pageNumber, index) => {
    if (index > 0 && pageNumber - visiblePages[index - 1]! > 1) {
      paginationItems.push("ellipsis");
    }
    paginationItems.push(pageNumber);
  });

  const clearAll = () => {
    setSearch("");
    setSize(null);
    setColors([]);
    setMinPrice("");
    setMaxPrice("");
    setPage(1);
  };

  const toggleColor = (c: string) => {
    setColors((prev) => (prev.includes(c) ? prev.filter((x) => x !== c) : [...prev, c]));
    setPage(1);
  };

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />

      <main>
        <div className="on-dark">
          <div className="mx-auto max-w-7xl px-4 pb-12 pt-6">
            <h1 className="font-display text-4xl font-bold leading-[1.1] text-foreground first-letter:uppercase sm:text-6xl">
              {searchTerm ? `${searchTerm} shoes in Egypt` : "Shoes in Egypt"}
            </h1>
            {/* Search */}
            <div className="mt-6 max-w-2xl">
              <label htmlFor="shoe-search" className="sr-only">
                Search
              </label>
              <div className="relative">
                <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-ink" />
                <input
                  id="shoe-search"
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setPage(1);
                  }}
                  placeholder="Search by product name…"
                  className="min-h-14 w-full rounded-2xl bg-white pl-12 pr-4 text-base font-medium text-ink placeholder:text-[#6b6156] focus:outline-none focus:ring-3 focus:ring-ring"
                />
              </div>
            </div>
          </div>
        </div>

        <div className="mx-auto grid max-w-7xl items-start gap-8 px-4 pb-20 pt-8 lg:grid-cols-[17rem_minmax(0,1fr)] lg:gap-10">
          {/* Filters */}
          <section aria-label="Filters">
            <h2 className="mb-4 font-display text-2xl font-bold text-foreground">
              Refine these results
            </h2>
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-1">
              {/* Price range */}
              <div>
                <label className="mb-2 block font-semibold text-foreground">Price (EGP)</label>
                <div className="flex items-center gap-2">
                  <input
                    value={minPrice}
                    onChange={(e) => {
                      setMinPrice(e.target.value.replace(/\D/g, ""));
                      setPage(1);
                    }}
                    placeholder="Min"
                    inputMode="numeric"
                    className="min-h-12 w-full min-w-0 rounded-xl border-2 border-input bg-card px-3 text-base text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                  />
                  <span className="text-muted-foreground">–</span>
                  <input
                    value={maxPrice}
                    onChange={(e) => {
                      setMaxPrice(e.target.value.replace(/\D/g, ""));
                      setPage(1);
                    }}
                    placeholder="Max"
                    inputMode="numeric"
                    className="min-h-12 w-full min-w-0 rounded-xl border-2 border-input bg-card px-3 text-base text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                  />
                </div>
              </div>

              {/* Size */}
              <div>
                <label className="mb-2 block font-semibold text-foreground">Size (EU)</label>
                <div className="flex flex-wrap gap-2">
                  {SIZES.map((s) => (
                    <button
                      key={s}
                      onClick={() => {
                        setSize(size === s ? null : s);
                        setPage(1);
                      }}
                      className={`h-11 w-11 rounded-xl border-2 text-base font-semibold transition-colors ${
                        size === s
                          ? "border-ink bg-ink text-cream"
                          : "border-input bg-card text-foreground hover:bg-accent"
                      }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Colors */}
            <div className="mt-5">
              <label className="mb-2 block font-semibold text-foreground">Colors</label>
              <div className="flex flex-wrap gap-2">
                {availableColors.map((c) => {
                  const active = colors.includes(c);
                  return (
                    <button
                      key={c}
                      onClick={() => toggleColor(c)}
                      className={`inline-flex items-center gap-2 min-h-10 rounded-xl border-[1.5px] px-3 text-sm font-medium capitalize transition-colors ${
                        active
                          ? "border-ink bg-ink text-cream"
                          : "border-input bg-card text-foreground hover:bg-accent"
                      }`}
                    >
                      <span
                        className="h-3.5 w-3.5 rounded-full border border-border"
                        style={{ backgroundColor: COLOR_SWATCHES[c] ?? "#ccc" }}
                      />
                      {c}
                    </button>
                  );
                })}
              </div>
            </div>

            {hasFilters && (
              <div className="mt-5 flex items-center justify-between border-t border-border pt-4">
                <p className="text-sm text-muted-foreground">
                  {productPage.totalCount} {productPage.totalCount === 1 ? "shoe" : "shoes"} found
                </p>
                <button
                  onClick={clearAll}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-foreground underline underline-offset-4"
                >
                  <X className="h-4 w-4" />
                  Clear all filters
                </button>
              </div>
            )}
          </section>

          {/* Results */}
          <section aria-label="Results" className="min-w-0">
            {isLoading ? (
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
                {Array.from({ length: 8 }).map((_, i) => (
                  <div key={i} className="animate-pulse rounded-2xl border border-border bg-card">
                    <div className="aspect-square rounded-t-2xl bg-muted" />
                    <div className="space-y-2 p-4">
                      <div className="h-4 w-3/4 rounded bg-muted" />
                      <div className="h-3 w-1/2 rounded bg-muted" />
                    </div>
                  </div>
                ))}
              </div>
            ) : error ? (
              <div className="rounded-2xl border border-destructive/30 bg-card py-12 text-center">
                <p className="font-display text-xl font-bold text-foreground">
                  Couldn’t load shoes
                </p>
                <p className="mt-1 text-sm text-muted-foreground">
                  Check the Supabase connection and try again.
                </p>
              </div>
            ) : productPage.totalCount === 0 ? (
              <div className="rounded-2xl border border-dashed border-border bg-card py-20 text-center">
                <p className="font-display text-xl font-bold text-foreground">No shoes match</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  Try widening your price range or removing a filter.
                </p>
                {hasFilters && (
                  <button
                    onClick={clearAll}
                    className="mt-4 min-h-11 rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground hover:opacity-90"
                  >
                    Clear filters
                  </button>
                )}
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
                {products.map((p, index) => {
                  const productUrl = getProductUrl(p.product_url);
                  return (
                    <div
                      key={p.id}
                      className={`group relative overflow-hidden rounded-3xl bg-card p-2 transition-shadow hover:shadow-lg sm:p-3 ${
                        productUrl ? "cursor-pointer" : "cursor-default"
                      }`}
                    >
                      {productUrl && (
                        <a
                          href={productUrl ?? undefined}
                          aria-label={`View ${p.title}${productUrl ? " product page" : ""}`}
                          className="absolute inset-0 z-[1] rounded-2xl"
                        />
                      )}
                      <div className="aspect-square overflow-hidden rounded-2xl bg-white">
                        <ProductImage
                          src={p.image_url}
                          title={p.title}
                          loading={index < 4 ? "eager" : "lazy"}
                        />
                      </div>
                      <div className="px-1.5 pb-2 pt-3 sm:px-2">
                        <h3 className="mt-0.5 line-clamp-1 font-semibold text-foreground">
                          {p.title}
                        </h3>
                        <p className="mt-1 font-display text-xl font-bold text-foreground sm:text-2xl">
                          {formatEGP(p.price_egp)}
                        </p>
                        {(p.colors ?? []).length > 0 && (
                          <div className="mt-2 flex flex-wrap items-center gap-1">
                            {(p.colors ?? []).map((c) => (
                              <span
                                key={c}
                                title={c}
                                className="h-3 w-3 rounded-full border border-border"
                                style={{
                                  backgroundColor: COLOR_SWATCHES[c.toLowerCase()] ?? "#ccc",
                                }}
                              />
                            ))}
                          </div>
                        )}
                        {(p.sizes ?? []).length > 0 && (
                          <p className="mt-2 text-xs text-muted-foreground">
                            Sizes: {(p.sizes ?? []).join(", ")}
                          </p>
                        )}
                        <SellerBadge
                          name={getSellerName(p.product_url, p.display_name)}
                          productUrl={p.product_url}
                          logoUrl={p.profile_pic_url}
                          className="mt-3 border-t border-border pt-3"
                        />
                        {productUrl && (
                          <p className="mt-3 text-sm font-semibold text-foreground underline underline-offset-4">
                            View product →
                          </p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
            {!isLoading && !error && pageCount > 1 && (
              <div className="mt-8 flex flex-col items-center gap-4">
                <p className="text-sm text-muted-foreground">
                  Showing {(page - 1) * PAGE_SIZE + 1}–
                  {Math.min(page * PAGE_SIZE, productPage.totalCount)} of {productPage.totalCount}{" "}
                  shoes
                </p>
                <Pagination className="max-w-full">
                  <PaginationContent className="flex-wrap justify-center gap-0.5 sm:gap-1">
                    <PaginationItem>
                      <PaginationPrevious
                        href="#"
                        aria-disabled={page === 1}
                        className={`h-9 w-9 px-0 sm:h-10 sm:w-auto sm:px-2.5 [&>span]:hidden sm:[&>span]:inline ${
                          page === 1 ? "pointer-events-none opacity-50" : ""
                        }`}
                        onClick={(event) => {
                          event.preventDefault();
                          setPage((current) => Math.max(1, current - 1));
                        }}
                      />
                    </PaginationItem>
                    {paginationItems.map((item, index) =>
                      item === "ellipsis" ? (
                        <PaginationItem key={`ellipsis-${index}`}>
                          <PaginationEllipsis className="h-9 w-7 sm:w-9" />
                        </PaginationItem>
                      ) : (
                        <PaginationItem key={item}>
                          <PaginationLink
                            href="#"
                            isActive={item === page}
                            aria-label={`Go to page ${item}`}
                            onClick={(event) => {
                              event.preventDefault();
                              setPage(item);
                            }}
                          >
                            {item}
                          </PaginationLink>
                        </PaginationItem>
                      ),
                    )}
                    <PaginationItem>
                      <PaginationNext
                        href="#"
                        aria-disabled={page === pageCount}
                        className={`h-9 w-9 px-0 sm:h-10 sm:w-auto sm:px-2.5 [&>span]:hidden sm:[&>span]:inline ${
                          page === pageCount ? "pointer-events-none opacity-50" : ""
                        }`}
                        onClick={(event) => {
                          event.preventDefault();
                          setPage((current) => Math.min(pageCount, current + 1));
                        }}
                      />
                    </PaginationItem>
                  </PaginationContent>
                </Pagination>
              </div>
            )}
          </section>
        </div>
      </main>

      <footer className="on-dark">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-5 px-4 py-10 text-center text-sm text-muted-foreground sm:flex-row sm:text-left">
          <div>
            <Logo className="text-[1.75rem] text-foreground" />
            <p className="mt-1">
              Find your perfect fit, Egypt 🇪🇬 ·{" "}
              <Link to="/shoes/sellers" className="font-semibold text-primary hover:underline">
                All shoe stores
              </Link>
            </p>
          </div>
          <p lang="ar" dir="rtl" className="text-lg font-semibold text-foreground">
            سيب السكرول علينا
          </p>
        </div>
      </footer>
    </div>
  );
}
