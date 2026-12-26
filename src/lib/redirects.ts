/** The events site is a separate Worker on the same domain, so this must be a full address. */
const EVENTS_URL = "https://waggado.app/events/";

/** Shoe pages that lived at the top level until they moved under /shoes. */
const MOVED_TO_SHOES = new Set([
  "/ar",
  "/search",
  "/sellers",
  "/adidas",
  "/nike",
  "/new-balance",
  "/puma",
  "/skechers",
  "/on-running",
  "/asics",
  "/sneakers",
  "/running-shoes",
  "/slippers",
  "/clogs",
  "/boots",
  "/sandals",
]);

/**
 * Sends waggado.app to the events page, and old shoe addresses to /shoes/….
 * Anything after "?" (searches, campaign tags) is kept.
 */
export function redirectOldAddress(request: Request): Response | undefined {
  if (request.method !== "GET" && request.method !== "HEAD") return undefined;

  const { pathname, search } = new URL(request.url);
  // Temporary, so what the main address opens can be changed later.
  if (pathname === "/") return redirect(302, `${EVENTS_URL}${search}`);

  const path = pathname.replace(/\/+$/, "");
  // Permanent, so Google passes the old page's standing to the new one.
  if (MOVED_TO_SHOES.has(path)) return redirect(301, `/shoes${path}${search}`);

  return undefined;
}

function redirect(status: 301 | 302, location: string): Response {
  return new Response(null, { status, headers: { Location: location } });
}
