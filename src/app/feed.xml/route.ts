import { articles } from "@/content/articles";
import { absoluteUrl } from "@/lib/seo";
export const dynamic = "force-static";
function escape(s: string) {
  return s
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}
export function GET() {
  const items = articles.map((a) => {
    const url = escape(absoluteUrl("/articles/" + a.slug));
    return (
      "<item><title>" +
      escape(a.title) +
      "</title><link>" +
      url +
      "</link><guid>" +
      url +
      "</guid><description>" +
      escape(a.summary) +
      "</description><pubDate>" +
      new Date(a.publishedAt!).toUTCString() +
      "</pubDate></item>"
    );
  });
  return new Response(
    '<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>G Shankar</title><link>' +
      escape(absoluteUrl("/publications")) +
      "</link><description>Technical articles</description>" +
      items.join("") +
      "</channel></rss>",
    { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } },
  );
}
