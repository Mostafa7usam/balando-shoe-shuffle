import { createServerFn } from "@tanstack/react-start";
import { createFileRoute } from "@tanstack/react-router";
import { BrandPage, buildBrandHead } from "@/components/brand-page";
import { loadBrandData } from "@/lib/brand-data";
import { getBrand } from "@/lib/brands";

const brand = getBrand("new-balance")!;
const getNewBalanceData = createServerFn({ method: "GET" }).handler(() =>
  loadBrandData("new-balance"),
);

export const Route = createFileRoute("/shoes/new-balance")({
  loader: () => getNewBalanceData(),
  head: ({ loaderData }) => buildBrandHead(brand, loaderData),
  staticData: { sitemap: true },
  component: NewBalancePage,
});

function NewBalancePage() {
  return <BrandPage brand={brand} data={Route.useLoaderData()} />;
}
