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
 * Real products beside the hero copy: a 2x2 grid on desktop, and a row that
 * scrolls sideways under the search box on smaller screens.
 */
export function HeroCollage({ products, lang }: HeroCollageProps) {
  const tiles = products.filter((product) => product.image_url).slice(0, 4);
  if (tiles.length < 4) return null;

  return (
    <div className="-mx-4 min-w-0 rounded-t-3xl bg-panel py-5 lg:mx-0 lg:rounded-3xl lg:p-5">
      <p className="mb-4 px-4 text-lg font-semibold text-gold lg:px-1">
        {lang === "ar" ? "الأكتر بحثًا دلوقتي" : "Trending now"}
      </p>
      <div className="flex snap-x scroll-px-4 gap-3 overflow-x-auto px-4 pb-1 lg:grid lg:grid-cols-2 lg:overflow-visible lg:px-0 lg:pb-0">
        {tiles.map((product, index) => {
          const url = safeStoreUrl(product.product_url);
          const price =
            lang === "ar"
              ? `${product.price_egp.toLocaleString("en-US")} جنيه`
              : `EGP ${product.price_egp.toLocaleString("en-EG")}`;
          return (
            <div
              key={product.id}
              className="on-light group relative w-44 shrink-0 snap-start rounded-2xl p-2 lg:w-auto"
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
              <div className="aspect-square overflow-hidden rounded-xl bg-white lg:aspect-[4/3]">
                <img
                  src={product.image_url ?? undefined}
                  alt=""
                  loading={index < 2 ? "eager" : "lazy"}
                  decoding="async"
                  className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-105"
                />
              </div>
              <div className="px-1.5 pb-1 pt-2">
                <p className="text-lg font-bold tracking-tight text-foreground">{price}</p>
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
