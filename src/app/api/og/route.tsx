import { ImageResponse } from "next/og";
import { articles } from "@/content/articles";
import { siteConfig } from "@/lib/seo";

export const runtime = "nodejs";

function clampText(text: string, max: number): string {
  if (text.length <= max) return text;
  return text.slice(0, max - 1).trimEnd() + "…";
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  // Article cards follow the current export, including withdrawals.
  const slugs = searchParams.getAll("article");
  const article =
    slugs.length === 1 ? articles.find((a) => a.slug === slugs[0]) : undefined;
  if (slugs.length && !article)
    return new Response(null, {
      status: 404,
      headers: { "Cache-Control": "no-store" },
    });
  const title = clampText(
    article?.title ?? searchParams.get("title") ?? siteConfig.name,
    72,
  );
  const subtitle = clampText(
    article
      ? siteConfig.role
      : (searchParams.get("subtitle") ?? siteConfig.role),
    96,
  );

  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background:
          "radial-gradient(1200px circle at 25% 20%, rgba(157,229,215,0.35), transparent 55%), linear-gradient(135deg, #09151f 0%, #0e1f2e 45%, #214749 100%)",
        color: "#EAF2FF",
        padding: 64,
        boxSizing: "border-box",
        fontFamily:
          "ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial",
      }}
    >
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 54,
          borderRadius: 28,
          background: "rgba(11,16,32,0.45)",
          border: "1px solid rgba(157,229,215,0.28)",
          boxShadow: "0 18px 60px rgba(0,0,0,0.35)",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div style={{ fontSize: 58, fontWeight: 800, lineHeight: 1.05 }}>
            {title}
          </div>
          <div style={{ fontSize: 28, opacity: 0.85, lineHeight: 1.25 }}>
            {subtitle}
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-end",
            fontSize: 20,
            opacity: 0.9,
          }}
        >
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            <div style={{ fontWeight: 700 }}>
              Robotics & AI Software Engineer
            </div>
            <div style={{ opacity: 0.85 }}>
              {new URL(siteConfig.url).hostname}
            </div>
          </div>
          <div
            style={{
              padding: "10px 14px",
              borderRadius: 999,
              background: "rgba(157,229,215,0.16)",
              border: "1px solid rgba(157,229,215,0.28)",
              fontWeight: 600,
            }}
          >
            G Shankar
          </div>
        </div>
      </div>
    </div>,
    {
      width: 1200,
      height: 630,
      ...(article && { headers: { "Cache-Control": "no-store" } }),
    },
  );
}
