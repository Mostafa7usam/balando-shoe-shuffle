// Minimal GTM dataLayer helpers. GA4 tags in the GTM container (GTM-MLNWTBW9)
// pick these events up; nothing here talks to GA4 directly.

type DataLayerEvent = { event: string } & Record<string, unknown>;

declare global {
  interface Window {
    dataLayer?: unknown[];
  }
}

export function track(event: string, params: Record<string, unknown> = {}): void {
  if (typeof window === "undefined") return;
  window.dataLayer = window.dataLayer || [];
  const payload: DataLayerEvent = { event, ...params };
  window.dataLayer.push(payload);
}

// Runs inline in <head> before gtm.js loads. It must push the `gtm.js` event,
// otherwise GTM's "All Pages" / "Initialization" triggers never fire and the
// GA4 tag sends nothing. It also records clicks out to seller Instagram pages
// (seller_click) and to any other external site (outbound_click), which is the
// main signal for whether visitors use waggado to find sellers.
export const GTM_BOOTSTRAP_SCRIPT = `
window.dataLayer = window.dataLayer || [];
window.dataLayer.push({ "gtm.start": new Date().getTime(), event: "gtm.js" });
document.addEventListener("click", function (e) {
  var a = e.target && e.target.closest ? e.target.closest("a[href]") : null;
  if (!a) return;
  var u;
  try { u = new URL(a.href, location.href); } catch (err) { return; }
  if (u.hostname === location.hostname || !/^https?:$/.test(u.protocol)) return;
  var ig = /(^|\\.)instagram\\.com$/.test(u.hostname);
  var seller = ig ? (u.pathname.split("/").filter(Boolean)[0] || "") : "";
  window.dataLayer.push({
    event: ig ? "seller_click" : "outbound_click",
    link_url: a.href,
    link_domain: u.hostname,
    seller: seller === "p" || seller === "reel" ? "" : seller,
    click_type: ig && /^\\/(p|reel)\\//.test(u.pathname) ? "product" : ig ? "profile" : "other",
    page_path: location.pathname
  });
}, true);
`.trim();
