import type { TrendingProduct } from "@/lib/trending";
import { SellerBadge } from "@/components/seller-badge";
import { getSellerName } from "@/lib/seller";

type HeroCollageProps = {
  products: TrendingProduct[];
  lang: "en" | "ar";
};

function safeStoreUrl(value: string | null) {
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

/**
 * Desktop-only grid of real products next to the hero copy, so the hero shows
 * what the site actually has instead of leaving empty space.
 */
export function HeroCollage({ products, lang }: HeroCollageProps) {
  const tiles = products.filter((product) => product.image_url).slice(0, 4);
  if (tiles.length < 4) return null;

  return (
    <div className="hidden rounded-3xl bg-primary/10 p-4 lg:block">
      <p className="mb-3 px-1 text-xs font-bold uppercase tracking-wide text-primary">
        {lang === "ar" ? "الأكتر بحثًا دلوقتي" : "Trending now"}
      </p>
      <div className="grid grid-cols-2 gap-3">
        {tiles.map((product, index) => {
          const url = safeStoreUrl(product.product_url);
          const price =
            lang === "ar"
              ? `${product.price_egp.toLocaleString("en-US")} جنيه`
              : `EGP ${product.price_egp.toLocaleString("en-EG")}`;
          return (
            <div
              key={product.id}
              className="relative group overflow-hidden rounded-2xl border border-border bg-card shadow-sm transition-shadow hover:shadow-md"
            >
              {url && (
                <a
                  href={url ?? undefined}
                  target={url ? "_blank" : undefined}
                  rel={url ? "nofollow noopener noreferrer" : undefined}
                  aria-label={product.title}
                  className="absolute inset-0 z-[1] rounded-2xl"
                />
              )}
              <div className="aspect-square overflow-hidden bg-muted">
                <img
                  src={product.image_url ?? undefined}
                  alt=""
                  loading={index < 2 ? "eager" : "lazy"}
                  decoding="async"
                  className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-105"
                />
              </div>
              <div className="px-3 py-2">
                <p className="text-sm font-bold text-primary">{price}</p>
                <SellerBadge
                  name={getSellerName(product.product_url, product.display_name, lang)}
                  productUrl={product.product_url}
                  logoUrl={product.profile_pic_url}
                  lang={lang}
                  size="compact"
                  className="mt-1.5"
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
