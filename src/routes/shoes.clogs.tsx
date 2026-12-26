import { createServerFn } from "@tanstack/react-start";
import { createFileRoute } from "@tanstack/react-router";
import { CategoryPage, buildCategoryHead } from "@/components/category-page";
import { loadCategoryData } from "@/lib/category-data";
import { getCategory } from "@/lib/categories";

const category = getCategory("clogs")!;
const getClogsData = createServerFn({ method: "GET" }).handler(() => loadCategoryData("clogs"));

export const Route = createFileRoute("/shoes/clogs")({
  loader: () => getClogsData(),
  head: ({ loaderData }) => buildCategoryHead(category, loaderData),
  staticData: { sitemap: true },
  component: ClogsPage,
});

function ClogsPage() {
  return <CategoryPage category={category} data={Route.useLoaderData()} />;
}
