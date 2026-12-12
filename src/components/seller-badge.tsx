import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

type SellerBadgeProps = {
  name: string;
  logoUrl: string | null | undefined;
  lang?: "en" | "ar";
  // "compact" is for small tiles such as the hero collage.
  size?: "default" | "compact";
  className?: string;
};

// Seller logo + name and a short authenticity note. Shown on every product card
// so it is clear the shoe is sold by an independent store, not by waggado.
export function SellerBadge({
  name,
  logoUrl,
  lang = "en",
  size = "default",
  className = "",
}: SellerBadgeProps) {
  const compact = size === "compact";
  const initial = Array.from(name)[0]?.toUpperCase() ?? "W";
  const soldBy = lang === "ar" ? "البيع من" : "Sold by";
  const note =
    lang === "ar" ? "waggado مش بيتأكد إن المنتج أصلي" : "waggado doesn’t verify authenticity";

  return (
    <div className={className}>
      <div className="flex items-center gap-2">
        <Avatar className={`${compact ? "h-6 w-6" : "h-8 w-8"} shrink-0 border border-border`}>
          <AvatarImage src={logoUrl?.trim() || undefined} alt={`${name} logo`} />
          <AvatarFallback className="text-xs">{initial}</AvatarFallback>
        </Avatar>
        <div className="min-w-0 leading-tight">
          <p className="text-[11px] text-muted-foreground">{soldBy}</p>
          <p
            dir="ltr"
            title={name}
            className={`truncate text-start font-semibold text-foreground ${compact ? "text-xs" : "text-xs sm:text-sm"}`}
          >
            {name}
          </p>
        </div>
      </div>
      <p className={`mt-1 text-muted-foreground ${compact ? "text-[10px]" : "text-[11px]"}`}>
        {note}
      </p>
    </div>
  );
}
