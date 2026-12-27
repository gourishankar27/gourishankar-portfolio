import type { MetadataRoute } from "next";
import { absoluteUrl } from "@/lib/seo";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      ...(process.env.NODE_ENV === "development" ||
      process.env.PRIVATE_REVIEW === "1"
        ? { disallow: "/" }
        : { allow: "/" }),
    },
    sitemap: absoluteUrl("/sitemap.xml"),
  };
}

export const dynamic = "force-static";
