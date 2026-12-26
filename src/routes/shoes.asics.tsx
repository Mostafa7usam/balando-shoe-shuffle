import { createServerFn } from "@tanstack/react-start";
import { createFileRoute } from "@tanstack/react-router";
import { BrandPage, buildBrandHead } from "@/components/brand-page";
import { loadBrandData } from "@/lib/brand-data";
import { getBrand } from "@/lib/brands";

const brand = getBrand("asics")!;
const getAsicsData = createServerFn({ method: "GET" }).handler(() => loadBrandData("asics"));

export const Route = createFileRoute("/shoes/asics")({
  loader: () => getAsicsData(),
  head: ({ loaderData }) => buildBrandHead(brand, loaderData),
  staticData: { sitemap: true },
  component: AsicsPage,
});

function AsicsPage() {
  return <BrandPage brand={brand} data={Route.useLoaderData()} />;
}
