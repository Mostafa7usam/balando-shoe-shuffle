import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { SellerBadge } from "@/components/seller-badge";
import { findSeller, parseSellers } from "@/lib/sellers";
import { SellersProvider } from "@/lib/sellers-context";

const rows = [
  {
    username: "ParosStore",
    instagram_url: "javascript:alert(1)",
    display_name: "Paros store",
    profile_pic_url: "https://cdn.example/p.jpg",
    store_domain: "parosstore.com",
    listing_count: "2320",
    followers: "59547",
  },
  {
    username: "art_sneakerss",
    display_name: "sneakers 👟",
    profile_pic_url: "http://insecure.example/a.jpg",
    store_domain: "artsneakr.com",
    listing_count: 964,
    followers: null,
  },
  { username: "bad name!", store_domain: "x.com", listing_count: 5 },
];

describe("parseSellers", () => {
  it("keeps valid sellers, builds Instagram links itself and sorts by listings", () => {
    const sellers = parseSellers(rows);
    expect(sellers.map((s) => s.username)).toEqual(["parosstore", "art_sneakerss"]);
    expect(sellers[0]?.instagramUrl).toBe("https://www.instagram.com/parosstore/");
    expect(sellers[0]?.followers).toBe(59547);
    expect(sellers[1]?.profilePicUrl).toBeNull();
    expect(sellers[1]?.followers).toBeNull();
  });

  it("returns an empty list for bad input", () => {
    expect(parseSellers(null)).toEqual([]);
  });
});

describe("findSeller", () => {
  it("matches a product to its seller by website, ignoring www", () => {
    const sellers = parseSellers(rows);
    expect(findSeller(sellers, "https://www.parosstore.com/products/x")?.username).toBe(
      "parosstore",
    );
    expect(findSeller(sellers, "https://unknown.com/p")).toBeUndefined();
    expect(findSeller(sellers, null)).toBeUndefined();
  });
});

describe("SellerBadge with sellers", () => {
  it("links the seller to Instagram and keeps the authenticity note", () => {
    const html = renderToStaticMarkup(
      <SellersProvider sellers={parseSellers(rows)}>
        <SellerBadge
          name="parosstore.com"
          logoUrl={null}
          productUrl="https://parosstore.com/products/x"
        />
      </SellersProvider>,
    );
    expect(html).toContain('href="https://www.instagram.com/parosstore/"');
    expect(html).toContain("@parosstore");
    expect(html).toContain("waggado doesn’t verify authenticity");
  });

  it("shows the plain name when the seller is unknown", () => {
    const html = renderToStaticMarkup(
      <SellerBadge name="unknown.com" logoUrl={null} productUrl="https://unknown.com/p" />,
    );
    expect(html).toContain("unknown.com");
    expect(html).not.toContain("instagram.com");
  });
});
