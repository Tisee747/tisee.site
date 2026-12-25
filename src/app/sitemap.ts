import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date("2026-12-26");
  return [
    {
      url: "https://tisee.site",
      lastModified,
      changeFrequency: "monthly",
      priority: 1,
    },
    {
      url: "https://tisee.site/play",
      lastModified,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: "https://tisee.site/projects",
      lastModified,
      changeFrequency: "monthly",
      priority: 0.8,
    },
  ];
}
