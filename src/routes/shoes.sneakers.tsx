import { createServerFn } from "@tanstack/react-start";
import { createFileRoute } from "@tanstack/react-router";
import { CategoryPage, buildCategoryHead } from "@/components/category-page";
import { loadCategoryData } from "@/lib/category-data";
import { getCategory } from "@/lib/categories";

const category = getCategory("sneakers")!;
const getSneakersData = createServerFn({ method: "GET" }).handler(() =>
  loadCategoryData("sneakers"),
);

export const Route = createFileRoute("/shoes/sneakers")({
  loader: () => getSneakersData(),
  head: ({ loaderData }) => buildCategoryHead(category, loaderData),
  staticData: { sitemap: true },
  component: SneakersPage,
});

function SneakersPage() {
  return <CategoryPage category={category} data={Route.useLoaderData()} />;
}
