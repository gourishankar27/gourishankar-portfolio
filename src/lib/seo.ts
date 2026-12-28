import { profileCopy } from "./profile-copy";
import profile from "@/snapshot/profile.json";
export const siteConfig = {
  ...profileCopy,
  ...profile,
  url: (process.env.NEXT_PUBLIC_SITE_URL || profile.url)
    .replace(/^https:\/\/gshankar\.me\/?$/, "https://www.gshankar.me")
    .replace(/\/$/, ""),
};

export function absoluteUrl(path: string): string {
  try {
    return new URL(path, siteConfig.url).toString();
  } catch {
    // Fallback in case siteConfig.url is misconfigured.
    return path;
  }
}

export function ogImageUrl(params?: {
  title?: string;
  subtitle?: string;
}): string {
  const url = new URL("/api/og", siteConfig.url);
  if (params?.title) url.searchParams.set("title", params.title);
  if (params?.subtitle) url.searchParams.set("subtitle", params.subtitle);
  return url.toString();
}
