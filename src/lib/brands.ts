// Brand landing pages. Each brand gets its own indexable page (e.g. /nike) built
// from live listings. Add a brand here, then add a thin route file in src/routes.

export type BrandModel = { name: string; term: string };

export type BrandConfig = {
  slug: string;
  path: string;
  name: string;
  arName: string;
  // Lower-case text that must appear in the product title.
  match: string;
  // Search term used for "browse all" links into /search.
  searchTerm: string;
  models: readonly BrandModel[];
};

export const BRANDS = [
  {
    slug: "adidas",
    path: "/shoes/adidas",
    name: "Adidas",
    arName: "اديداس",
    match: "adidas",
    searchTerm: "adidas",
    models: [
      { name: "Samba", term: "samba" },
      { name: "Campus", term: "campus" },
      { name: "Handball Spezial", term: "spezial" },
      { name: "Gazelle", term: "gazelle" },
      { name: "Yeezy", term: "yeezy" },
      { name: "Adizero", term: "adizero" },
      { name: "Forum", term: "forum" },
      { name: "Slides", term: "slide" },
      { name: "Superstar", term: "superstar" },
    ],
  },
  {
    slug: "nike",
    path: "/shoes/nike",
    name: "Nike",
    arName: "نايك",
    match: "nike",
    searchTerm: "nike",
    models: [
      { name: "Air Force 1", term: "air force" },
      { name: "Air Max", term: "air max" },
      { name: "Dunk", term: "dunk" },
      { name: "Cortez", term: "cortez" },
      { name: "Air Jordan", term: "jordan" },
      { name: "Zoom", term: "zoom" },
      { name: "P-6000", term: "p-6000" },
      { name: "Vomero", term: "vomero" },
      { name: "Blazer", term: "blazer" },
      { name: "Shox", term: "shox" },
    ],
  },
  {
    slug: "new-balance",
    path: "/shoes/new-balance",
    name: "New Balance",
    arName: "نيو بالانس",
    match: "new balance",
    searchTerm: "new balance",
    models: [
      { name: "9060", term: "9060" },
      { name: "530", term: "530" },
      { name: "327", term: "327" },
      { name: "1906", term: "1906" },
      { name: "204L", term: "204" },
      { name: "550", term: "550" },
      { name: "2002R", term: "2002" },
      { name: "574", term: "574" },
      { name: "740", term: "740" },
    ],
  },
  {
    slug: "puma",
    path: "/shoes/puma",
    name: "Puma",
    arName: "بوما",
    match: "puma",
    searchTerm: "puma",
    models: [
      { name: "Speedcat", term: "speedcat" },
      { name: "Suede", term: "suede" },
      { name: "Palermo", term: "palermo" },
      { name: "Slides", term: "slide" },
      { name: "Caven", term: "caven" },
    ],
  },
  {
    slug: "skechers",
    path: "/shoes/skechers",
    name: "Skechers",
    arName: "سكيتشرز",
    match: "skechers",
    searchTerm: "skechers",
    models: [
      { name: "Slip-ins", term: "slip-ins" },
      { name: "Uno", term: "uno" },
      { name: "Summits", term: "summits" },
      { name: "Max Cushioning", term: "max cushioning" },
      { name: "Go Walk", term: "go walk" },
      { name: "Arch Fit", term: "arch fit" },
    ],
  },
  {
    slug: "on-running",
    path: "/shoes/on-running",
    name: "On",
    arName: "أون",
    match: "on cloud",
    searchTerm: "on cloud",
    models: [
      { name: "Cloudtilt", term: "cloudtilt" },
      { name: "Cloud 6", term: "cloud 6" },
      { name: "Cloudmonster", term: "cloudmonster" },
      { name: "Cloudsurfer", term: "cloudsurfer" },
      { name: "Cloudrunner", term: "cloudrunner" },
      { name: "Cloud 5", term: "cloud 5" },
      { name: "Cloudnova", term: "cloudnova" },
    ],
  },
  {
    slug: "asics",
    path: "/shoes/asics",
    name: "Asics",
    arName: "أسيكس",
    match: "asics",
    searchTerm: "asics",
    models: [
      { name: "Gel-Kayano", term: "kayano" },
      { name: "Gel-NYC", term: "gel-nyc" },
      { name: "GT-2160", term: "gt-2160" },
      { name: "Gel-1130", term: "1130" },
      { name: "Gel-Quantum", term: "quantum" },
    ],
  },
] as const satisfies readonly BrandConfig[];

export type BrandSlug = (typeof BRANDS)[number]["slug"];

export function getBrand(slug: string): BrandConfig | undefined {
  return BRANDS.find((brand) => brand.slug === slug);
}
