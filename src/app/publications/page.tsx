import { citation } from "@/lib/citation";
import { CopyCitation } from "@/components/CopyCitation";
import { CareerLinks } from "@/components/CareerLinks";
import Link from "next/link";
import { meta } from "@/lib/meta";
import { publications } from "@/approved/publications";
import { articles } from "@/content/articles";
import { Heading, Entry, Schema } from "@/components/UI";
import { getAllProjects } from "@/approved/related";
import { demoFor } from "@/labs/catalog";
export const metadata = meta(
  "/publications",
  "Publications",
  "Conference publication on descriptive question answering with BERT, project reports and research on event-based star tracking.",
);
export default function Publications() {
  return (
    <div className="wrap reading">
      <Heading eyebrow="Research library" title="Publications" />
      <div className="links">
        <Link href="/journal" className="textlink">
          Engineering Journal →
        </Link>
        <a href="/feed.xml" className="textlink">
          RSS ↗
        </a>
      </div>
      {publications.map((p) => {
        const { names, doi, bibtex } = citation(p);
        return (
          <Entry
            key={p.id}
            id={p.id}
            date={p.year + " · " + p.type}
            title={p.title}
            subtitle={p.authors + " · " + p.venue}
          >
            <Schema
              value={{
                "@type": "ScholarlyArticle",
                headline: p.title,
                abstract: p.abstract,
                author: names.map((name) => ({ "@type": "Person", name })),
                identifier: doi,
                url: p.link,
                pagination: p.pages,
                isPartOf: { "@type": "CreativeWork", name: p.venue },
                datePublished: String(p.year),
                about: "Descriptive question answering",
              }}
            />
            <p>{p.abstract}</p>
            {p.link && (
              <a className="textlink" href={p.link}>
                {doi ? "Publisher · DOI " + doi : "Publisher"} ↗
              </a>
            )}
            {p.pdf && (
              <a href={p.pdf} className="textlink">
                Read PDF
              </a>
            )}
            {bibtex && (
              <details className="record">
                <summary>Cite this paper</summary>
                <CopyCitation value={bibtex} />
              </details>
            )}
            <CareerLinks entry={p} />
          </Entry>
        );
      })}
      <section className="panel space">
        <p className="cap">Current research</p>
        <h2>Spacecraft attitude estimation</h2>
        <p>
          Explore the ASU star-tracking project, its interactive celestial
          sphere and the experiment report.
        </p>
        <Link href="/projects/event-based-star-tracking" className="textlink">
          Explore research →
        </Link>
      </section>
      <h2 className="space">Engineering reports</h2>
      <div className="skills">
        {getAllProjects().flatMap(
          (p) =>
            p.links
              ?.filter((l) => l.href.endsWith(".pdf"))
              .map((l) => (
                <a key={l.href} href={l.href}>
                  <b>{demoFor(p.id).title}</b>
                  <span>{l.label} · PDF ↗</span>
                </a>
              )) ?? [],
        )}
      </div>
      {articles.length > 0 && (
        <>
          <h2 className="space">Engineering notes · personal writing</h2>
          {articles.map((a) => (
            <article className="story" key={a.slug}>
              <Link className="textlink" href={"/articles/" + a.slug}>
                {a.title}
              </Link>
              <p>{a.summary}</p>
            </article>
          ))}
        </>
      )}
    </div>
  );
}
