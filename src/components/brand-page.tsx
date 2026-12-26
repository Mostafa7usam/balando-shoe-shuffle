import { Link } from "@tanstack/react-router";
import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { SellerBadge } from "@/components/seller-badge";
import { BRANDS, type BrandConfig } from "@/lib/brands";
import { getProductUrl, type BrandLoadResult, type FeaturedProduct } from "@/lib/brand-data";
import { formatCount, formatEGP, formatNumber, formatPrice } from "@/lib/format";

const SITE_URL = "https://waggado.app";

function disclaimer(brand: BrandConfig) {
  return `Listings come from independent online stores. waggado is a search tool: we don’t sell these products, we don’t verify that they are authentic, and prices and stock can change. We aren’t affiliated with ${brand.name}.`;
}

function brandLabel(brand: BrandConfig) {
  return brand.slug === "on-running" ? "On running" : brand.name;
}

export function buildBrandHead(brand: BrandConfig, loaderData: BrandLoadResult | undefined) {
  const url = `${SITE_URL}${brand.path}`;
  const label = brandLabel(brand);
  const exampleModels = brand.models
    .slice(0, 3)
    .map((model) => model.name)
    .join(", ");
  let title = `${label} Shoes in Egypt — Compare Prices | waggado`;
  let description = `Compare ${label} shoe prices from independent stores in Egypt. ${exampleModels} and more, in EGP.`;
  let total = 0;

  if (loaderData?.ok) {
    total = loaderData.totalListings;
    const count = formatCount(loaderData.totalListings);
    title = `${label} Shoes in Egypt — Compare ${count} Listings | waggado`;
    description = `Compare ${count} ${label} shoe listings from ${formatNumber(loaderData.sellerCount)} independent stores in Egypt. Most priced between EGP ${formatPrice(loaderData.p10)} and EGP ${formatPrice(loaderData.p90)}. ${exampleModels} and more.`;
  }

  const faq = loaderData?.ok
    ? [
        {
          q: `How much do ${label} shoes cost in Egypt?`,
          a: `Most ${label} listings on waggado are priced between EGP ${formatPrice(loaderData.p10)} and EGP ${formatPrice(loaderData.p90)}, with a typical price of EGP ${formatPrice(loaderData.median)}.`,
        },
        {
          q: `Where can I buy ${label} shoes in Egypt?`,
          a: `waggado lists ${label} shoes from ${formatNumber(loaderData.sellerCount)} independent online stores in Egypt. Each listing links to the seller’s own store, where you order directly.`,
        },
        {
          q: `Does waggado sell ${label} shoes?`,
          a: "No. waggado compares listings; links take you to the seller’s own online store.",
        },
      ]
    : [];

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
        about: { "@type": "Brand", name: brand.name },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "waggado", item: `${SITE_URL}/shoes` },
          { "@type": "ListItem", position: 2, name: `${label} shoes`, item: url },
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

function ProductImage({
  src,
  title,
  loading,
}: {
  src: string;
  title: string;
  loading: "eager" | "lazy";
}) {
  const [hasError, setHasError] = useState(false);

  if (hasError) {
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

// Product cards with the seller's logo and name, so it is clear the store sells the shoe.
export function ProductGrid({ products }: { products: FeaturedProduct[] }) {
  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
      {products.map((product, index) => {
        const productUrl = getProductUrl(product.cheapestOffer.productUrl);
        const storeName = product.cheapestOffer.storeName;
        const additionalStores = product.stores
          .filter((store) => store.storeName !== storeName)
          .slice(0, 3)
          .map((store) => store.storeName);

        return (
          <article
            key={product.key}
            className="group overflow-hidden rounded-3xl bg-card p-2 transition-shadow hover:shadow-lg sm:p-3"
          >
            <a
              href={productUrl ?? undefined}
              target="_blank"
              rel="nofollow noopener noreferrer"
              aria-label={`View ${product.title} at ${storeName}`}
              className={productUrl ? "cursor-pointer" : "cursor-default"}
            >
              <div className="aspect-square overflow-hidden rounded-2xl bg-white">
                <ProductImage
                  src={product.cheapestOffer.imageUrl}
                  title={product.title}
                  loading={index < 4 ? "eager" : "lazy"}
                />
              </div>
            </a>
            <div className="px-1.5 pb-2 pt-4 sm:px-2">
              <SellerBadge
                name={storeName}
                productUrl={product.cheapestOffer.productUrl}
                logoUrl={product.cheapestOffer.profilePicUrl}
                className="mb-3"
              />
              <h3 className="line-clamp-2 min-h-12 font-semibold text-foreground">
                {product.title}
              </h3>
              <p className="mt-1 font-display text-xl font-bold text-foreground sm:text-2xl">
                {product.minPrice === product.maxPrice
                  ? formatEGP(product.minPrice)
                  : `${formatEGP(product.minPrice)}–${formatEGP(product.maxPrice)}`}
              </p>
              {product.stores.length > 1 && (
                <p className="mt-1 text-sm text-muted-foreground">
                  {formatNumber(product.stores.length)} stores
                </p>
              )}
              {additionalStores.length > 0 && (
                <p className="mt-2 line-clamp-2 text-xs text-muted-foreground">
                  Also at: {additionalStores.join(", ")}
                </p>
              )}
              {productUrl && (
                <a
                  href={productUrl}
                  target="_blank"
                  rel="nofollow noopener noreferrer"
                  className="mt-3 block text-sm font-semibold text-foreground underline underline-offset-4"
                >
                  View at {storeName} →
                </a>
              )}
            </div>
          </article>
        );
      })}
    </div>
  );
}

export function BrandPage({ brand, data }: { brand: BrandConfig; data: BrandLoadResult }) {
  const label = brandLabel(brand);
  const isAvailable = data.ok;
  const products = isAvailable ? data.products : [];
  const totalListings = isAvailable ? data.totalListings : 0;
  const sellerCount = isAvailable ? data.sellerCount : 0;
  const models = isAvailable ? data.models : [];
  const p10 = isAvailable ? formatEGP(data.p10) : "—";
  const p90 = isAvailable ? formatEGP(data.p90) : "—";
  const typicalPrice = isAvailable ? formatEGP(data.median) : "—";
  const topModels = models.slice(0, 3);
  const otherBrands = BRANDS.filter((other) => other.slug !== brand.slug);

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader
        rightContent={
          <p className="text-sm font-semibold text-muted-foreground">
            {formatCount(totalListings)} {label} shoes{" "}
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
              / <span className="text-foreground">{label} shoes</span>
            </nav>

            <section className="mt-6">
              <p className="font-semibold text-primary">{label} shoes in Egypt</p>
              <h1 className="mt-2 font-display text-4xl font-bold leading-[1.1] text-foreground sm:text-6xl">
                {label} shoes in Egypt: compare prices
              </h1>
              <p className="mt-5 max-w-3xl text-lg text-foreground">
                {isAvailable
                  ? `Compare ${formatCount(totalListings)} ${label} listings from ${formatNumber(sellerCount)} independent stores in Egypt. Most are priced between ${p10} and ${p90}, with a typical price of ${typicalPrice}. Pick your size, compare prices in EGP, and buy directly from the store.`
                  : `${label} pricing data is temporarily unavailable.`}
              </p>
              <p className="mt-2 max-w-3xl text-xs text-muted-foreground">{disclaimer(brand)}</p>
            </section>
          </div>
        </div>

        <div className="mx-auto max-w-7xl px-4 pb-20 pt-10">
          {models.length > 0 && (
            <nav aria-label={`Shop ${label} by model`} className="mt-7">
              <h2 className="mb-3 font-display text-xl font-bold text-foreground">Shop by model</h2>
              <div className="flex flex-wrap gap-2">
                {models.map(({ name, term, listings }) => (
                  <Link
                    key={name}
                    to="/shoes/search"
                    search={{ q: `${brand.searchTerm} ${term}` }}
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
                  Featured {label} shoes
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
                {label} shoes are temporarily unavailable. Please try again later.
              </p>
            ) : (
              <ProductGrid products={products} />
            )}
          </section>

          {models.length > 0 && (
            <section className="mt-12">
              <h2 className="mb-4 font-display text-3xl font-bold text-foreground">
                {label} price guide in Egypt
              </h2>
              <div className="overflow-x-auto rounded-2xl border border-border bg-card">
                <table className="w-full min-w-[32rem] text-left text-sm">
                  <thead className="bg-muted text-foreground">
                    <tr>
                      <th scope="col" className="px-4 py-3 font-semibold">
                        Model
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
                    {models.map((model) => (
                      <tr key={model.name} className="border-t border-border">
                        <th scope="row" className="px-4 py-3 font-medium text-foreground">
                          {label} {model.name}
                        </th>
                        <td className="px-4 py-3 text-muted-foreground">
                          {formatNumber(model.listings)}
                        </td>
                        <td className="px-4 py-3 text-muted-foreground">
                          {model.medianPrice === null ? "—" : formatEGP(model.medianPrice)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="mt-2 text-xs text-muted-foreground">
                Typical price is the median listed price across stores, updated hourly from live
                listings.
              </p>
            </section>
          )}

          <section className="mt-12">
            <h2 className="mb-4 font-display text-3xl font-bold text-foreground">
              Questions about {label} shoes in Egypt
            </h2>
            <div className="space-y-5">
              <div>
                <h3 className="font-display text-lg font-bold text-foreground">
                  How much do {label} shoes cost in Egypt?
                </h3>
                <p className="mt-1 text-muted-foreground">
                  Most listings are between {p10} and {p90}, with a typical price of {typicalPrice}.
                </p>
              </div>
              <div>
                <h3 className="font-display text-lg font-bold text-foreground">
                  Which {label} models are listed most?
                </h3>
                <p className="mt-1 text-muted-foreground">
                  {topModels.length > 0
                    ? topModels
                        .map((model) => `${model.name} (${formatNumber(model.listings)})`)
                        .join(", ") + "."
                    : "Model listing data is temporarily unavailable."}
                </p>
              </div>
              <div>
                <h3 className="font-display text-lg font-bold text-foreground">
                  Where can I buy {label} shoes in Egypt?
                </h3>
                <p className="mt-1 text-muted-foreground">
                  waggado lists {label} shoes from {formatNumber(sellerCount)} independent online
                  stores in Egypt. Each listing shows the store’s name and logo and links to the
                  store, where you order directly.
                </p>
              </div>
              <div>
                <h3 className="font-display text-lg font-bold text-foreground">
                  Are these shoes authentic?
                </h3>
                <p className="mt-1 text-muted-foreground">
                  waggado doesn’t verify authenticity. Ask the seller about the shoes’ origin and
                  return policy before buying.
                </p>
              </div>
            </div>
          </section>

          <section className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-sand p-6">
            <p className="font-medium text-foreground">
              Looking for a specific size, color, or price? Filter all {label} listings.
            </p>
            <Link
              to="/shoes/search"
              search={{ q: brand.searchTerm }}
              className="inline-flex items-center gap-2 min-h-12 rounded-xl bg-primary px-5 font-semibold text-primary-foreground transition-opacity hover:opacity-90"
            >
              Filter {label} shoes
              <ArrowRight className="h-4 w-4" />
            </Link>
          </section>

          <nav aria-label="Other brands" className="mt-10">
            <h2 className="mb-3 font-display text-xl font-bold text-foreground">
              Compare other brands
            </h2>
            <div className="flex flex-wrap gap-2">
              {otherBrands.map((other) => (
                <Link
                  key={other.slug}
                  to={other.path}
                  className="rounded-xl border-[1.5px] border-foreground px-4 py-2 text-sm font-semibold text-foreground transition-colors hover:border-primary hover:bg-primary hover:text-primary-foreground"
                >
                  {brandLabel(other)} shoes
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
