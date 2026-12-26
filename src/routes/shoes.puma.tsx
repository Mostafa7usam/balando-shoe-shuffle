import { createServerFn } from "@tanstack/react-start";
import { createFileRoute } from "@tanstack/react-router";
import { BrandPage, buildBrandHead } from "@/components/brand-page";
import { loadBrandData } from "@/lib/brand-data";
import { getBrand } from "@/lib/brands";

const brand = getBrand("puma")!;
const getPumaData = createServerFn({ method: "GET" }).handler(() => loadBrandData("puma"));

export const Route = createFileRoute("/shoes/puma")({
  loader: () => getPumaData(),
  head: ({ loaderData }) => buildBrandHead(brand, loaderData),
  staticData: { sitemap: true },
  component: PumaPage,
});

function PumaPage() {
  return <BrandPage brand={brand} data={Route.useLoaderData()} />;
}
