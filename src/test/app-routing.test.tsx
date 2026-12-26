import { QueryClient } from "@tanstack/react-query";
import { createRouter } from "@tanstack/react-router";
import { describe, expect, it } from "vitest";

import { routeTree } from "@/routeTree.gen";

// Match routes without running loaders or rendering: loaders may need a server or
// network the test run lacks, and jsdom never loads the stylesheets React waits on.
describe("App routing", () => {
  it("matches the shoes homepage at /shoes", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });

    const matches = router.matchRoutes("/shoes");

    expect(matches.at(-1)?.routeId).toBe("/shoes/");
  });

  it("matches the shoe search page at /shoes/search", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });

    const matches = router.matchRoutes("/shoes/search");

    expect(matches.at(-1)?.routeId).toBe("/shoes/search");
  });

  it("matches the Adidas collection page at /shoes/adidas", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });

    const matches = router.matchRoutes("/shoes/adidas");

    expect(matches.at(-1)?.routeId).toBe("/shoes/adidas");
  });

  it("matches the Arabic homepage at /shoes/ar", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });
    const matches = router.matchRoutes("/shoes/ar");
    expect(matches.at(-1)?.routeId).toBe("/shoes/ar/");
  });
});
