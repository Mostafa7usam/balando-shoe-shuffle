import { createServerFn } from "@tanstack/react-start";
import { createFileRoute } from "@tanstack/react-router";
import { CategoryPage, buildCategoryHead } from "@/components/category-page";
import { loadCategoryData } from "@/lib/category-data";
import { getCategory } from "@/lib/categories";

const category = getCategory("running-shoes")!;
const getRunningShoesData = createServerFn({ method: "GET" }).handler(() =>
  loadCategoryData("running-shoes"),
);

export const Route = createFileRoute("/shoes/running-shoes")({
  loader: () => getRunningShoesData(),
  head: ({ loaderData }) => buildCategoryHead(category, loaderData),
  staticData: { sitemap: true },
  component: RunningShoesPage,
});

function RunningShoesPage() {
  return <CategoryPage category={category} data={Route.useLoaderData()} />;
}
