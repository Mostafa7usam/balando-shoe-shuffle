import { Link } from "@tanstack/react-router";
import { ChevronDown } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { BRANDS } from "@/lib/brands";
import { CATEGORIES } from "@/lib/categories";

export function CategoryMenu() {
  return (
    <>
      <BrandMenu />
      <ShoeTypeMenu />
    </>
  );
}

function ShoeTypeMenu() {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="inline-flex items-center min-h-11 gap-1.5 rounded-xl border-[1.5px] border-foreground px-3 text-sm font-semibold text-foreground transition-colors hover:bg-accent max-[400px]:px-2.5 max-[400px]:text-[13px] sm:px-4 xl:text-base">
        Types
        <ChevronDown className="h-4 w-4" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        {CATEGORIES.map((category) => (
          <DropdownMenuItem key={category.slug} asChild>
            <Link to={category.path}>{category.name}</Link>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function BrandMenu() {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="inline-flex items-center min-h-11 gap-1.5 rounded-xl border-[1.5px] border-foreground px-3 text-sm font-semibold text-foreground transition-colors hover:bg-accent max-[400px]:px-2.5 max-[400px]:text-[13px] sm:px-4 xl:text-base">
        Brands
        <ChevronDown className="h-4 w-4" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        {BRANDS.map((brand) => (
          <DropdownMenuItem key={brand.slug} asChild>
            <Link to={brand.path}>{brand.slug === "on-running" ? "On running" : brand.name}</Link>
          </DropdownMenuItem>
        ))}
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Link to="/shoes/sellers" className="font-semibold">
            All shoe stores
          </Link>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
