import { Link, createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { createServerFn } from "@tanstack/react-start";
import { BRANDS } from "@/lib/brands";
import {
  ArrowLeft,
  BadgeCheck,
  Footprints,
  Search,
  ShoppingBag,
  SlidersHorizontal,
} from "lucide-react";
import { HeroCollage } from "@/components/hero-collage";
import { SellerBadge } from "@/components/seller-badge";
import { StoresStrip } from "@/components/stores-strip";
import { getSellerName } from "@/lib/seller";
import { HeroSearch } from "@/components/hero-search";
import { fetchSiteStats, roundDownForDisplay } from "@/lib/site-stats";
import { fetchTrending, type TrendingProduct, type TrendingResult } from "@/lib/trending";
import { LogoMark } from "@/components/logo-mark";

const getTrending = createServerFn({ method: "GET" }).handler(fetchTrending);
const getSiteStats = createServerFn({ method: "GET" }).handler(fetchSiteStats);

function mapTrendingProducts(results: TrendingResult[]): TrendingProduct[] {
  const unique = new Map<number, TrendingProduct>();
  for (const result of results) {
    if (result.product && !unique.has(result.product.id))
      unique.set(result.product.id, result.product);
  }
  return [...unique.values()];
}

function formatEGP(n: number) {
  return `${n.toLocaleString("en-US")} جنيه`;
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

export const Route = createFileRoute("/ar/")({
  loader: async () => {
    const [trending, stats] = await Promise.all([
      getTrending().catch((error) => {
        console.error("[arabic trending loader]", error);
        return [] as TrendingResult[];
      }),
      getSiteStats().catch((error) => {
        console.error("[arabic site stats loader]", error);
        return null;
      }),
    ]);
    return { trending, stats };
  },
  head: () => ({
    meta: [
      { title: "waggado | قارن أسعار الجزم في مصر" },
      {
        name: "description",
        content:
          "دوّر على جزم وصنادل من متاجر مصرية، قارن الأسعار واختار المقاس واللون، وكمّل الشراء من المتجر مباشرة.",
      },
      { property: "og:title", content: "waggado | قارن أسعار الجزم في مصر" },
      {
        property: "og:description",
        content:
          "دوّر على جزم وصنادل من متاجر مصرية، قارن الأسعار واختار المقاس واللون، وكمّل الشراء من المتجر مباشرة.",
      },
      { property: "og:url", content: "https://waggado.app/ar" },
      { property: "og:type", content: "website" },
      { property: "og:locale", content: "ar_EG" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      { rel: "canonical", href: "https://waggado.app/ar" },
      { rel: "alternate", hreflang: "ar-EG", href: "https://waggado.app/ar" },
      { rel: "alternate", hreflang: "en", href: "https://waggado.app/" },
      { rel: "alternate", hreflang: "x-default", href: "https://waggado.app/" },
      {
        rel: "preload",
        href: "/fonts/ibm-plex-arabic-regular.ttf",
        as: "font",
        type: "font/ttf",
        crossOrigin: "anonymous",
      },
    ],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "WebSite",
          name: "waggado",
          url: "https://waggado.app/ar",
          inLanguage: "ar-EG",
        }),
      },
    ],
  }),
  staticData: { sitemap: true },
  component: ArabicLanding,
});

function ArabicLanding() {
  const { trending: loaderTrending, stats } = Route.useLoaderData();
  const loaderProducts = mapTrendingProducts(loaderTrending);
  const heroSubline = stats
    ? `waggado بيجمعلك أكتر من ${roundDownForDisplay(stats.productCount).toLocaleString("en-US")} جزمة من ${stats.storeCount} متجر مصري في مكان واحد. اختار مقاسك، قارن الأسعار بالجنيه، وكمّل الشراء من المتجر نفسه.`
    : "waggado بيجمعلك آلاف الأحذية من متاجر مصرية في مكان واحد. اختار مقاسك، قارن الأسعار بالجنيه، وكمّل الشراء من المتجر نفسه.";
  const { data: trendingProducts = [] } = useQuery({
    queryKey: ["homepage-trending-products-ar"],
    queryFn: async () => mapTrendingProducts(await getTrending()),
    ...(loaderProducts.length > 0
      ? { initialData: loaderProducts, staleTime: 60 * 60 * 1000 }
      : {}),
  });

  // Tiles with a category page link there; the rest open a search.
  const types: [string, string, string | null][] = [
    ["كوتشيات", "sneaker", "/sneakers"],
    ["صنادل", "sandal", "/sandals"],
    ["شباشب", "slide", "/slippers"],
    ["بوت", "boot", "/boots"],
    ["جزم جري", "running", "/running-shoes"],
    ["كلوج", "clog", "/clogs"],
  ];
  const tileClass =
    "group flex min-h-24 flex-col items-center justify-center gap-2 rounded-2xl border border-primary/20 bg-accent p-4 text-center font-bold text-foreground transition-colors hover:bg-primary hover:text-primary-foreground";

  return (
    <div className="min-h-screen overflow-x-hidden bg-background">
      <header className="sticky top-0 z-40 border-b border-border bg-card/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
          <Link
            to="/"
            dir="ltr"
            className="inline-flex items-center gap-2 font-display text-2xl font-extrabold text-foreground"
          >
            <LogoMark className="h-8 w-8" />
            waggado
          </Link>
          <nav aria-label="التنقل الرئيسي" className="flex items-center gap-2 sm:gap-4">
            <Link to="/search" className="text-sm font-semibold text-foreground hover:text-primary">
              كل الأحذية
            </Link>
            <Link
              to="/"
              className="rounded-full border border-border px-3 py-2 text-sm font-semibold text-foreground"
            >
              English
            </Link>
          </nav>
        </div>
      </header>

      <main>
        <section className="bg-gradient-to-b from-primary/10 to-background">
          <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-10 sm:py-16 lg:grid-cols-[minmax(0,1fr)_400px]">
            <div>
              <h1 className="font-display text-4xl font-extrabold leading-[1.15] text-foreground sm:text-6xl">
                لاقي الجزمة اللي تناسبك…
                <span className="block text-primary">بأحسن سعر في مصر</span>
              </h1>
              <p className="mt-5 text-lg leading-8 text-muted-foreground">{heroSubline}</p>
              <HeroSearch lang="ar" />
            </div>
            <HeroCollage products={trendingProducts} lang="ar" />
          </div>
        </section>

        <section className="border-y border-border bg-card">
          <div className="mx-auto max-w-6xl px-4 py-10">
            <h2 className="font-display text-2xl font-extrabold text-foreground sm:text-3xl">
              ماركات مشهورة
            </h2>
            <div className="mt-5 flex flex-wrap gap-2">
              {BRANDS.map((brand) => (
                <Link
                  key={brand.slug}
                  to={brand.path}
                  className="rounded-full border border-primary/30 bg-accent px-4 py-2.5 font-semibold text-foreground transition-colors hover:bg-primary hover:text-primary-foreground"
                >
                  {brand.arName}
                </Link>
              ))}
            </div>
          </div>
        </section>

        <StoresStrip lang="ar" />

        <section className="mx-auto max-w-6xl px-4 py-12">
          <h2 className="font-display text-2xl font-extrabold text-foreground sm:text-3xl">
            اختار من الأقسام
          </h2>
          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {types.map(([label, term, path]) =>
              path ? (
                <Link key={label} to={path} className={tileClass}>
                  <Footprints className="h-6 w-6 text-primary group-hover:text-primary-foreground" />
                  {label}
                </Link>
              ) : (
                <Link key={label} to="/search" search={{ q: term }} className={tileClass}>
                  <Footprints className="h-6 w-6 text-primary group-hover:text-primary-foreground" />
                  {label}
                </Link>
              ),
            )}
          </div>
        </section>

        <section className="border-y border-border bg-card">
          <div className="mx-auto max-w-6xl px-4 py-12">
            <h2 className="font-display text-2xl font-extrabold text-foreground sm:text-3xl">
              الأكتر بحثًا في مصر دلوقتي
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">
              بناءً على اللي الناس بتدوّر عليه في مصر
            </p>
            {trendingProducts.length > 0 ? (
              <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {trendingProducts.slice(0, 8).map((product) => {
                  const productUrl = getProductUrl(product.product_url);
                  return (
                    <div
                      key={product.id}
                      className="relative group overflow-hidden rounded-2xl border border-border bg-background"
                    >
                      {productUrl && (
                        <a
                          href={productUrl ?? undefined}
                          target={productUrl ? "_blank" : undefined}
                          rel={productUrl ? "nofollow noopener noreferrer" : undefined}
                          aria-label={`اعرض ${product.title}${productUrl ? " في صفحة المتجر" : ""}`}
                          className="absolute inset-0 z-[1] rounded-2xl"
                        />
                      )}
                      <div className="aspect-square overflow-hidden bg-muted">
                        {product.image_url ? (
                          <img
                            src={product.image_url}
                            alt=""
                            loading="lazy"
                            className="h-full w-full object-contain"
                          />
                        ) : (
                          <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
                            الصورة غير متاحة
                          </div>
                        )}
                      </div>
                      <div className="p-4">
                        <p className="text-xs font-semibold text-muted-foreground">
                          Trending: {product.trending_query}
                        </p>
                        <h3
                          dir="ltr"
                          className="mt-1 line-clamp-2 min-h-12 text-start font-display font-bold text-foreground"
                        >
                          {product.title}
                        </h3>
                        <p className="mt-1 font-semibold text-primary">
                          {formatEGP(product.price_egp)}
                        </p>
                        <SellerBadge
                          productUrl={product.product_url}
                          name={getSellerName(product.product_url, product.display_name, "ar")}
                          logoUrl={product.profile_pic_url}
                          lang="ar"
                          className="mt-3"
                        />
                        {productUrl && (
                          <p className="mt-3 flex items-center gap-1 text-sm font-semibold text-primary">
                            شوف المنتج <ArrowLeft className="h-4 w-4" />
                          </p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="mt-6 rounded-2xl border border-dashed border-border px-5 py-8 text-center text-sm text-muted-foreground">
                الأكثر بحثًا مش متاح دلوقتي.
              </p>
            )}
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-4 py-12">
          <h2 className="font-display text-2xl font-extrabold text-foreground sm:text-3xl">
            إزاي waggado بيشتغل؟
          </h2>
          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {[
              {
                icon: Search,
                title: "دوّر",
                text: "اكتب الماركة أو الموديل، أو اختار من الأقسام.",
              },
              {
                icon: SlidersHorizontal,
                title: "قارن",
                text: "شوف الأسعار والمقاسات المتاحة من أكتر من متجر.",
              },
              {
                icon: ShoppingBag,
                title: "اشتري",
                text: "اضغط على المنتج وكمّل الشراء من صفحة المتجر مباشرة.",
              },
            ].map((step) => (
              <div key={step.title} className="rounded-2xl border border-border bg-card p-5">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary text-primary-foreground">
                  <step.icon className="h-5 w-5" />
                </div>
                <h3 className="mt-3 font-display text-lg font-bold">{step.title}</h3>
                <p className="mt-2 text-sm leading-7 text-muted-foreground">{step.text}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="border-y border-border bg-card">
          <div className="mx-auto max-w-6xl px-4 py-12">
            <h2 className="font-display text-2xl font-extrabold text-foreground sm:text-3xl">
              أسئلة شائعة
            </h2>
            <div className="mt-6 max-w-3xl space-y-6">
              {[
                [
                  "هو waggado بيبيع الأحذية؟",
                  "لأ. waggado بيجمّع عروض متاجر مصرية مستقلة عشان تقارن بينها بسهولة. لما تفتح أي منتج بتروح لصفحة المتجر وتشتري منه مباشرة.",
                ],
                [
                  "إزاي أعرف إن المنتج أصلي؟",
                  "waggado مبيتأكدش من أصالة المنتجات. قبل ما تدفع، اسأل المتجر عن مصدر المنتج وسياسة الاسترجاع.",
                ],
                [
                  "الأسعار اللي على الموقع نهائية؟",
                  "الأسعار بتتجمع من صفحات المتاجر وممكن تتغيّر. السعر النهائي هو اللي بيظهر في صفحة المتجر وقت الشراء.",
                ],
              ].map(([question, answer]) => (
                <div key={question}>
                  <h3 className="font-bold text-foreground">{question}</h3>
                  <p className="mt-2 text-sm leading-7 text-muted-foreground">{answer}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-4 py-12">
          <div className="overflow-hidden rounded-3xl bg-primary px-6 py-10 text-center text-primary-foreground shadow-xl shadow-primary/20 sm:py-12">
            <BadgeCheck className="mx-auto h-10 w-10 opacity-80" />
            <h2 className="mx-auto mt-3 max-w-2xl font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
              الجزمة المناسبة ليك موجودة في مصر. دوس ودور عليه.
            </h2>
            <Link
              to="/search"
              className="mt-5 inline-flex items-center gap-2 rounded-full bg-background px-7 py-3.5 font-display font-bold text-primary transition-transform hover:scale-[1.03]"
            >
              ابدأ البحث
              <ArrowLeft className="h-4 w-4" />
            </Link>
          </div>
        </section>
      </main>

      <footer className="border-t border-border bg-card">
        <div className="mx-auto max-w-6xl px-4 py-6">
          <p className="text-sm text-muted-foreground">
            waggado موقع بحث ومقارنة. إحنا مبنبيعش المنتجات ومبنتأكدش إنها أصلية، والأسعار والمقاسات
            المتاحة ممكن تتغيّر. اتأكد من المتجر قبل ما تدفع.
          </p>
          <div className="mt-4 flex flex-col items-center justify-between gap-3 text-sm sm:flex-row">
            <p className="font-semibold text-foreground">waggado — لاقي مقاسك في مصر 🇪🇬</p>
            <div className="flex gap-4">
              <Link to="/sellers" className="font-semibold text-primary">
                كل المتاجر
              </Link>
              <Link
                to="/search"
                className="inline-flex items-center gap-1 font-semibold text-primary"
              >
                كل الأحذية <ArrowLeft className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
