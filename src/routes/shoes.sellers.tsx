import { createServerFn } from "@tanstack/react-start";
import { Link, createFileRoute } from "@tanstack/react-router";
import { ExternalLink, Instagram } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { formatCount, formatNumber } from "@/lib/format";
import { fetchSellers, type Seller } from "@/lib/sellers";

const SITE_URL = "https://waggado.app";
const PAGE_URL = `${SITE_URL}/shoes/sellers`;

const getSellersPageData = createServerFn({ method: "GET" }).handler(() => fetchSellers());

function compactNumber(value: number) {
  if (value >= 1_000_000) return `${Math.floor(value / 100_000) / 10}M`;
  if (value >= 1_000) return `${Math.floor(value / 1_000)}K`;
  return String(value);
}

function totals(sellers: Seller[]) {
  return {
    stores: sellers.length,
    listings: sellers.reduce((sum, seller) => sum + seller.listingCount, 0),
  };
}

export const Route = createFileRoute("/shoes/sellers")({
  loader: () => getSellersPageData(),
  head: ({ loaderData }) => {
    const sellers = loaderData ?? [];
    const { stores, listings } = totals(sellers);
    const title =
      stores > 0
        ? `${stores} Shoe Stores in Egypt — Instagram & Websites | waggado`
        : "Shoe Stores in Egypt | waggado";
    const description =
      stores > 0
        ? `The ${stores} independent shoe stores whose ${formatCount(listings)} listings you can compare on waggado, with links to each store’s Instagram page and website.`
        : "Independent shoe stores in Egypt listed on waggado, with links to their Instagram pages and websites.";
    const structuredData = {
      "@context": "https://schema.org",
      "@graph": [
        {
          "@type": "CollectionPage",
          name: title,
          url: PAGE_URL,
          description,
          inLanguage: "en",
        },
        {
          "@type": "ItemList",
          name: "Shoe stores in Egypt listed on waggado",
          numberOfItems: stores,
          itemListElement: sellers.map((seller, index) => ({
            "@type": "ListItem",
            position: index + 1,
            item: {
              "@type": "Store",
              name: `@${seller.username}`,
              url: `https://${seller.storeDomain}`,
              sameAs: [seller.instagramUrl],
              address: { "@type": "PostalAddress", addressCountry: "EG" },
            },
          })),
        },
        {
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "waggado", item: `${SITE_URL}/shoes` },
            { "@type": "ListItem", position: 2, name: "Shoe stores", item: PAGE_URL },
          ],
        },
      ],
    };
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:url", content: PAGE_URL },
        { property: "og:type", content: "website" },
      ],
      links: [{ rel: "canonical", href: PAGE_URL }],
      scripts: [
        {
          type: "application/ld+json",
          children: JSON.stringify(structuredData).replace(/</g, "\\u003c"),
        },
      ],
    };
  },
  staticData: { sitemap: true },
  component: SellersPage,
});

function SellersPage() {
  const sellers = Route.useLoaderData() ?? [];
  const { stores, listings } = totals(sellers);

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader
        rightContent={
          stores > 0 ? (
            <p className="text-sm font-semibold text-muted-foreground">
              {formatNumber(stores)} stores{" "}
              <span className="text-foreground">{formatCount(listings)} listings</span>
            </p>
          ) : undefined
        }
      />

      <main>
        <div className="on-dark">
          <div className="mx-auto max-w-7xl px-4 pb-12 pt-6">
            <nav aria-label="Breadcrumb" className="text-sm text-muted-foreground">
              <Link to="/shoes" className="hover:text-primary">
                waggado
              </Link>{" "}
              / <span className="text-foreground">Shoe stores</span>
            </nav>

            <section className="mt-6">
              <p className="font-semibold text-primary">Who sells the shoes on waggado</p>
              <h1 className="mt-2 font-display text-4xl font-bold leading-[1.1] text-foreground sm:text-6xl">
                Shoe stores in Egypt
              </h1>
              <p className="mt-5 max-w-3xl text-lg text-foreground">
                {stores > 0
                  ? `Every shoe on waggado comes from one of these ${formatNumber(stores)} independent online stores, with ${formatCount(listings)} listings between them. Check a store’s Instagram page or website before you buy, and order directly from the store.`
                  : "The store list is temporarily unavailable. Please try again later."}
              </p>
              <p className="mt-2 max-w-3xl text-xs text-muted-foreground">
                waggado is a search tool: we don’t sell these products and we don’t verify that they
                are authentic. Prices, stock and policies are set by each store.
              </p>
            </section>
          </div>
        </div>

        <div className="mx-auto max-w-7xl px-4 pb-20 pt-10">
          {stores > 0 && (
            <ul className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {sellers.map((seller) => (
                <li key={seller.username} className="flex flex-col rounded-3xl bg-card p-5">
                  <div className="flex items-center gap-3">
                    <Avatar className="h-14 w-14 shrink-0 border border-border">
                      <AvatarImage
                        src={seller.profilePicUrl ?? undefined}
                        alt={`${seller.username} logo`}
                        loading="lazy"
                      />
                      <AvatarFallback className="text-lg font-bold">
                        {seller.username.slice(0, 1).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <div className="min-w-0">
                      <h2 className="truncate font-display text-lg font-bold text-foreground">
                        @{seller.username}
                      </h2>
                      <p className="truncate text-sm text-muted-foreground">{seller.storeDomain}</p>
                    </div>
                  </div>
                  <p className="mt-4 text-sm text-muted-foreground">
                    <span className="font-semibold text-foreground">
                      {formatNumber(seller.listingCount)}
                    </span>{" "}
                    shoe listings
                    {seller.followers !== null && (
                      <>
                        {" · "}
                        <span className="font-semibold text-foreground">
                          {compactNumber(seller.followers)}
                        </span>{" "}
                        Instagram followers
                      </>
                    )}
                  </p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    <a
                      href={seller.instagramUrl}
                      target="_blank"
                      rel="nofollow noopener noreferrer"
                      className="inline-flex items-center gap-1.5 min-h-11 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90"
                    >
                      <Instagram className="h-4 w-4" aria-hidden="true" />
                      Instagram
                    </a>
                    <a
                      href={`https://${seller.storeDomain}`}
                      target="_blank"
                      rel="nofollow noopener noreferrer"
                      className="inline-flex items-center gap-1.5 min-h-11 rounded-xl border-[1.5px] border-foreground px-4 text-sm font-semibold text-foreground transition-colors hover:bg-accent"
                    >
                      <ExternalLink className="h-4 w-4" aria-hidden="true" />
                      Website
                    </a>
                  </div>
                </li>
              ))}
            </ul>
          )}

          <section className="mt-12 max-w-3xl">
            <h2 className="font-display text-3xl font-bold text-foreground">
              How stores get on waggado
            </h2>
            <p className="mt-2 text-muted-foreground">
              waggado lists Egyptian shoe stores that sell online through their own website and
              promote on Instagram. Listings are updated from each store’s website. A store being
              listed here is not an endorsement: always check the store’s reviews, delivery and
              return policy before paying.
            </p>
          </section>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
