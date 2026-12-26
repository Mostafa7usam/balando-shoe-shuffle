import { createServerFn } from "@tanstack/react-start";
import { createFileRoute } from "@tanstack/react-router";
import { CategoryPage, buildCategoryHead } from "@/components/category-page";
import { loadCategoryData } from "@/lib/category-data";
import { getCategory } from "@/lib/categories";

const category = getCategory("slippers")!;
const getSlippersData = createServerFn({ method: "GET" }).handler(() =>
  loadCategoryData("slippers"),
);

export const Route = createFileRoute("/shoes/slippers")({
  loader: () => getSlippersData(),
  head: ({ loaderData }) => buildCategoryHead(category, loaderData),
  staticData: { sitemap: true },
  component: SlippersPage,
});

function SlippersPage() {
  return <CategoryPage category={category} data={Route.useLoaderData()} />;
}
