import { Link, createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { createServerFn } from "@tanstack/react-start";
import { BRANDS } from "@/lib/brands";
import { ArrowLeft, Footprints, Search, ShoppingBag, SlidersHorizontal } from "lucide-react";
import { HeroCollage } from "@/components/hero-collage";
import { SellerBadge } from "@/components/seller-badge";
import { StoresStrip } from "@/components/stores-strip";
import { getSellerName } from "@/lib/seller";
import { HeroSearch } from "@/components/hero-search";
import { fetchSiteStats, roundDownForDisplay } from "@/lib/site-stats";
import { fetchTrending, type TrendingProduct, type TrendingResult } from "@/lib/trending";
import { Logo } from "@/components/logo";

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

export const Route = createFileRoute("/shoes/ar/")({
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
      { property: "og:url", content: "https://waggado.app/shoes/ar" },
      { property: "og:type", content: "website" },
      { property: "og:locale", content: "ar_EG" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      { rel: "canonical", href: "https://waggado.app/shoes/ar" },
      { rel: "alternate", hreflang: "ar-EG", href: "https://waggado.app/shoes/ar" },
      { rel: "alternate", hreflang: "en", href: "https://waggado.app/shoes" },
      { rel: "alternate", hreflang: "x-default", href: "https://waggado.app/shoes" },
      {
        rel: "preload",
        href: "/fonts/alexandria-arabic.woff2",
        as: "font",
        type: "font/woff2",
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
          url: "https://waggado.app/shoes/ar",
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
    ["كوتشيات", "sneaker", "/shoes/sneakers"],
    ["صنادل", "sandal", "/shoes/sandals"],
    ["شباشب", "slide", "/shoes/slippers"],
    ["بوت", "boot", "/shoes/boots"],
    ["جزم جري", "running", "/shoes/running-shoes"],
    ["كلوج", "clog", "/shoes/clogs"],
  ];
  const tileClass =
    "group flex min-h-24 flex-col items-center justify-center gap-2 rounded-2xl border-[1.5px] border-foreground p-4 text-center font-bold text-foreground transition-colors hover:border-primary hover:bg-primary hover:text-primary-foreground";

  return (
    <div className="min-h-screen overflow-x-hidden bg-background">
      <header className="on-dark sticky top-0 z-40 -mb-px">
        <nav
          aria-label="التنقل الرئيسي"
          className="mx-auto grid max-w-7xl grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-3 px-4 py-3"
        >
          <Link
            to="/shoes/search"
            className="inline-flex min-h-11 items-center justify-self-start whitespace-nowrap font-semibold max-[374px]:text-sm text-foreground hover:text-primary"
          >
            كل الأحذية
          </Link>
          <Link to="/shoes" className="text-foreground">
            <Logo className="text-[1.75rem] max-[374px]:text-2xl lg:text-[2.125rem]" />
          </Link>
          <Link
            to="/shoes"
            lang="en"
            className="inline-flex min-h-11 items-center justify-self-end rounded-xl border-[1.5px] border-foreground px-3 sm:px-4 text-sm font-semibold text-foreground transition-colors hover:bg-accent"
          >
            English
          </Link>
        </nav>
      </header>

      <main>
        <section className="on-dark overflow-hidden">
          <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 pt-4 sm:pt-8 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] lg:gap-14 lg:pb-16">
            <div className="min-w-0">
              <h1 className="font-display text-5xl font-bold leading-[1.2] text-foreground sm:text-7xl xl:text-8xl">
                سيب السكرول علينا
              </h1>
              <p className="mt-6 text-xl font-semibold text-primary">
                لاقي الجزمة اللي تناسبك… بأحسن سعر في مصر
              </p>
              <p className="mt-2 text-lg leading-8 text-foreground">{heroSubline}</p>
              <HeroSearch lang="ar" />
            </div>
            <HeroCollage products={trendingProducts} lang="ar" />
          </div>
        </section>

        <section>
          <div className="mx-auto max-w-7xl px-4 pt-16">
            <h2 className="font-display text-3xl font-bold leading-snug text-foreground sm:text-5xl">
              ماركات مشهورة
            </h2>
            <div className="mt-5 flex flex-wrap gap-2">
              {BRANDS.map((brand) => (
                <Link
                  key={brand.slug}
                  to={brand.path}
                  className="rounded-xl border-[1.5px] border-foreground px-4 py-2.5 font-semibold text-foreground transition-colors hover:border-primary hover:bg-primary hover:text-primary-foreground"
                >
                  {brand.arName}
                </Link>
              ))}
            </div>
          </div>
        </section>

        <StoresStrip lang="ar" />

        <section className="on-dark">
          <div className="mx-auto max-w-7xl px-4 py-16">
            <h2 className="font-display text-3xl font-bold leading-snug text-foreground sm:text-5xl">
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
                  <Link key={label} to="/shoes/search" search={{ q: term }} className={tileClass}>
                    <Footprints className="h-6 w-6 text-primary group-hover:text-primary-foreground" />
                    {label}
                  </Link>
                ),
              )}
            </div>
          </div>
        </section>

        <section className="bg-sand">
          <div className="mx-auto max-w-7xl px-4 py-16">
            <h2 className="font-display text-3xl font-bold leading-snug text-foreground sm:text-5xl">
              الأكتر بحثًا في مصر دلوقتي
            </h2>
            <p className="mt-3 text-foreground">بناءً على اللي الناس بتدوّر عليه في مصر</p>
            {trendingProducts.length > 0 ? (
              <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {trendingProducts.slice(0, 8).map((product) => {
                  const productUrl = getProductUrl(product.product_url);
                  return (
                    <div
                      key={product.id}
                      className="group relative overflow-hidden rounded-3xl bg-card p-3 transition-shadow hover:shadow-lg"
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
                      <div className="aspect-square overflow-hidden rounded-2xl bg-white">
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
                      <div className="px-2 pb-2 pt-4">
                        <p className="text-xs font-semibold text-muted-foreground">
                          Trending: {product.trending_query}
                        </p>
                        <h3
                          dir="ltr"
                          className="mt-1 line-clamp-2 min-h-12 text-start font-semibold text-foreground"
                        >
                          {product.title}
                        </h3>
                        <p className="mt-1 font-display text-2xl font-bold text-foreground">
                          {formatEGP(product.price_egp)}
                        </p>
                        <SellerBadge
                          productUrl={product.product_url}
                          name={getSellerName(product.product_url, product.display_name, "ar")}
                          logoUrl={product.profile_pic_url}
                          lang="ar"
                          className="mt-3 border-t border-border pt-3"
                        />
                        {productUrl && (
                          <p className="mt-3 flex items-center gap-1 text-sm font-semibold text-foreground underline underline-offset-4">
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

        <section className="mx-auto max-w-7xl px-4 py-16">
          <h2 className="font-display text-3xl font-bold leading-snug text-foreground sm:text-5xl">
            إزاي waggado بيشتغل؟
          </h2>
          <div className="mt-10 grid gap-8 md:grid-cols-3">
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
              <div key={step.title} className="border-t-[3px] border-foreground pt-5">
                <h3 className="flex items-center gap-2.5 font-display text-2xl font-bold">
                  <step.icon className="h-6 w-6 shrink-0" aria-hidden="true" />
                  {step.title}
                </h3>
                <p className="mt-2 leading-7 text-foreground">{step.text}</p>
              </div>
            ))}
          </div>
        </section>

        <section>
          <div className="mx-auto max-w-7xl px-4 pb-20">
            <h2 className="font-display text-3xl font-bold leading-snug text-foreground sm:text-5xl">
              أسئلة شائعة
            </h2>
            <div className="mt-8 grid gap-x-14 gap-y-8 lg:grid-cols-2">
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
                <div key={question} className="border-t border-foreground/30 pt-5">
                  <h3 className="text-lg font-bold text-foreground">{question}</h3>
                  <p className="mt-2 leading-7 text-foreground">{answer}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="bg-gold text-ink">
          <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-8 px-4 py-16 md:flex-row md:items-center">
            <h2 className="max-w-3xl font-display text-4xl font-bold leading-[1.3] sm:text-6xl">
              الجزمة المناسبة ليك موجودة في مصر. دوس ودور عليه.
            </h2>
            <Link
              to="/shoes/search"
              className="inline-flex min-h-14 shrink-0 items-center gap-2 rounded-2xl bg-ink px-7 text-lg font-semibold text-cream transition-opacity hover:opacity-90"
            >
              ابدأ البحث
              <ArrowLeft className="h-4 w-4" />
            </Link>
          </div>
        </section>
      </main>

      <footer className="on-dark">
        <div className="mx-auto max-w-7xl px-4 py-12">
          <p className="text-sm text-muted-foreground">
            waggado موقع بحث ومقارنة. إحنا مبنبيعش المنتجات ومبنتأكدش إنها أصلية، والأسعار والمقاسات
            المتاحة ممكن تتغيّر. اتأكد من المتجر قبل ما تدفع.
          </p>
          <div className="mt-8 flex flex-col items-center justify-between gap-5 border-t border-border pt-8 text-sm sm:flex-row">
            <div className="text-center sm:text-start">
              <Logo className="text-[1.75rem] text-foreground" />
              <p className="mt-1 text-muted-foreground">لاقي مقاسك في مصر 🇪🇬</p>
            </div>
            <div className="flex gap-4">
              <Link to="/shoes/sellers" className="font-semibold text-primary">
                كل المتاجر
              </Link>
              <Link
                to="/shoes/search"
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
