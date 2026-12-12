import { describe, expect, it, vi } from "vitest";

const rowsByMatch: Record<string, unknown[]> = {
  "%running%": [
    {
      id: 1,
      product_title: "Asics Gel-Kayano Running Shoe",
      price: "5200",
      product_image_src: "https://img/1.jpg",
      product_url: "https://storea.com/p/1",
      sizes: ["42"],
      display_name: "A",
      profile_pic_url: "https://pic/a.jpg",
    },
    {
      id: 2,
      product_title: "Adidas Trail Running Terrex",
      price: "4800",
      product_image_src: "https://img/2.jpg",
      product_url: "https://storeb.com/p/2",
      sizes: ["43"],
      display_name: "B",
      profile_pic_url: null,
    },
  ],
  // Row 2 also matches "trail run": it must only be counted once.
  "%trail run%": [
    {
      id: 2,
      product_title: "Adidas Trail Running Terrex",
      price: "4800",
      product_image_src: "https://img/2.jpg",
      product_url: "https://storeb.com/p/2",
      sizes: ["43"],
      display_name: "B",
      profile_pic_url: null,
    },
  ],
};

vi.mock("@/integrations/supabase/client", () => {
  const makeBuilder = () => {
    let match = "";
    const builder: Record<string, unknown> = {};
    for (const method of ["from", "select", "eq", "not", "neq", "or", "order"]) {
      builder[method] = () => builder;
    }
    builder["ilike"] = (_column: string, value: string) => {
      match = value;
      return builder;
    };
    builder["range"] = async () => ({ data: rowsByMatch[match] ?? [], error: null });
    return builder;
  };
  return {
    supabase: {
      from: () => makeBuilder(),
    },
  };
});

describe("loadCategoryData", () => {
  it("merges matches without double counting and breaks down by group", async () => {
    const { loadCategoryData } = await import("@/lib/category-data");
    const result = await loadCategoryData("running-shoes");
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.totalListings).toBe(2);
    expect(result.sellerCount).toBe(2);
    const names = result.models.map((group) => group.name);
    expect(names).toEqual(expect.arrayContaining(["Asics", "Adidas", "Trail"]));
    expect(result.products.every((p) => p.cheapestOffer.storeName)).toBe(true);
  });

  it("returns not ok for an unknown category", async () => {
    const { loadCategoryData } = await import("@/lib/category-data");
    expect((await loadCategoryData("nope")).ok).toBe(false);
  });
});
