import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = "https://voiceguard.ai";
  return [
    { url: `${base}/`, lastModified: new Date(), priority: 1 },
    { url: `${base}/history`, lastModified: new Date(), priority: 0.5 },
    { url: `${base}/docs`, lastModified: new Date(), priority: 0.5 },
  ];
}
