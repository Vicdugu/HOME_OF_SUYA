import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const siteUrl =
    process.env.NEXT_PUBLIC_APP_URL || "https://www.homeofsuya.com";
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/api/", "/admin", "/checkout", "/payment", "/track/", "/confirmation/"],
    },
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
