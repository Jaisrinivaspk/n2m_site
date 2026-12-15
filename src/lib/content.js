import configJson from "@content/config.json";
import servicesJson from "@content/services.json";
import offersJson from "@content/offers.json";

/**
 * Content is imported at build time, so every page can be statically generated
 * with full metadata. Editing the JSON in /content and redeploying updates the site.
 */

export const config = configJson;

export const allServices = servicesJson.services;
export const categories = servicesJson.categories;

export const getServices = () => allServices.filter((s) => s.status === "active");

export const getFeatured = () => getServices().filter((s) => s.featured);

export const getService = (id) => getServices().find((s) => s.id === id) ?? null;

export const allOffers = offersJson.offers;

/** An offer is live when it is active and today falls inside its date window. */
export function getOffers(today = new Date()) {
  const t = today.toISOString().slice(0, 10);
  return allOffers.filter((o) => o.active && o.startDate <= t && t <= o.endDate);
}

export const getOffersForService = (id) => {
  const svc = getService(id);
  if (!svc) return [];
  return getOffers().filter((o) => o.serviceId === id || svc.offerIds.includes(o.id));
};

/** Same category first, then anything else, capped at `limit`. */
export function getRelated(id, limit = 3) {
  const svc = getService(id);
  if (!svc) return [];
  const rest = getServices().filter((s) => s.id !== id);
  return [
    ...rest.filter((s) => s.category === svc.category),
    ...rest.filter((s) => s.category !== svc.category),
  ].slice(0, limit);
}

/** Placeholders are authored as "TODO: ..." so they are easy to find and easy to hide. */
export const isTodo = (v) => typeof v === "string" && v.trimStart().startsWith("TODO:");
export const real = (v, fallback = null) => (isTodo(v) || !v ? fallback : v);

export function formattedAddress() {
  const a = config.address;
  return [a.line1, a.line2, `${a.city}, ${a.state}`, a.pincode]
    .filter((p) => p && !isTodo(p))
    .join(", ");
}

/**
 * Absolute base for canonical URLs, the sitemap and Open Graph tags.
 * While the domain is still a placeholder this returns the example value with
 * the TODO prefix stripped, so the build produces valid absolute URLs and the
 * stand-in domain is obvious in the output rather than silently localhost.
 */
export function siteUrl() {
  const raw = config.seo.siteUrl.replace(/^TODO:\s*/, "").replace(/\/$/, "");
  return raw || "http://localhost:3000";
}

export const siteUrlIsPlaceholder = () => isTodo(config.seo.siteUrl);
