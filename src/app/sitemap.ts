import type { MetadataRoute } from "next";

const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://veersec.com").replace(/\/+$/, "");

export default function sitemap(): MetadataRoute.Sitemap {
  const routes = ["/", "/listings", "/bookings", "/auditor", "/contracts"];
  return routes.map((route) => ({
    url: `${SITE_URL}${route}`,
    changeFrequency: route === "/listings" || route === "/" ? "daily" : "weekly",
    priority: route === "/" ? 1 : 0.8,
  }));
}
