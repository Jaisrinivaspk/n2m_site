import { getServices, siteUrl } from "@/lib/content";

export default function sitemap() {
  const base = siteUrl();
  const now = new Date();

  const routes = ["", "/about", "/services", "/offers", "/process", "/gallery", "/contact"].map(
    (path) => ({
      url: `${base}${path}`,
      lastModified: now,
      changeFrequency: path === "" ? "weekly" : "monthly",
      priority: path === "" ? 1 : 0.8,
    })
  );

  const services = getServices().map((s) => ({
    url: `${base}/services/${s.id}`,
    lastModified: now,
    changeFrequency: "monthly",
    priority: 0.7,
  }));

  return [...routes, ...services];
}
