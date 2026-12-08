import { Link, createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { createServerFn } from "@tanstack/react-start";
import { ArrowRight, BadgeCheck, SlidersHorizontal, Store, Tag } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { BRANDS } from "@/lib/brands";
import { CATEGORIES } from "@/lib/categories";
import { HeroCollage } from "@/components/hero-collage";
import { HeroSearch } from "@/components/hero-search";
import { fetchTrending, type TrendingProduct, type TrendingResult } from "@/lib/trending";
import { fetchSiteStats, roundDownForDisplay } from "@/lib/site-stats";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

const getTrending = createServerFn({ method: "GET" }).handler(fetchTrending);
const getSiteStats = createServerFn({ method: "GET" }).handler(fetchSiteStats);

function mapTrendingProducts(results: TrendingResult[]): TrendingProduct[] {
  const uniqueProducts = new Map<number, TrendingProduct>();
  for (const result of results) {
    if (result.product && !uniqueProducts.has(result.product.id)) {
      uniqueProducts.set(result.product.id, result.product);
    }
  }
  return [...uniqueProducts.values()];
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

function formatEGP(n: number) {
  return `EGP ${n.toLocaleString("en-EG")}`;
}

function TrendingProductImage({ src, title }: { src: string | null; title: string }) {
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
      loading="lazy"
      onError={() => setHasError(true)}
      className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-105"
    />
  );
}

export const Route = createFileRoute("/")({
  loader: async () => {
    const [trending, stats] = await Promise.all([
      getTrending().catch((error) => {
        console.error("[trending loader]", error);
        return [] as TrendingResult[];
      }),
      getSiteStats().catch((error) => {
        console.error("[site stats loader]", error);
        return null;
      }),
    ]);
    return { trending, stats };
  },
  head: () => ({
    meta: [
      { title: "waggado — Egypt's Ultimate Footwear Finder" },
      {
        name: "description",
        content:
          "Find sneakers, sandals, boots, clogs and more from footwear stores across Egypt. Compare shoes by size, color and price.",
      },
      { property: "og:title", content: "waggado — Egypt's Ultimate Footwear Finder" },
      {
        property: "og:description",
        content: "Find footwear from stores across Egypt — filtered by size, color and price.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      { rel: "canonical", href: "https://waggado.app/" },
      { rel: "alternate", hreflang: "ar-EG", href: "https://waggado.app/ar" },
      { rel: "alternate", hreflang: "en", href: "https://waggado.app/" },
      { rel: "alternate", hreflang: "x-default", href: "https://waggado.app/" },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Archivo:wght@600;700;800&family=Outfit:wght@400;500;600;700&display=swap",
      },
    ],
  }),
  staticData: { sitemap: true },
  component: Landing,
});

function Landing() {
  const { trending: loaderTrending, stats } = Route.useLoaderData();
  const loaderProducts = mapTrendingProducts(loaderTrending);
  const heroSubline = stats
    ? `Compare ${roundDownForDisplay(stats.productCount).toLocaleString("en-US")}+ pairs from ${stats.storeCount} Egyptian stores in EGP. Pick your size, then go straight to the store to buy.`
    : "Compare pairs from Egyptian stores in EGP. Pick your size, then go straight to the store to buy.";
  const {
    data: trendingProducts = [],
    isLoading: isTrendingLoading,
    error: trendingError,
  } = useQuery({
    queryKey: ["homepage-trending-products"],
    queryFn: async () => mapTrendingProducts(await getTrending()),
    ...(loaderProducts.length > 0
      ? { initialData: loaderProducts, staleTime: 60 * 60 * 1000 }
      : {}),
  });

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader
        rightContent={
          <Link to="/ar" className="text-sm font-semibold text-primary hover:underline">
            العربية
          </Link>
        }
      />

      <main>
        <section className="relative overflow-hidden">
          <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 pb-8 pt-4 sm:pb-10 sm:pt-8 lg:grid-cols-[minmax(0,1fr)_400px]">
            <div>
              <h1 className="font-display text-4xl font-extrabold leading-[1.05] tracking-tight text-foreground sm:text-5xl lg:text-6xl">
                Every shoe store in Egypt.
                <span className="block text-primary">Filtered by your size.</span>
              </h1>
              <p className="mt-4 text-lg text-muted-foreground">{heroSubline}</p>
              <HeroSearch lang="en" />
            </div>
            <HeroCollage products={trendingProducts} lang="en" />
          </div>
        </section>

        <section className="border-y border-border bg-card">
          <div className="mx-auto max-w-6xl px-4 py-12">
            <div className="max-w-2xl">
              <h2 className="font-display text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
                Shopping ads found you. Now you find them.
              </h2>
              <p className="mt-3 text-lg text-muted-foreground">
                waggado flips the search around: you choose what you want and where to find it.
              </p>
            </div>
            <div className="mt-6 grid gap-4 md:grid-cols-3">
              {[
                {
                  icon: Tag,
                  title: "Best price",
                  text: "Compare the same style across stores and see prices in EGP before you buy.",
                },
                {
                  icon: SlidersHorizontal,
                  title: "Best fit",
                  text: "Filter by your exact EU size, color and budget in seconds.",
                },
                {
                  icon: Store,
                  title: "Best provider",
                  text: "Discover footwear businesses across Egypt, all in one place.",
                },
              ].map((feature) => (
                <div
                  key={feature.title}
                  className="rounded-2xl border border-border bg-background p-5 shadow-sm"
                >
                  <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-accent text-primary">
                    <feature.icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-3 font-display text-lg font-bold text-foreground">
                    {feature.title}
                  </h3>
                  <p className="mt-2 text-sm text-muted-foreground">{feature.text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-4 pb-12">
          <div className="mb-8">
            <div className="mb-4 flex items-end justify-between gap-4">
              <div>
                <h2 className="font-display text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
                  Trending shoes in Egypt
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  Popular styles from Egypt’s top and rising searches.
                </p>
              </div>
            </div>
            {isTrendingLoading ? (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {Array.from({ length: 4 }, (_, index) => (
                  <div
                    key={index}
                    className="animate-pulse overflow-hidden rounded-2xl border border-border bg-card"
                  >
                    <div className="aspect-square bg-muted" />
                    <div className="space-y-2 p-4">
                      <div className="h-4 w-3/4 rounded bg-muted" />
                      <div className="h-3 w-1/3 rounded bg-muted" />
                    </div>
                  </div>
                ))}
              </div>
            ) : trendingError ? (
              <p className="rounded-2xl border border-destructive/30 bg-card px-5 py-8 text-center text-sm text-muted-foreground">
                Trending shoes couldn’t be loaded right now.
              </p>
            ) : trendingProducts.length > 0 ? (
              <Carousel
                opts={{ align: "start", loop: trendingProducts.length > 4 }}
                className="px-1 pb-1"
              >
                <CarouselContent className="-ml-3">
                  {trendingProducts.map((product) => {
                    const productUrl = getProductUrl(product.product_url);
                    const displayName = product.display_name?.trim() || null;
                    const profilePicUrl = product.profile_pic_url?.trim() || null;
                    return (
                      <CarouselItem
                        key={product.id}
                        className="basis-[82%] pl-3 sm:basis-1/2 lg:basis-1/4"
                      >
                        <a
                          href={productUrl ?? undefined}
                          aria-label={`View ${product.title}${productUrl ? " product page" : ""}`}
                          className={`group block h-full overflow-hidden rounded-2xl border border-border bg-card shadow-sm transition-shadow hover:shadow-md ${
                            productUrl ? "cursor-pointer" : "cursor-default"
                          }`}
                        >
                          <div className="aspect-square overflow-hidden bg-muted">
                            <TrendingProductImage src={product.image_url} title={product.title} />
                          </div>
                          <div className="p-4">
                            <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                              Trending: {product.trending_query}
                            </p>
                            <h3 className="line-clamp-2 min-h-12 font-display font-bold text-foreground">
                              {product.title}
                            </h3>
                            <p className="mt-1 font-semibold text-primary">
                              {formatEGP(product.price_egp)}
                            </p>
                            {(displayName || profilePicUrl) && (
                              <div className="mt-3 flex items-center gap-2">
                                <Avatar className="h-8 w-8">
                                  <AvatarImage
                                    src={profilePicUrl ?? undefined}
                                    alt={displayName ?? "Business"}
                                  />
                                  <AvatarFallback className="text-xs">
                                    {displayName?.slice(0, 1).toUpperCase() || "B"}
                                  </AvatarFallback>
                                </Avatar>
                                <p className="line-clamp-1 text-sm text-muted-foreground">
                                  {displayName ?? "Business"}
                                </p>
                              </div>
                            )}
                            {productUrl && (
                              <p className="mt-3 text-sm font-semibold text-primary">
                                View product →
                              </p>
                            )}
                          </div>
                        </a>
                      </CarouselItem>
                    );
                  })}
                </CarouselContent>
                <CarouselPrevious className="left-auto right-12 top-[-3.25rem] translate-y-0" />
                <CarouselNext className="right-0 top-[-3.25rem] translate-y-0" />
              </Carousel>
            ) : (
              <p className="rounded-2xl border border-dashed border-border px-5 py-8 text-center text-sm text-muted-foreground">
                No products match the current trending searches.
              </p>
            )}
          </div>
          <nav aria-label="Shop by brand" className="mx-auto max-w-6xl px-4 pb-8 pt-4">
            <h2 className="font-display text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
              Compare prices by brand
            </h2>
            <p className="mt-2 text-muted-foreground">
              Live price guides for the brands Egyptians search for most.
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              {BRANDS.map((brand) => (
                <Link
                  key={brand.slug}
                  to={brand.path}
                  className="rounded-full border border-primary/30 bg-accent px-4 py-2.5 font-semibold text-foreground transition-colors hover:bg-primary hover:text-primary-foreground"
                >
                  {brand.slug === "on-running" ? "On running" : brand.name}
                </Link>
              ))}
            </div>
          </nav>
          <nav aria-label="Shop by shoe type" className="mx-auto max-w-6xl px-4 pb-8 pt-4">
            <h2 className="font-display text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
              Compare prices by shoe type
            </h2>
            <p className="mt-2 text-muted-foreground">
              Running shoes, slippers, clogs, boots and sandals from stores across Egypt.
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              {CATEGORIES.map((category) => (
                <Link
                  key={category.slug}
                  to={category.path}
                  className="rounded-full border border-primary/30 bg-accent px-4 py-2.5 font-semibold text-foreground transition-colors hover:bg-primary hover:text-primary-foreground"
                >
                  {category.name}
                </Link>
              ))}
            </div>
          </nav>
          <div className="mx-auto max-w-6xl px-4 pb-12 pt-4">
            <h2 className="font-display text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
              Frequently asked questions
            </h2>
            <div className="mt-6 max-w-3xl space-y-6">
              {[
                [
                  "Does waggado sell shoes?",
                  "No. waggado collects offers from independent footwear stores across Egypt so you can compare them easily. When you open a product, you go directly to the store page and buy from the store.",
                ],
                [
                  "How do I know if a product is authentic?",
                  "waggado does not verify product authenticity. Before paying, ask the store about the product's source and return policy.",
                ],
                [
                  "Where does the name waggado come from?",
                  "waggado is inspired by the Arabic word وَجَد, meaning “to find.” It is built to help you find the right pair at the right price from stores across Egypt.",
                ],
                [
                  "Are the prices on the website final?",
                  "Prices are collected from store pages and may change. The final price is the one shown on the store page at the time of purchase.",
                ],
              ].map(([question, answer]) => (
                <div key={question}>
                  <h3 className="font-bold text-foreground">{question}</h3>
                  <p className="mt-2 text-sm leading-7 text-muted-foreground">{answer}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="overflow-hidden rounded-3xl bg-primary px-6 py-10 text-center text-primary-foreground shadow-xl shadow-primary/20 sm:py-12">
            <BadgeCheck className="mx-auto h-10 w-10 opacity-80" />
            <h2 className="mx-auto mt-3 max-w-2xl font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
              Your perfect pair is already in Egypt. Go find it.
            </h2>
            <Link
              to="/search"
              className="mt-5 inline-flex items-center gap-2 rounded-full bg-background px-7 py-3.5 font-display font-bold text-primary transition-transform hover:scale-[1.03]"
            >
              Start searching
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
