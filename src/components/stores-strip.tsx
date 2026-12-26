import { Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useSellers } from "@/lib/sellers-context";

const SHOWN = 10;

// Used until a store logo loads, or when it has expired.
const FALLBACK = ["bg-gold text-ink", "bg-ink text-cream", "bg-sand text-ink"];

// Homepage section that points to /sellers, with the logos of the biggest stores.
export function StoresStrip({ lang }: { lang: "en" | "ar" }) {
  const sellers = useSellers();
  const shown = sellers.slice(0, SHOWN);
  const count = sellers.length;
  const isAr = lang === "ar";

  const title = isAr ? "المتاجر اللي على waggado" : "The stores behind every listing";
  const text = isAr
    ? `كل جزمة على waggado من متجر مصري مستقل. شوف ${count > 0 ? `الـ ${count} متجر` : "كل المتاجر"} وصفحاتهم على إنستجرام ومواقعهم قبل ما تشتري.`
    : `Every shoe on waggado comes from an independent Egyptian store. See ${count > 0 ? `all ${count} stores` : "every store"}, with their Instagram pages and websites, before you buy.`;
  const cta = isAr
    ? `شوف ${count > 0 ? `الـ ${count} متجر` : "كل المتاجر"}`
    : `See all ${count > 0 ? `${count} ` : ""}stores`;
  const Arrow = isAr ? ArrowLeft : ArrowRight;

  return (
    <section aria-labelledby="stores-strip-title" className="mx-auto max-w-7xl px-4 py-16">
      <div className="grid items-center gap-8 lg:grid-cols-2 lg:gap-16">
        <div className="max-w-xl">
          <h2
            id="stores-strip-title"
            className="font-display text-3xl font-bold leading-tight text-foreground sm:text-5xl"
          >
            <Link to="/shoes/sellers" className="hover:underline">
              {title}
            </Link>
          </h2>
          <p className="mt-4 text-foreground">{text}</p>
        </div>
        <div>
          {shown.length > 0 && (
            <ul
              className="flex flex-wrap items-center gap-2.5"
              aria-label={isAr ? "متاجر" : "Stores"}
            >
              {shown.map((seller, index) => (
                <li key={seller.username}>
                  <Avatar className="h-14 w-14 border border-border" title={`@${seller.username}`}>
                    <AvatarImage
                      src={seller.profilePicUrl ?? undefined}
                      alt={`@${seller.username}`}
                      loading="lazy"
                    />
                    <AvatarFallback
                      className={`text-lg font-bold ${FALLBACK[index % FALLBACK.length]}`}
                    >
                      {seller.username.slice(0, 1).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                </li>
              ))}
              {count > shown.length && (
                <li
                  className="flex h-14 w-14 items-center justify-center rounded-full border-2 border-foreground font-semibold text-foreground"
                  dir="ltr"
                >
                  +{count - shown.length}
                </li>
              )}
            </ul>
          )}
          <Link
            to="/shoes/sellers"
            className="mt-6 inline-flex min-h-13 items-center justify-center gap-2 rounded-2xl bg-primary px-7 font-semibold text-primary-foreground transition-opacity hover:opacity-90"
          >
            {cta}
            <Arrow className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
