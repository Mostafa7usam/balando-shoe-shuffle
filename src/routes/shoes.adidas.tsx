import { createServerFn } from "@tanstack/react-start";
import { createFileRoute } from "@tanstack/react-router";
import { BrandPage, buildBrandHead } from "@/components/brand-page";
import { loadBrandData } from "@/lib/brand-data";
import { getBrand } from "@/lib/brands";

const brand = getBrand("adidas")!;
const getAdidasData = createServerFn({ method: "GET" }).handler(() => loadBrandData("adidas"));

export const Route = createFileRoute("/shoes/adidas")({
  loader: () => getAdidasData(),
  head: ({ loaderData }) => buildBrandHead(brand, loaderData),
  staticData: { sitemap: true },
  component: AdidasPage,
});

function AdidasPage() {
  return <BrandPage brand={brand} data={Route.useLoaderData()} />;
}
