import { Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useSellers } from "@/lib/sellers-context";

const SHOWN = 10;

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
    <section aria-labelledby="stores-strip-title" className="mx-auto max-w-6xl px-4 py-8">
      <div className="flex flex-col gap-5 rounded-3xl border border-primary/20 bg-accent p-6 sm:p-8 lg:flex-row lg:items-center lg:justify-between">
        <div className="max-w-xl">
          <h2
            id="stores-strip-title"
            className="font-display text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl"
          >
            <Link to="/sellers" className="hover:text-primary">
              {title}
            </Link>
          </h2>
          <p className="mt-2 text-muted-foreground">{text}</p>
          {shown.length > 0 && (
            <ul
              className="mt-4 flex flex-wrap items-center gap-2"
              aria-label={isAr ? "متاجر" : "Stores"}
            >
              {shown.map((seller) => (
                <li key={seller.username}>
                  <Avatar
                    className="h-10 w-10 border-2 border-card shadow-sm"
                    title={`@${seller.username}`}
                  >
                    <AvatarImage
                      src={seller.profilePicUrl ?? undefined}
                      alt={`@${seller.username}`}
                      loading="lazy"
                    />
                    <AvatarFallback className="text-sm font-bold">
                      {seller.username.slice(0, 1).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                </li>
              ))}
              {count > shown.length && (
                <li className="ms-1 text-sm font-semibold text-muted-foreground" dir="ltr">
                  +{count - shown.length}
                </li>
              )}
            </ul>
          )}
        </div>
        <Link
          to="/sellers"
          className="inline-flex shrink-0 items-center justify-center gap-2 self-start rounded-full bg-primary px-6 py-3 font-semibold text-primary-foreground transition-opacity hover:opacity-90 lg:self-center"
        >
          {cta}
          <Arrow className="h-4 w-4" />
        </Link>
      </div>
    </section>
  );
}
