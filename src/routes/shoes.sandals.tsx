import { createServerFn } from "@tanstack/react-start";
import { createFileRoute } from "@tanstack/react-router";
import { CategoryPage, buildCategoryHead } from "@/components/category-page";
import { loadCategoryData } from "@/lib/category-data";
import { getCategory } from "@/lib/categories";

const category = getCategory("sandals")!;
const getSandalsData = createServerFn({ method: "GET" }).handler(() => loadCategoryData("sandals"));

export const Route = createFileRoute("/shoes/sandals")({
  loader: () => getSandalsData(),
  head: ({ loaderData }) => buildCategoryHead(category, loaderData),
  staticData: { sitemap: true },
  component: SandalsPage,
});

function SandalsPage() {
  return <CategoryPage category={category} data={Route.useLoaderData()} />;
}
