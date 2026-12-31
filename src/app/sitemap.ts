import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const siteUrl =
    process.env.NEXT_PUBLIC_APP_URL || "https://www.homeofsuya.com";
  const lastModified = new Date();

  const routes = [
    "",
    "/book",
    "/contact",
    "/install",
    "/terms-and-conditions",
    "/privacy-policy",
    "/cookie-policy",
  ];

  return routes.map((route) => ({
    url: `${siteUrl}${route}`,
    lastModified,
    changeFrequency: route === "" ? "weekly" : "monthly",
    priority: route === "" ? 1 : route === "/contact" ? 0.8 : 0.6,
  }));
}
