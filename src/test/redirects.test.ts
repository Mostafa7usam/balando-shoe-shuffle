import { describe, expect, it } from "vitest";

import { BRANDS } from "@/lib/brands";
import { CATEGORIES } from "@/lib/categories";
import { redirectOldAddress } from "@/lib/redirects";

const go = (path: string, method = "GET") => {
  const response = redirectOldAddress(new Request(`https://waggado.app${path}`, { method }));
  return response && [response.status, response.headers.get("location")];
};

describe("redirects", () => {
  it("sends the main address to events, temporarily", () => {
    expect(go("/")).toEqual([302, "https://waggado.app/events/"]);
    expect(go("/?utm_source=ig")).toEqual([302, "https://waggado.app/events/?utm_source=ig"]);
  });

  it("sends every old shoe page to its /shoes address, permanently", () => {
    const old = [...BRANDS, ...CATEGORIES].map(({ slug }) => `/${slug}`);
    for (const path of [...old, "/ar", "/search", "/sellers"]) {
      expect(go(path)).toEqual([301, `/shoes${path}`]);
    }
  });

  it("keeps the search and ignores a trailing slash", () => {
    expect(go("/search?q=samba&size=%2242%22")).toEqual([
      301,
      "/shoes/search?q=samba&size=%2242%22",
    ]);
    expect(go("/ar/")).toEqual([301, "/shoes/ar"]);
  });

  it("leaves new addresses, files and form posts alone", () => {
    for (const path of ["/shoes", "/shoes/nike", "/sitemap.xml", "/ads.txt", "/nikes"]) {
      expect(go(path)).toBeUndefined();
    }
    expect(go("/", "POST")).toBeUndefined();
  });
});
