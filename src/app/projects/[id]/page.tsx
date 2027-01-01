import type { CSSProperties } from "react";
import Drive from "@/components/projects/DriveSlot";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  getAllProjects,
  getProjectById,
  getRelatedProjects,
} from "@/approved/related";
import { absoluteUrl, siteConfig } from "@/lib/seo";
import { meta } from "@/lib/meta";
import { Chips, Bullets, Schema } from "@/components/UI";
import { introductions } from "@/labs/questions";
import { original } from "@/lib/facets";
import { Evidence, Failure, evidence } from "@/content/Evidence";
import { Research } from "@/labs/Research";
import { extras } from "@/content/extensions";
import { Chart } from "@/content/Charts";
import { config } from "@/labs/configuration";
import { Lab } from "@/labs/Lab";
import { demoFor } from "@/labs/catalog";
import stories from "@/snapshot/stories.json";
import { OwnerStudy } from "@/components/projects/OwnerStudy";
import { ContactStory } from "@/components/projects/ContactStory";
import { ProjectMediaGallery } from "@/components/projects/ProjectMediaGallery";
import { StoryRail } from "@/components/projects/StoryRail";
import { articles } from "@/content/articles";
import AdaSlot from "@/components/projects/ada/AdaSlot";

type Props = { params: Promise<{ id: string }> };
export const dynamicParams = false;
export function generateStaticParams() {
  return getAllProjects().map(({ id }) => ({ id }));
}
export async function generateMetadata({ params }: Props) {
  const p = getProjectById((await params).id);
  if (!p) return {};
  return {
    ...meta("/projects/" + p.id, p.title, p.summary, "article"),
    keywords: [...new Set([p.category, ...(p.tags ?? []), ...(p.tech ?? [])])],
  };
}
export default async function ProjectPage({ params }: Props) {
  const { id } = await params,
    p = getProjectById(id);
  if (!p) notFound();
  const ada = id === "adaptive-digital-assistant",
    demo = demoFor(id),
    all = getAllProjects(),
    next = all[(all.findIndex((item) => item.id === id) + 1) % all.length];
  const legacy = original(id)?.[0],
    proof = legacy ? evidence[legacy] : undefined;
  const resume =
    demo.cat === "AI"
      ? "/about?resume=ai#resume"
      : "/about?resume=robotics#resume";
  const destinations = new Set([
    "/about#contact",
    resume,
    "#case-study",
    ada ? undefined : proof?.reference,
    "#" + proof?.source,
  ]);
  const resources = p.links?.filter((l) => {
    if (destinations.has(l.href)) return false;
    destinations.add(l.href);
    return true;
  });
  const sections = p.sections ?? [],
    posts = articles.filter((a) => a.projectIds.includes(id));
  return (
    <div className="wrap detail" style={{ "--a": demo.color } as CSSProperties}>
      <Schema
        value={{
          "@type": "CreativeWork",
          name: p.title,
          description: p.summary,
          url: absoluteUrl("/projects/" + id),
          keywords: p.tags,
          creator: {
            "@type": "Person",
            name: siteConfig.name,
            url: siteConfig.url,
          },
          about: p.tech,
        }}
      />
      <div className="crumb">
        <Link prefetch={false} href="/projects">
          Projects
        </Link>
        <span>/</span>
        {demo.area}
        <span>·</span>
        {demo.date}
      </div>
      {ada ? (
        <AdaSlot demo={demo} />
      ) : (
        <>
          <h1>{demo.title}</h1>
          <p className="brief">
            {demo.pitch}{" "}
            {demo.template ? demo.contribution : introductions[demo.model]}{" "}
            <a className="textlink" href="#demo">
              Try demo ↓
            </a>{" "}
            {!demo.template && legacy === "sphere" && (
              <a className="textlink" href="#research-story">
                Seven research chapters ↓
              </a>
            )}
          </p>
          <Chips list={demo.skills} />
          {proof?.headline && (
            <aside className="scope" aria-label="Project evidence">
              <div>
                <span className="cap">{proof.evaluation}</span>
                <h2>{proof.headline}</h2>
              </div>
              <div>
                <p>{proof.scope}</p>
                <nav aria-label="Evidence sources" className="proofLinks">
                  <a href={"#" + proof.source}>Source &amp; conditions ↓</a>
                  {proof.reference && (
                    <a href={proof.reference}>{proof.referenceLabel} ↗</a>
                  )}
                  {legacy === "rfq" && (
                    <a href="#investigation">Compare verified requests ↓</a>
                  )}
                  {legacy === "arm" && (
                    <>
                      <a href="#identification">
                        Stopping forecast ·{" "}
                        {
                          extras.measurements.find((m) => m.id === "stop-error")
                            ?.value
                        }{" "}
                        mm RMSE ↓
                      </a>
                      <a href="#contact-story">Explore contact ↓</a>
                    </>
                  )}
                  {legacy === "drone" && (
                    <a href="/projects/autonomous-drone-navigation/results-summary.png">
                      Landing figure ↗
                    </a>
                  )}
                </nav>
              </div>
            </aside>
          )}
          <Lab demo={demo} />
        </>
      )}
      {config(id)?.documentation && (
        <a className="textlink" href={config(id).documentation}>
          Experiment notes →
        </a>
      )}
      {extras.presets
        .filter((x) => x.project === id)
        .map((x) => (
          <a key={x.id} className="textlink" href={"?exp=" + x.token + "#demo"}>
            {x.name} →{" "}
          </a>
        ))}
      {ada ? (
        <p className="cap" id="ada-baseline">
          Earlier build · Private 1.0 case study
        </p>
      ) : (
        <p className="limit">
          <strong>Educational simulation. </strong>
          {demo.limit}
        </p>
      )}
      <div className="findings">
        <section>
          <h2>{ada ? "The original system" : "What I built"}</h2>
          <p>{demo.contribution}</p>
        </section>
        <section>
          <h2>{ada ? "1.0 validation" : "Project results"}</h2>
          <p>{demo.result}</p>
          {ada && (
            <p>
              Host checks ran separately for PersonalVoice and CoreRelease. Each
              count describes the tests for one build. Physical voice acceptance
              remains open.
            </p>
          )}
          {demo.customEvidence ? (
            <p>
              {demo.customEvidence.kind} · {demo.customEvidence.label}
            </p>
          ) : (
            legacy && <Evidence model={legacy} />
          )}
          {demo.customEvidence && (
            <a className="textlink" href={"#" + demo.customEvidence.source}>
              Source &amp; conditions ↓
            </a>
          )}
        </section>
      </div>
      <div className="links">
        {resources?.map((l) => (
          <a
            key={l.href}
            className="secondary"
            href={l.href}
            {...(l.href.startsWith("https:")
              ? { target: "_blank", rel: "noopener noreferrer" }
              : {})}
          >
            {l.label}
          </a>
        ))}
        <Link prefetch={false} className="textlink" href={resume}>
          {demo.cat === "AI" ? "AI" : "Robotics"} résumé →
        </Link>
        <Link prefetch={false} className="textlink" href="/about#contact">
          Contact me →
        </Link>
        <a className="textlink" href="#case-study">
          Full case study ↓
        </a>
      </div>
      {!demo.template && legacy === "sphere" && <Research />}
      {legacy === "rfq" && (
        <OwnerStudy story={stories.find((s) => s.id === "investigation")!} />
      )}
      {legacy === "arm" && proof?.failure && (
        <ContactStory
          story={stories.find((s) => s.id === "contact-story")!}
          failure={proof.failure}
          source={
            p.links?.find((l) => l.href.endsWith("PHASE6A1_VALIDATION.md"))
              ?.href || "#controllability"
          }
        />
      )}
      <div id="measurements">
        {extras.measurements
          .filter((m) => m.project === id)
          .map((m) => (
            <details className="record" key={m.id}>
              <summary>
                {m.name} · {m.value}
                {m.denominator ? "/" + m.denominator : ""} {m.unit}
              </summary>
              <p>
                {m.classification} · {m.definition}
              </p>
              <p>
                {m.conditions}. {m.limitations}
              </p>
              <p>
                {m.method} · Source revision {m.revision?.slice(0, 10)}
              </p>
              <a className="textlink" href={m.source}>
                Source and conditions →
              </a>
            </details>
          ))}
      </div>
      <div id="datasets">
        {extras.datasets
          .filter((t) => t.project === id)
          .map((t) => (
            <Chart key={t.id} data={t} />
          ))}
      </div>
      <div className="case">
        <StoryRail
          model={demo.model}
          media={p.media ?? []}
          sections={sections.map(({ id, title }) => ({ id, title }))}
        />
        <article className="chapters">
          <section id="case-study" className="story">
            <div className="cap">
              {ada ? "Private 1.0 · Historical baseline" : "Case study"}
            </div>
            {ada && (
              <p>
                These notes describe the October 2026 candidate. See the{" "}
                <a className="textlink" href="#ada-evidence">
                  current implementation and checks ↑
                </a>{" "}
                for the later Android and Windows build.
              </p>
            )}
            <h2>{p.title}</h2>
            <p>{p.summary}</p>
            <p>
              <b>{p.role}</b> · {p.category} · {p.year}
            </p>
            <Chips list={p.tags} />
            <Bullets items={p.highlights} />
            {p.metrics?.length ? (
              <dl className="metrics">
                {p.metrics.map((m) => (
                  <div key={m.label}>
                    <dt>
                      {legacy === "arm" && /stop|flange/i.test(m.label) ? (
                        <a
                          className="textlink"
                          href={
                            /stop/i.test(m.label)
                              ? "#identification"
                              : "#execution"
                          }
                        >
                          {m.label} ↓
                        </a>
                      ) : (
                        m.label
                      )}
                    </dt>
                    <dd>{m.value}</dd>
                    <dd>{m.context}</dd>
                  </div>
                ))}
              </dl>
            ) : null}
            <h3>Tech stack</h3>
            <Chips list={p.tech} />
          </section>
          {sections.map((section) => (
            <section className="story" key={section.id} id={section.id}>
              <h2>
                {ada && section.id === "limitations"
                  ? "Limitations at the 1.0 milestone"
                  : section.title}
              </h2>
              {section.paragraphs?.map((para, i) => (
                <p key={i}>{para}</p>
              ))}
              <Bullets items={section.bullets} />
              {id === "mission-x-citycar" && section.id === "kinematics" && (
                <Drive copy={demo.drive} />
              )}
            </section>
          ))}
        </article>
      </div>
      <div id={legacy === "drone" ? "trial-figure" : undefined}>
        <ProjectMediaGallery media={p.media} />
      </div>
      {!demo.template &&
        (legacy === "arm" ? (
          <a id="failure" className="textlink" href="#contact-story">
            Revisit the contact failure ↑
          </a>
        ) : (
          legacy && <Failure model={legacy} />
        ))}
      <div className="links">
        <Link className="textlink" href="/journal">
          Engineering Journal →
        </Link>
      </div>
      {posts.length > 0 && (
        <section className="story">
          <h2>Related articles</h2>
          {posts.map((a) => (
            <Link
              className="textlink"
              key={a.slug}
              href={"/articles/" + a.slug}
            >
              {a.title}
            </Link>
          ))}
        </section>
      )}
      <section className="story">
        <h2>Related projects</h2>
        <div className="links">
          {getRelatedProjects(id).map((r) => (
            <Link
              className="textlink"
              prefetch={false}
              key={r.id}
              href={"/projects/" + r.id}
            >
              {demoFor(r.id).title} →
            </Link>
          ))}
        </div>
      </section>
      <div className="next">
        <Link prefetch={false} href="/projects" className="textlink">
          All projects
        </Link>
        <Link
          prefetch={false}
          href={"/projects/" + next.id}
          className="textlink"
        >
          Next · {demoFor(next.id).title} →
        </Link>
      </div>
    </div>
  );
}
