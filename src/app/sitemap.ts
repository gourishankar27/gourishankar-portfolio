import pages from "@/snapshot/seo.json";
import type { MetadataRoute } from "next";
import { getAllProjects } from "@/approved/related";
import { absoluteUrl } from "@/lib/seo";
import { routes } from "@/lib/meta";
import { articles } from "@/content/articles";
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    ...routes.map(([, url]) => ({ url: absoluteUrl(url) })),
    ...getAllProjects().map((p) => ({ url: absoluteUrl("/projects/" + p.id) })),
    { url: absoluteUrl("/journal") },
    ...["robotics", "ai"].map((id) => ({ url: absoluteUrl("/work/" + id) })),
    ...articles.map((a) => ({
      url: absoluteUrl("/articles/" + a.slug),
      lastModified: a.updatedAt,
    })),
  ].filter((x) => {
    const entry = pages.find((p) => p.path === new URL(x.url).pathname);
    return !entry || (entry.index && entry.sitemap);
  });
}

export const dynamic = "force-static";
