import { createServerFn } from "@tanstack/react-start";
import { createFileRoute } from "@tanstack/react-router";
import { CategoryPage, buildCategoryHead } from "@/components/category-page";
import { loadCategoryData } from "@/lib/category-data";
import { getCategory } from "@/lib/categories";

const category = getCategory("boots")!;
const getBootsData = createServerFn({ method: "GET" }).handler(() => loadCategoryData("boots"));

export const Route = createFileRoute("/shoes/boots")({
  loader: () => getBootsData(),
  head: ({ loaderData }) => buildCategoryHead(category, loaderData),
  staticData: { sitemap: true },
  component: BootsPage,
});

function BootsPage() {
  return <CategoryPage category={category} data={Route.useLoaderData()} />;
}
