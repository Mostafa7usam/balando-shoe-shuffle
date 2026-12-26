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
    submitDefault: "وريني الجزم",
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
      className="mt-6 w-full"
      onSubmit={(event) => {
        event.preventDefault();
        const normalized = normalizeArabicQuery(query);
        void navigate({
          to: "/shoes/search",
          search: { q: normalized || undefined, size: size ?? undefined },
        });
      }}
    >
      <div className="relative">
        <Search className="pointer-events-none absolute start-4 top-1/2 h-5 w-5 -translate-y-1/2 text-ink" />
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          aria-label={copy.inputLabel}
          placeholder={copy.placeholder}
          className="w-full min-h-14 rounded-2xl bg-white pe-4 ps-12 text-ellipsis text-base font-medium text-ink placeholder:text-[#6b6156] focus:outline-none focus:ring-3 focus:ring-ring"
        />
      </div>

      <fieldset className="mt-4">
        <legend className="mb-2.5 font-semibold text-foreground">{copy.sizeLabel}</legend>
        <div
          role="group"
          aria-label={copy.sizeGroupLabel}
          className="grid grid-cols-6 gap-2 sm:flex sm:flex-wrap"
        >
          {SIZES.map((value) => (
            <button
              key={value}
              type="button"
              aria-pressed={size === value}
              onClick={() => setSize(size === value ? null : value)}
              className={`h-12 rounded-xl text-base font-semibold transition-colors sm:w-11.5 ${
                size === value
                  ? "bg-primary text-primary-foreground"
                  : "bg-white text-ink hover:bg-sand"
              }`}
            >
              {value}
            </button>
          ))}
        </div>
      </fieldset>

      <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
        <button
          type="submit"
          className="inline-flex min-h-14 w-full items-center justify-center gap-2 rounded-2xl bg-primary px-7 text-lg font-semibold text-primary-foreground transition-opacity hover:opacity-90 sm:w-auto"
        >
          {size ? copy.submitWithSize(size) : copy.submitDefault}
          <Arrow className="h-4 w-4" />
        </button>
        <p className="w-full text-center text-sm text-foreground sm:w-auto sm:text-start sm:text-base">
          {copy.trust}
        </p>
      </div>
    </form>
  );
}
