import { describe, expect, it, vi } from "vitest";

const rows = [
  {
    id: 1,
    product_title: "Nike Air Force 1 White",
    price: "3500",
    product_image_src: "https://img/1.jpg",
    product_url: "https://storea.com/p/1",
    sizes: ["42"],
    display_name: "A",
    profile_pic_url: "https://pic/a.jpg",
  },
  {
    id: 2,
    product_title: "Nike Air Force 1 White",
    price: "3200 EGP",
    product_image_src: "https://img/2.jpg",
    product_url: "https://storeb.myshopify.com/p/2",
    sizes: ["41"],
    display_name: "B",
    profile_pic_url: null,
  },
  {
    id: 3,
    product_title: "Nike Dunk Low Panda",
    price: "4100",
    product_image_src: "https://img/3.jpg",
    product_url: "https://storea.com/p/3",
    sizes: ["44"],
    display_name: "A",
    profile_pic_url: "https://pic/a.jpg",
  },
];

const filters: string[] = [];
vi.mock("@/integrations/supabase/client", () => {
  const builder: Record<string, unknown> = {};
  for (const method of ["from", "select", "eq", "not", "neq", "or", "order"]) {
    builder[method] = () => builder;
  }
  builder["ilike"] = (_column: string, value: string) => {
    filters.push(value);
    return builder;
  };
  builder["range"] = async () => ({ data: rows, error: null });
  return { supabase: builder };
});

describe("loadBrandData", () => {
  it("builds stats, grouped offers and models for a brand", async () => {
    const { loadBrandData } = await import("@/lib/brand-data");
    const result = await loadBrandData("nike");
    expect(filters).toContain("%nike%");
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.totalListings).toBe(3);
    expect(result.sellerCount).toBe(2);
    const airForce = result.products.find((p) => p.title === "Nike Air Force 1 White");
    expect(airForce?.cheapestOffer.storeName).toBe("storeb");
    expect(airForce?.cheapestOffer.price).toBe(3200);
    expect(airForce?.stores).toHaveLength(2);
    expect(result.models.map((m) => m.name)).toEqual(["Air Force 1", "Dunk"]);
  });

  it("returns ok:false for an unknown brand", async () => {
    const { loadBrandData } = await import("@/lib/brand-data");
    expect(await loadBrandData("unknown")).toEqual({ ok: false });
  });
});
