import { useNavigate } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, Search } from "lucide-react";
import { useState } from "react";
import { normalizeArabicQuery } from "@/lib/arabic-query";

const SIZES = ["36", "37", "38", "39", "40", "41", "42", "43", "44", "45", "46", "47"];

const COPY = {
  en: {
    searchLabel: "Search shoes",
    inputLabel: "Search a brand or model",
    placeholder: "Search a brand or model, e.g. adidas Samba",
    sizeLabel: "Your size (EU)",
    sizeGroupLabel: "Choose your EU shoe size",
    submitDefault: "Show me shoes",
    submitWithSize: (size: string) => `Show shoes in size ${size}`,
    trust: "We don’t sell shoes. You buy directly from the store.",
  },
  ar: {
    searchLabel: "البحث عن الأحذية",
    inputLabel: "ابحث عن ماركة أو موديل",
    placeholder: "دوّر على ماركة أو موديل… مثلًا: اديداس سامبا",
    sizeLabel: "اختار مقاسك (EU)",
    sizeGroupLabel: "اختار مقاس الجزمة (EU)",
    submitDefault: "وريني الكوتشي",
    submitWithSize: (size: string) => `وريني مقاس ${size}`,
    trust: "waggado مش بتبيع جزم. بتشتري من المتجر نفسه.",
  },
} as const;

type HeroSearchProps = {
  lang: "en" | "ar";
};

/**
 * Search box + EU size picker shown directly under the homepage headline.
 * Sends visitors to /search with the query and size already applied.
 */
export function HeroSearch({ lang }: HeroSearchProps) {
  const navigate = useNavigate();
  const copy = COPY[lang];
  const [query, setQuery] = useState("");
  const [size, setSize] = useState<string | null>(null);
  const Arrow = lang === "ar" ? ArrowLeft : ArrowRight;

  return (
    <form
      role="search"
      aria-label={copy.searchLabel}
      className="mt-6 max-w-2xl"
      onSubmit={(event) => {
        event.preventDefault();
        const normalized = normalizeArabicQuery(query);
        void navigate({
          to: "/search",
          search: { q: normalized || undefined, size: size ?? undefined },
        });
      }}
    >
      <div className="relative">
        <Search className="pointer-events-none absolute start-3 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          aria-label={copy.inputLabel}
          placeholder={copy.placeholder}
          className="w-full rounded-xl border border-input bg-card py-3.5 pe-4 ps-10 text-base text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
        />
      </div>

      <fieldset className="mt-4">
        <legend className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          {copy.sizeLabel}
        </legend>
        <div role="group" aria-label={copy.sizeGroupLabel} className="flex flex-wrap gap-2">
          {SIZES.map((value) => (
            <button
              key={value}
              type="button"
              aria-pressed={size === value}
              onClick={() => setSize(size === value ? null : value)}
              className={`h-11 min-w-11 rounded-lg border px-2 text-sm font-semibold transition-colors ${
                size === value
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-input bg-card text-foreground hover:bg-accent"
              }`}
            >
              {value}
            </button>
          ))}
        </div>
      </fieldset>

      <button
        type="submit"
        className="mt-5 inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3.5 font-display font-bold text-primary-foreground shadow-lg shadow-primary/25 transition-transform hover:scale-[1.03]"
      >
        {size ? copy.submitWithSize(size) : copy.submitDefault}
        <Arrow className="h-4 w-4" />
      </button>
      <p className="mt-3 text-sm text-muted-foreground">{copy.trust}</p>
    </form>
  );
}
