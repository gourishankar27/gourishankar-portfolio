import type { AnchorHTMLAttributes } from "react";
export default function Link({
  href = "",
  prefetch,
  ...attrs
}: AnchorHTMLAttributes<HTMLAnchorElement> & { prefetch?: boolean }) {
  void prefetch;
  if (href.startsWith("/") && !href.startsWith("/api/")) {
    const url = new URL(href, location.href),
      version = new URLSearchParams(location.search).get("version");
    if (version) url.searchParams.set("version", version);
    href = url.href;
  }
  return <a {...attrs} href={href} />;
}
