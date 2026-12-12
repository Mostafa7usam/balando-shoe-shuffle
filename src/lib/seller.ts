// Seller identity shown next to every shoe, so visitors can see the store sells it, not waggado.

// Store name from the product's web address (e.g. "parosstore.com"). Instagram
// display names are often bios, so the domain is the more reliable label.
export function getStoreName(value: string | null) {
  if (!value) return null;

  try {
    const hostname = new URL(value).hostname.toLowerCase().replace(/^www\./, "");
    if (hostname.endsWith(".myshopify.com")) {
      return hostname.slice(0, -".myshopify.com".length);
    }
    return hostname || null;
  } catch {
    return null;
  }
}

export function getSellerName(
  productUrl: string | null,
  displayName: string | null | undefined,
  lang: "en" | "ar" = "en",
) {
  return (
    getStoreName(productUrl) ||
    displayName?.trim() ||
    (lang === "ar" ? "متجر مستقل" : "Independent store")
  );
}
