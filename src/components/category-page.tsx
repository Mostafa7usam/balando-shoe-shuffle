import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { ProductGrid } from "@/components/brand-page";
import { formatCount, formatEGP, formatNumber, formatPrice } from "@/lib/format";
import { BRANDS } from "@/lib/brands";
import { CATEGORIES, type CategoryConfig } from "@/lib/categories";
import type { BrandLoadResult } from "@/lib/brand-data";

const SITE_URL = "https://waggado.app";

const DISCLAIMER =
  "Listings come from independent online stores. waggado is a search tool: we don’t sell these products, we don’t verify that they are authentic, and prices and stock can change.";

function lower(category: CategoryConfig) {
  return category.name.toLowerCase();
}

function buildFaq(category: CategoryConfig, data: BrandLoadResult | undefined) {
  if (!data?.ok) return [];
  const label = lower(category);
  const top = data.models
    .slice(0, 3)
    .map((group) => group.name)
    .join(", ");
  return [
    {
      q: `How much do ${label} cost in Egypt?`,
      a: `Most ${label} listed on waggado are priced between EGP ${formatPrice(data.p10)} and EGP ${formatPrice(data.p90)}, with a typical price of EGP ${formatPrice(data.median)}.`,
    },
    {
      q: `Where can I buy ${label} in Egypt?`,
      a: `waggado lists ${label} from ${formatNumber(data.sellerCount)} independent online stores in Egypt. Each listing shows the store’s name and logo and links to the store, where you order directly.`,
    },
    ...(top
      ? [
          {
            q: `Which ${label} are listed most?`,
            a: `By number of listings: ${top}.`,
          },
        ]
      : []),
    { q: `Any tips for buying ${label} online?`, a: category.tip },
    {
      q: `Does waggado sell ${label}?`,
      a: "No. waggado compares listings; links take you to the seller’s own online store.",
    },
  ];
}

export function buildCategoryHead(
  category: CategoryConfig,
  loaderData: BrandLoadResult | undefined,
) {
  const url = `${SITE_URL}${category.path}`;
  const label = category.name;
  let title = `${label} in Egypt — Compare Prices | waggado`;
  let description = `Compare ${lower(category)} prices from independent stores in Egypt, in EGP. Pick your size and buy directly from the store.`;
  let total = 0;

  if (loaderData?.ok) {
    total = loaderData.totalListings;
    const count = formatCount(loaderData.totalListings);
    title = `${label} in Egypt — Compare ${count} Listings | waggado`;
    description = `Compare ${count} ${lower(category)} listings from ${formatNumber(loaderData.sellerCount)} independent stores in Egypt. Most priced between EGP ${formatPrice(loaderData.p10)} and EGP ${formatPrice(loaderData.p90)}.`;
  }

  const faq = buildFaq(category, loaderData);
  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        name: title,
        url,
        description,
        inLanguage: "en",
        numberOfItems: total,
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "waggado", item: `${SITE_URL}/shoes` },
          { "@type": "ListItem", position: 2, name: label, item: url },
        ],
      },
      ...(faq.length > 0
        ? [
            {
              "@type": "FAQPage",
              mainEntity: faq.map(({ q, a }) => ({
                "@type": "Question",
                name: q,
                acceptedAnswer: { "@type": "Answer", text: a },
              })),
            },
          ]
        : []),
    ],
  };

  return {
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:url", content: url },
      { name: "twitter:card", content: "summary_large_image" },
      { property: "og:type", content: "website" },
    ],
    links: [{ rel: "canonical", href: url }],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify(structuredData).replace(/</g, "\\u003c"),
      },
    ],
  };
}

export function CategoryPage({
  category,
  data,
}: {
  category: CategoryConfig;
  data: BrandLoadResult;
}) {
  const label = category.name;
  const labelLower = lower(category);
  const isAvailable = data.ok;
  const products = isAvailable ? data.products : [];
  const totalListings = isAvailable ? data.totalListings : 0;
  const sellerCount = isAvailable ? data.sellerCount : 0;
  const groups = isAvailable ? data.models : [];
  const p10 = isAvailable ? formatEGP(data.p10) : "—";
  const p90 = isAvailable ? formatEGP(data.p90) : "—";
  const typicalPrice = isAvailable ? formatEGP(data.median) : "—";
  const faq = buildFaq(category, data);
  const otherCategories = CATEGORIES.filter((other) => other.slug !== category.slug);

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader
        rightContent={
          <p className="text-sm font-semibold text-muted-foreground">
            {formatCount(totalListings)} {labelLower}{" "}
            <span className="text-foreground">from {formatNumber(sellerCount)} stores</span>
          </p>
        }
      />

      <main>
        <div className="on-dark">
          <div className="mx-auto max-w-7xl px-4 pb-12 pt-6">
            <nav aria-label="Breadcrumb" className="text-sm text-muted-foreground">
              <Link to="/shoes" className="hover:text-primary">
                waggado
              </Link>{" "}
              / <span className="text-foreground">{label}</span>
            </nav>

            <section className="mt-6">
              <p className="font-semibold text-primary">{label} in Egypt</p>
              <h1 className="mt-2 font-display text-4xl font-bold leading-[1.1] text-foreground sm:text-6xl">
                {label} in Egypt: compare prices
              </h1>
              <p className="mt-5 max-w-3xl text-lg text-foreground">
                {isAvailable
                  ? `Compare ${formatCount(totalListings)} ${labelLower} listings from ${formatNumber(sellerCount)} independent stores in Egypt. Most are priced between ${p10} and ${p90}, with a typical price of ${typicalPrice}. Pick your size, compare prices in EGP, and buy directly from the store.`
                  : `${label} pricing data is temporarily unavailable.`}
              </p>
              <p className="mt-2 max-w-3xl text-xs text-muted-foreground">{DISCLAIMER}</p>
            </section>
          </div>
        </div>

        <div className="mx-auto max-w-7xl px-4 pb-20 pt-10">
          {groups.length > 0 && (
            <nav aria-label={`Shop ${labelLower} by type or brand`} className="mt-7">
              <h2 className="mb-3 font-display text-xl font-bold text-foreground">
                Shop by type or brand
              </h2>
              <div className="flex flex-wrap gap-2">
                {groups.map(({ name, term, listings }) => (
                  <Link
                    key={name}
                    to="/shoes/search"
                    search={{
                      q: (category.matches as readonly string[]).includes(term)
                        ? term
                        : `${term} ${category.searchTerm}`,
                    }}
                    className="rounded-xl border-[1.5px] border-foreground px-4 py-2 text-sm font-semibold text-foreground transition-colors hover:border-primary hover:bg-primary hover:text-primary-foreground"
                  >
                    {name} <span className="font-normal">({formatNumber(listings)})</span>
                  </Link>
                ))}
              </div>
            </nav>
          )}

          <section className="mt-10">
            <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
              <div>
                <h2 className="font-display text-3xl font-bold text-foreground">
                  Featured {labelLower}
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  Sold by independent online stores in Egypt. The cheapest store is shown first.
                </p>
              </div>
              <p className="text-sm text-muted-foreground">
                Showing {formatNumber(products.length)} of {formatCount(totalListings)} listings
              </p>
            </div>

            {!isAvailable || products.length === 0 ? (
              <p className="rounded-2xl border border-dashed border-border px-5 py-10 text-center text-sm text-muted-foreground">
                {label} are temporarily unavailable. Please try again later.
              </p>
            ) : (
              <ProductGrid products={products} />
            )}
          </section>

          {groups.length > 0 && (
            <section className="mt-12">
              <h2 className="mb-4 font-display text-3xl font-bold text-foreground">
                {label} price guide in Egypt
              </h2>
              <div className="overflow-x-auto rounded-2xl border border-border bg-card">
                <table className="w-full min-w-[32rem] text-left text-sm">
                  <thead className="bg-muted text-foreground">
                    <tr>
                      <th scope="col" className="px-4 py-3 font-semibold">
                        Type or brand
                      </th>
                      <th scope="col" className="px-4 py-3 font-semibold">
                        Listings
                      </th>
                      <th scope="col" className="px-4 py-3 font-semibold">
                        Typical price
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {groups.map((group) => (
                      <tr key={group.name} className="border-t border-border">
                        <th scope="row" className="px-4 py-3 font-medium text-foreground">
                          {group.name} {labelLower}
                        </th>
                        <td className="px-4 py-3 text-muted-foreground">
                          {formatNumber(group.listings)}
                        </td>
                        <td className="px-4 py-3 text-muted-foreground">
                          {group.medianPrice === null ? "—" : formatEGP(group.medianPrice)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="mt-2 text-xs text-muted-foreground">
                Typical price is the median listed price across stores, updated hourly from live
                listings. A listing can appear in more than one row.
              </p>
            </section>
          )}

          {faq.length > 0 && (
            <section className="mt-12">
              <h2 className="mb-4 font-display text-3xl font-bold text-foreground">
                Questions about {labelLower} in Egypt
              </h2>
              <div className="space-y-5">
                {faq.map(({ q, a }) => (
                  <div key={q}>
                    <h3 className="font-display text-lg font-bold text-foreground">{q}</h3>
                    <p className="mt-1 text-muted-foreground">{a}</p>
                  </div>
                ))}
              </div>
            </section>
          )}

          <section className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-sand p-6">
            <p className="font-medium text-foreground">
              Looking for a specific size, color, or price? Filter all {labelLower} listings.
            </p>
            <Link
              to="/shoes/search"
              search={{ q: category.searchTerm }}
              className="inline-flex items-center gap-2 min-h-12 rounded-xl bg-primary px-5 font-semibold text-primary-foreground transition-opacity hover:opacity-90"
            >
              Filter {labelLower}
              <ArrowRight className="h-4 w-4" />
            </Link>
          </section>

          <nav aria-label="Other shoe types" className="mt-10">
            <h2 className="mb-3 font-display text-xl font-bold text-foreground">
              Compare other shoe types
            </h2>
            <div className="flex flex-wrap gap-2">
              {otherCategories.map((other) => (
                <Link
                  key={other.slug}
                  to={other.path}
                  className="rounded-xl border-[1.5px] border-foreground px-4 py-2 text-sm font-semibold text-foreground transition-colors hover:border-primary hover:bg-primary hover:text-primary-foreground"
                >
                  {other.name}
                </Link>
              ))}
            </div>
            <h2 className="mb-3 mt-6 font-display text-xl font-bold text-foreground">
              Compare by brand
            </h2>
            <div className="flex flex-wrap gap-2">
              {BRANDS.map((brand) => (
                <Link
                  key={brand.slug}
                  to={brand.path}
                  className="rounded-xl border-[1.5px] border-foreground px-4 py-2 text-sm font-semibold text-foreground transition-colors hover:border-primary hover:bg-primary hover:text-primary-foreground"
                >
                  {brand.slug === "on-running" ? "On running" : brand.name} shoes
                </Link>
              ))}
            </div>
          </nav>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
