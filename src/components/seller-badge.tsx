import { Instagram } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useSellerFor } from "@/lib/sellers-context";

type SellerBadgeProps = {
  name: string;
  logoUrl: string | null | undefined;
  // Product link, used to find the seller's Instagram page.
  productUrl?: string | null;
  lang?: "en" | "ar";
  // "compact" is for small tiles such as the hero collage.
  size?: "default" | "compact";
  className?: string;
};

// Seller logo + name (linked to the store's Instagram when known) and a short
// authenticity note. Shown on every product card so it is clear the shoe is
// sold by an independent store, not by waggado.
// The Instagram link sits above any card-wide link (relative z-10), so cards
// that are clickable as a whole must use an overlay link, not a wrapping <a>.
export function SellerBadge({
  name,
  logoUrl,
  productUrl,
  lang = "en",
  size = "default",
  className = "",
}: SellerBadgeProps) {
  const seller = useSellerFor(productUrl);
  const compact = size === "compact";
  const label = seller ? `@${seller.username}` : name;
  const logo = seller?.profilePicUrl || logoUrl?.trim() || undefined;
  const initial = Array.from(seller?.username ?? name)[0]?.toUpperCase() ?? "W";
  const soldBy = lang === "ar" ? "البيع من" : "Sold by";
  const note =
    lang === "ar" ? "waggado مش بيتأكد إن المنتج أصلي" : "waggado doesn’t verify authenticity";
  const nameClass = `truncate text-start font-semibold ${compact ? "text-xs" : "text-xs sm:text-sm"}`;

  return (
    <div className={className}>
      <div className="flex items-center gap-2">
        <Avatar className={`${compact ? "h-6 w-6" : "h-8 w-8"} shrink-0 border border-border`}>
          <AvatarImage src={logo} alt={`${label} logo`} />
          <AvatarFallback className="text-xs">{initial}</AvatarFallback>
        </Avatar>
        <div className="min-w-0 leading-tight">
          <p className="text-[11px] text-muted-foreground">{soldBy}</p>
          {seller ? (
            <a
              href={seller.instagramUrl}
              target="_blank"
              rel="nofollow noopener noreferrer"
              dir="ltr"
              title={
                lang === "ar"
                  ? `صفحة ${seller.username} على إنستجرام`
                  : `${seller.username} on Instagram`
              }
              className={`relative z-10 flex items-center gap-1 text-foreground hover:text-primary hover:underline ${nameClass}`}
            >
              <Instagram className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span className="truncate">{label}</span>
            </a>
          ) : (
            <p dir="ltr" title={name} className={`text-foreground ${nameClass}`}>
              {name}
            </p>
          )}
        </div>
      </div>
      <p className={`mt-1 text-muted-foreground ${compact ? "text-[10px]" : "text-[11px]"}`}>
        {note}
      </p>
    </div>
  );
}
