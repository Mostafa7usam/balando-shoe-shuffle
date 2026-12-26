import { Link } from "@tanstack/react-router";
import { Logo } from "@/components/logo";
import { BRANDS } from "@/lib/brands";
import { CATEGORIES } from "@/lib/categories";

export function SiteFooter() {
  return (
    <footer className="on-dark">
      <div className="mx-auto max-w-7xl px-4 py-12 text-sm text-muted-foreground">
        <nav aria-label="Shoe brands">
          <p className="mb-3 font-display font-bold text-foreground">
            Compare shoe prices by brand
          </p>
          <ul className="flex flex-wrap gap-x-5 gap-y-2">
            {BRANDS.map((brand) => (
              <li key={brand.slug}>
                <Link to={brand.path} className="hover:text-primary hover:underline">
                  {brand.slug === "on-running" ? "On running" : brand.name} shoes in Egypt
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <nav aria-label="Shoe types" className="mt-6">
          <p className="mb-3 font-display font-bold text-foreground">Compare shoe prices by type</p>
          <ul className="flex flex-wrap gap-x-5 gap-y-2">
            {CATEGORIES.map((category) => (
              <li key={category.slug}>
                <Link to={category.path} className="hover:text-primary hover:underline">
                  {category.name} in Egypt
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="mt-10 flex flex-col items-center justify-between gap-5 border-t border-border pt-8 text-center md:flex-row md:text-left">
          <div>
            <Logo className="text-[1.75rem] text-foreground" />
            <p className="mt-1">Find your perfect fit, Egypt 🇪🇬</p>
          </div>
          <p lang="ar" dir="rtl" className="text-lg font-semibold text-foreground">
            سيب السكرول علينا
          </p>
          <div className="flex flex-wrap justify-center gap-x-5 gap-y-2">
            <Link to="/shoes/ar" className="font-semibold text-primary hover:underline">
              العربية
            </Link>
            <Link to="/shoes/sellers" className="font-semibold text-primary hover:underline">
              All shoe stores
            </Link>
            <Link to="/shoes/search" className="font-semibold text-primary hover:underline">
              Search all shoes →
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
