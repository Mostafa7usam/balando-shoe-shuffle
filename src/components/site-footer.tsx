import { Link } from "@tanstack/react-router";
import { BRANDS } from "@/lib/brands";
import { CATEGORIES } from "@/lib/categories";

export function SiteFooter() {
  return (
    <footer className="mt-12 border-t border-border bg-card">
      <div className="mx-auto max-w-6xl px-4 py-8 text-sm text-muted-foreground">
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
        <div className="mt-6 flex flex-col items-center justify-between gap-3 border-t border-border pt-5 text-center sm:flex-row sm:text-left">
          <p>
            <span className="font-display font-extrabold text-foreground">waggado</span> — find your
            perfect fit, Egypt 🇪🇬
          </p>
          <div className="flex gap-4">
            <Link to="/ar" className="font-semibold text-primary hover:underline">
              العربية
            </Link>
            <Link to="/sellers" className="font-semibold text-primary hover:underline">
              All shoe stores
            </Link>
            <Link to="/search" className="font-semibold text-primary hover:underline">
              Search all shoes →
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
