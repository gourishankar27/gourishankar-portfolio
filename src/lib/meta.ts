import pages from "@/snapshot/seo.json";
import type { Metadata } from "next";
import { absoluteUrl, ogImageUrl, siteConfig } from "./seo";
export function meta(
  path: string,
  title: string,
  description: string,
  type: "article" | "profile" | "website" = "website",
): Metadata {
  const page = pages.find((x) => x.path === path);
  title = page?.title || title;
  description = page?.description || description;
  const image = path.startsWith("/articles/")
    ? absoluteUrl(
        "/api/og?article=" +
          encodeURIComponent(path.slice("/articles/".length)),
      )
    : page?.image ||
      (path.startsWith("/projects/")
        ? absoluteUrl("/share/" + path.slice(10) + ".jpg")
        : ogImageUrl({ title, subtitle: siteConfig.role }));
  return {
    title,
    description,
    ...(page && !page.index ? { robots: { index: false, follow: false } } : {}),
    alternates: { canonical: path },
    openGraph: {
      title: page?.socialTitle || title,
      description: page?.socialDescription || description,
      type,
      url: absoluteUrl(path),
      images: [
        { url: image, width: 1200, height: 630, alt: title + " · G Shankar" },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: page?.socialTitle || title,
      description: page?.socialDescription || description,
      images: [image],
    },
  };
}
import nav from "@/snapshot/routes.json";
export const routes = nav as [string, string][];
