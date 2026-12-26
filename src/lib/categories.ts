// Shoe-type landing pages (e.g. /running-shoes) built from live listings.
// Add a category here, then add a thin route file in src/routes.
import type { BrandModel } from "@/lib/brands";

export type CategoryConfig = {
  slug: string;
  path: string;
  // Plural label used in copy, e.g. "Running shoes".
  name: string;
  arName: string;
  // Lower-case title matches; a listing is included if its title contains any of them.
  matches: readonly string[];
  // Search term used for "browse all" links into /search.
  searchTerm: string;
  // Breakdown rows for the price table and the "shop by" chips.
  groups: readonly BrandModel[];
  // One factual buying tip shown on the page and in the FAQ.
  tip: string;
};

export const CATEGORIES = [
  {
    slug: "sneakers",
    path: "/shoes/sneakers",
    name: "Sneakers",
    arName: "كوتشيات",
    matches: ["sneaker"],
    searchTerm: "sneaker",
    groups: [
      { name: "U.S. Polo Assn.", term: "assn" },
      { name: "Guess", term: "guess" },
      { name: "Tommy Hilfiger", term: "tommy" },
      { name: "Karl Lagerfeld", term: "lagerfeld" },
      { name: "Skechers", term: "skechers" },
      { name: "Calvin Klein", term: "calvin" },
      { name: "Puma", term: "puma" },
      { name: "Adidas", term: "adidas" },
      { name: "Reebok", term: "reebok" },
      { name: "Leather", term: "leather" },
      { name: "Suede", term: "suede" },
      { name: "Slip-on", term: "slip" },
    ],
    tip: "Many stores list sneakers by model name only (for example Samba or 530), so if you know the model, search for it as well. Check the size chart too, because EU sizing varies between brands.",
  },
  {
    slug: "running-shoes",
    path: "/shoes/running-shoes",
    name: "Running shoes",
    arName: "جزم جري",
    matches: ["running", "trail run"],
    searchTerm: "running",
    groups: [
      { name: "Adidas", term: "adidas" },
      { name: "Nike", term: "nike" },
      { name: "Asics", term: "asics" },
      { name: "On", term: "on cloud" },
      { name: "New Balance", term: "new balance" },
      { name: "Puma", term: "puma" },
      { name: "Reebok", term: "reebok" },
      { name: "Skechers", term: "skechers" },
      { name: "Trail", term: "trail" },
    ],
    tip: "Compare the same model across stores: running shoes are usually listed by model name (for example Asics Gel-Kayano or On Cloudmonster), so search the exact model and check which sizes each store has.",
  },
  {
    slug: "slippers",
    path: "/shoes/slippers",
    name: "Slippers & slides",
    arName: "شباشب",
    matches: ["slipper", "slide", "flip flop", "شبشب"],
    searchTerm: "slide",
    groups: [
      { name: "UGG", term: "ugg" },
      { name: "Adidas", term: "adidas" },
      { name: "Nike", term: "nike" },
      { name: "Puma", term: "puma" },
      { name: "Slides", term: "slide" },
      { name: "Slippers", term: "slipper" },
      { name: "Suede", term: "suede" },
    ],
    tip: "Slides often come in whole sizes only. If you are between sizes, check the store’s size chart before ordering.",
  },
  {
    slug: "clogs",
    path: "/shoes/clogs",
    name: "Clogs",
    arName: "كلوج",
    matches: ["clog", "crocs", "boston"],
    searchTerm: "clog",
    groups: [
      { name: "Birkenstock Boston", term: "boston" },
      { name: "UGG", term: "ugg" },
      { name: "Crocs", term: "crocs" },
      { name: "Suede", term: "suede" },
      { name: "Leather", term: "leather" },
    ],
    tip: "Many clogs listed in Egypt are inspired by well-known designs. waggado doesn’t verify authenticity, so ask the store whether a pair is original before you buy.",
  },
  {
    slug: "boots",
    path: "/shoes/boots",
    name: "Boots",
    arName: "بوت",
    matches: ["boot"],
    searchTerm: "boot",
    groups: [
      { name: "UGG", term: "ugg" },
      { name: "Chelsea", term: "chelsea" },
      { name: "Timberland", term: "timberland" },
      { name: "Ankle", term: "ankle" },
      { name: "Leather", term: "leather" },
      { name: "Suede", term: "suede" },
      { name: "Dr. Martens", term: "dr. martens" },
    ],
    tip: "Winter boots sell out fastest in popular sizes. Compare a few stores and check stock for your size before ordering.",
  },
  {
    slug: "sandals",
    path: "/shoes/sandals",
    name: "Sandals",
    arName: "صنادل",
    matches: ["sandal", "espadrille"],
    searchTerm: "sandal",
    groups: [
      { name: "Leather", term: "leather" },
      { name: "Suede", term: "suede" },
      { name: "Birkenstock", term: "birkenstock" },
      { name: "Espadrilles", term: "espadrille" },
      { name: "UGG", term: "ugg" },
    ],
    tip: "For sandals, check whether the store lists women’s or men’s sizing, and ask about exchanges if the fit is wrong.",
  },
] as const satisfies readonly CategoryConfig[];

export type CategorySlug = (typeof CATEGORIES)[number]["slug"];

export function getCategory(slug: string): CategoryConfig | undefined {
  return CATEGORIES.find((category) => category.slug === slug);
}
