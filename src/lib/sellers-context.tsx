import { createContext, useContext, type ReactNode } from "react";
import { findSeller, type Seller } from "@/lib/sellers";

// Seller list loaded once by the root route, so any product card can link its
// seller to Instagram without its own query.
const SellersContext = createContext<readonly Seller[]>([]);

export function SellersProvider({
  sellers,
  children,
}: {
  sellers: readonly Seller[];
  children: ReactNode;
}) {
  return <SellersContext.Provider value={sellers}>{children}</SellersContext.Provider>;
}

export function useSellers() {
  return useContext(SellersContext);
}

export function useSellerFor(productUrl: string | null | undefined) {
  return findSeller(useContext(SellersContext), productUrl);
}
