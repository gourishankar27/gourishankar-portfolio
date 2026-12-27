import type { Metadata } from "next";
import { absoluteUrl, ogImageUrl, siteConfig } from "./seo";
export function meta(
  path: string,
  title: string,
  description: string,
  type: "article" | "profile" | "website" = "website",
): Metadata {
  const image = ogImageUrl({ title, subtitle: siteConfig.role });
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      title,
      description,
      type,
      url: absoluteUrl(path),
      images: [
        { url: image, width: 1200, height: 630, alt: title + " · G Shankar" },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [image],
    },
  };
}
import nav from "@/snapshot/routes.json";
export const routes = nav as [string,string][];
