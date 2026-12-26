import { createServerFn } from "@tanstack/react-start";
import { createFileRoute } from "@tanstack/react-router";
import { BrandPage, buildBrandHead } from "@/components/brand-page";
import { loadBrandData } from "@/lib/brand-data";
import { getBrand } from "@/lib/brands";

const brand = getBrand("on-running")!;
const getOnRunningData = createServerFn({ method: "GET" }).handler(() =>
  loadBrandData("on-running"),
);

export const Route = createFileRoute("/shoes/on-running")({
  loader: () => getOnRunningData(),
  head: ({ loaderData }) => buildBrandHead(brand, loaderData),
  staticData: { sitemap: true },
  component: OnRunningPage,
});

function OnRunningPage() {
  return <BrandPage brand={brand} data={Route.useLoaderData()} />;
}
