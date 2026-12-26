import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { Search } from "lucide-react";
import { CategoryMenu } from "@/components/category-menu";
import { Logo } from "@/components/logo";

type SiteHeaderProps = {
  rightContent?: ReactNode;
};

export function SiteHeader({ rightContent }: SiteHeaderProps) {
  return (
    <header className="on-dark sticky top-0 z-40 -mb-px">
      <div className="mx-auto grid max-w-7xl grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-x-3 gap-y-2 px-4 py-2.5 lg:gap-x-4 lg:py-3">
        <nav
          aria-label="Main navigation"
          className="col-span-3 row-start-2 flex items-center justify-center gap-2 max-[374px]:gap-1.5 lg:col-span-1 lg:col-start-1 lg:row-start-1 lg:justify-start"
        >
          <Link
            to="/shoes/search"
            className="inline-flex shrink-0 items-center min-h-11 gap-1.5 whitespace-nowrap rounded-xl bg-primary px-3 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90 max-[400px]:px-2.5 max-[400px]:text-[13px] sm:gap-2 sm:px-4 xl:text-base"
          >
            <Search className="h-4 w-4 shrink-0 max-[374px]:hidden" />
            Browse all shoes
          </Link>
          <CategoryMenu />
        </nav>

        <Link to="/shoes" className="col-start-2 row-start-1 justify-self-center text-foreground">
          <Logo className="text-[1.75rem] lg:text-[2.125rem]" />
        </Link>

        {rightContent && (
          <div className="col-start-3 row-start-1 hidden justify-self-end text-right sm:block">
            {rightContent}
          </div>
        )}
      </div>
    </header>
  );
}
