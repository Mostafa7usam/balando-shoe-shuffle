import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { SellerBadge } from "@/components/seller-badge";
import { getSellerName } from "@/lib/seller";

describe("getSellerName", () => {
  it("prefers the store domain over the Instagram display name", () => {
    expect(getSellerName("https://www.parosstore.com/p/1", "THE ONLY ACCOUNT ©️")).toBe(
      "parosstore.com",
    );
    expect(getSellerName("https://storeb.myshopify.com/p/2", null)).toBe("storeb");
  });

  it("falls back to the display name, then a generic label", () => {
    expect(getSellerName(null, " Motion ")).toBe("Motion");
    expect(getSellerName(null, null)).toBe("Independent store");
    expect(getSellerName("not a url", "", "ar")).toBe("متجر مستقل");
  });
});

describe("SellerBadge", () => {
  it("shows the seller and the authenticity note in English", () => {
    const html = renderToStaticMarkup(<SellerBadge name="parosstore.com" logoUrl={null} />);
    expect(html).toContain("parosstore.com");
    expect(html).toContain("Sold by");
    expect(html).toContain("waggado doesn’t verify authenticity");
  });

  it("shows the Arabic note", () => {
    const html = renderToStaticMarkup(
      <SellerBadge name="parosstore.com" logoUrl={null} lang="ar" />,
    );
    expect(html).toContain("waggado مش بيتأكد إن المنتج أصلي");
  });
});
