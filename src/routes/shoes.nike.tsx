import { createServerFn } from "@tanstack/react-start";
import { createFileRoute } from "@tanstack/react-router";
import { BrandPage, buildBrandHead } from "@/components/brand-page";
import { loadBrandData } from "@/lib/brand-data";
import { getBrand } from "@/lib/brands";

const brand = getBrand("nike")!;
const getNikeData = createServerFn({ method: "GET" }).handler(() => loadBrandData("nike"));

export const Route = createFileRoute("/shoes/nike")({
  loader: () => getNikeData(),
  head: ({ loaderData }) => buildBrandHead(brand, loaderData),
  staticData: { sitemap: true },
  component: NikePage,
});

function NikePage() {
  return <BrandPage brand={brand} data={Route.useLoaderData()} />;
}
