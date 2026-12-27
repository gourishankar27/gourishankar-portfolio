import type { MetadataRoute } from "next";
import { getAllProjects } from "@/lib/projects";
import { absoluteUrl } from "@/lib/seo";
import { routes } from "@/lib/meta";
import { articles } from "@/content/articles";
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    ...routes.map(([, url]) => ({ url: absoluteUrl(url) })),
    ...getAllProjects().map((p) => ({ url: absoluteUrl("/projects/" + p.id) })),
    { url: absoluteUrl("/journal") },
    ...articles.map((a) => ({
      url: absoluteUrl("/articles/" + a.slug),
      lastModified: a.updatedAt,
    })),
  ];
}

export const dynamic = "force-static";
