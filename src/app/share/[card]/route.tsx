import { ImageResponse } from "next/og";
import sharp from "sharp";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { catalog } from "@/labs/catalog";
import { Orbit } from "@/components/Art";
import { evidence } from "@/content/Evidence";
import home from "@/snapshot/home.json";
import { siteConfig } from "@/lib/seo";

export const dynamic = "force-static";
export const dynamicParams = false;
export function generateStaticParams() {
  return ["home", ...Object.keys(catalog)].map((id) => ({ card: id + ".jpg" }));
}
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ card: string }> },
) {
  const { card } = await params;
  const id = card.replace(/\.jpg$/, "");
  if (card !== id + ".jpg" || (id !== "home" && !Object.hasOwn(catalog, id)))
    return new Response(null, { status: 404 });
  const demo = catalog[id],
    metric = demo && !demo.template ? evidence[demo.model] : undefined;
  const title = demo?.title ?? siteConfig.name,
    description = metric?.headline ?? demo?.skill ?? siteConfig.role;
  const art = demo
    ? demo.art || "/figures/" + (demo.template || id) + ".svg"
    : home.photo;
  if (
    !/^\/(images|figures|projects)\/[a-z0-9_./-]+$/i.test(art) ||
    art.includes("..")
  )
    throw Error("Invalid preview asset");
  const bytes = await readFile(join(process.cwd(), "public", art));
  const scaled = await sharp(bytes, { density: 144 })
    .resize(510, 480, {
      fit: demo ? "contain" : "cover",
      background: "#0e1f2e",
    })
    .flatten({ background: "#0e1f2e" })
    .png()
    .toBuffer();
  const face = await readFile(join(process.cwd(), "public/fonts/bold.ttf"));
  const result = new ImageResponse(
    <div
      style={{
        display: "flex",
        width: "100%",
        height: "100%",
        alignItems: "center",
        padding: 58,
        background: "#09151f",
        fontFamily: "Man",
        color: "#f4f8fd",
      }}
    >
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          width: 550,
          height: 480,
          justifyContent: "space-between",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            fontSize: 30,
            color: "#9de5d7",
          }}
        >
          <Orbit />
          <span style={{ marginLeft: 14 }}>G Shankar</span>
        </div>
        <div
          style={{ display: "flex", flexDirection: "column", paddingRight: 24 }}
        >
          <div
            style={{
              display: "flex",
              fontSize: 21,
              color: "#9de5d7",
              letterSpacing: 2,
            }}
          >
            {(
              metric?.evaluation ||
              demo?.area ||
              "Engineering portfolio"
            ).toUpperCase()}
          </div>
          <div
            style={{
              display: "flex",
              fontSize: title.length > 27 ? 48 : 58,
              letterSpacing: -2,
              lineHeight: 1.12,
              marginTop: 14,
            }}
          >
            {title}
          </div>
          <div
            style={{
              display: "flex",
              fontSize: 27,
              lineHeight: 1.3,
              color: "#c1d1df",
              marginTop: 24,
            }}
          >
            {description}
          </div>
        </div>
        <div style={{ display: "flex", fontSize: 22, color: "#a1b8c9" }}>
          www.gshankar.me
        </div>
      </div>
      <div
        style={{
          display: "flex",
          padding: 4,
          borderRadius: demo ? 40 : 270,
          border: "2px solid #447077",
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- embedded at build time in the social card */}
        <img
          src={"data:image/png;base64," + scaled.toString("base64")}
          alt=""
          width={510}
          height={480}
          style={{ borderRadius: demo ? 36 : 260 }}
        />
      </div>
    </div>,
    {
      width: 1200,
      height: 630,
      fonts: [{ name: "Man", data: face, weight: 700 }],
    },
  );
  const jpeg = await sharp(Buffer.from(await result.arrayBuffer()))
    .jpeg({ quality: 85, mozjpeg: true })
    .toBuffer();
  return new Response(new Uint8Array(jpeg), {
    headers: {
      "Content-Type": "image/jpeg",
      "Cache-Control": "public, max-age=0, must-revalidate",
    },
  });
}
