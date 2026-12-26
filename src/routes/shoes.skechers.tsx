import { createServerFn } from "@tanstack/react-start";
import { createFileRoute } from "@tanstack/react-router";
import { BrandPage, buildBrandHead } from "@/components/brand-page";
import { loadBrandData } from "@/lib/brand-data";
import { getBrand } from "@/lib/brands";

const brand = getBrand("skechers")!;
const getSkechersData = createServerFn({ method: "GET" }).handler(() => loadBrandData("skechers"));

export const Route = createFileRoute("/shoes/skechers")({
  loader: () => getSkechersData(),
  head: ({ loaderData }) => buildBrandHead(brand, loaderData),
  staticData: { sitemap: true },
  component: SkechersPage,
});

function SkechersPage() {
  return <BrandPage brand={brand} data={Route.useLoaderData()} />;
}
