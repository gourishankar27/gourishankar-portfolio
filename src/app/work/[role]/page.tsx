import { highlight, projectProof, type Highlight } from "@/lib/facets";
import Image from "next/image";
import { notFound } from "next/navigation";
import roles from "@/snapshot/roles.json";
import { demoFor } from "@/labs/catalog";
import proof from "@/snapshot/evidence.json";
import { getResume } from "@/approved/resumes";
import { meta } from "@/lib/meta";
import { siteConfig } from "@/lib/seo";
import { ShareProfile } from "./share";
type Params = { params: Promise<{ role: string }> };
export const dynamicParams = false;
export function generateStaticParams() {
  return roles.map((r) => ({ role: r.id }));
}
async function profile({ params }: Params) {
  const { role } = await params;
  const r = roles.find((x) => x.id === role);
  if (!r) notFound();
  return r;
}
export async function generateMetadata(props: Params) {
  const r = await profile(props);
  return meta(
    "/work/" + r.id,
    r.title + " · " + siteConfig.name,
    r.intro,
    "profile",
  );
}
export default async function Work(props: Params) {
  const r = await profile(props),
    resume = getResume(r.resume);
  return (
    <article className="wrap candidateProfile">
      <header>
        <div>
          <span className="cap">{siteConfig.name} · Selected work</span>
          <h1>{r.title}</h1>
          <p>{r.intro}</p>
        </div>
        <div className="actions">
          <a
            className="primary"
            href={resume.pdfPath}
            download={resume.downloadFilename}
          >
            {r.id === "ai" ? "AI" : "Robotics"} résumé ↓
          </a>
          <ShareProfile />
        </div>
      </header>
      <ol>
        {r.projects.map((id, i) => {
          const demo = demoFor(id),
            base = "/projects/" + id,
            { contribution, outcome, scope, category, link, label } = highlight(
              id,
              demo,
              projectProof(id, demo, proof),
              (r as { highlights?: Highlight[] }).highlights,
            );
          return (
            <li key={id} style={{ "--a": demo.color } as React.CSSProperties}>
              <Image
                src={demo.art || "/figures/" + (demo.template || id) + ".svg"}
                width={240}
                height={155}
                unoptimized
                alt=""
              />
              <div>
                <span className="cap">
                  0{i + 1} · {category}
                </span>
                <h2>
                  <a href={base}>{demo.title}</a>
                </h2>
                <p>{contribution}</p>
              </div>
              <div>
                <strong>{outcome}</strong>
                <p>{scope}</p>
                <a className="textlink" href={base + link}>
                  {label} →
                </a>
              </div>
            </li>
          );
        })}
      </ol>
      <div className="actions">
        <a
          href={resume.pdfPath}
          className="primary"
          download={resume.downloadFilename}
        >
          Download {r.id === "ai" ? "AI" : "robotics"} résumé
        </a>
        <a className="secondary" href="/about#contact">
          Get in touch →
        </a>
      </div>
      <p className="printOnly">
        {siteConfig.url}/work/{r.id} · {siteConfig.name}
      </p>
    </article>
  );
}
