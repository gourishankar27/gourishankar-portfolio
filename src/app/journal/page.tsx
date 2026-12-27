import Link from "next/link";
import { Heading } from "@/components/UI";
import { articles } from "@/content/articles";
import { meta } from "@/lib/meta";
import { demoFor } from "@/labs/catalog";
export const metadata = meta(
  "/journal",
  "Engineering Journal",
  "Read engineering notes on estimation, robotics and AI alongside the portfolio’s project evidence.",
);
export default function Journal() {
  return (
    <div className="wrap reading">
      <Heading eyebrow="Publications / Field notes" title="Engineering Journal">
        Technical writing alongside the experiments, decisions and measurements
        behind each project.
      </Heading>
      <div className="links">
        <a href="/feed.xml" className="textlink">
          Subscribe via RSS ↗
        </a>
        <Link href="/publications" className="textlink">
          Research library →
        </Link>
      </div>
      <h2 className="space">Articles</h2>
      {articles.length === 0 ? (
        <p className="brief">
          No articles have been published yet. Explore the case studies below or
          follow the feed for new writing.
        </p>
      ) : (
        articles.map((a) => (
          <article className="story" key={a.slug}>
            <time>{a.publishedAt?.slice(0, 10)}</time>
            <h3>
              <Link href={"/articles/" + a.slug}>{a.title}</Link>
            </h3>
            <p>{a.summary}</p>
          </article>
        ))
      )}
      <h2 className="space">From the case studies</h2>
      {[
        ["event-based-star-tracking", "measurement-model"],
        ["vision-guided-diff-physics", "controllability"],
        ["ownerpilot-ai-operating-copilot", "evaluation"],
      ].map(([id, part]) => (
        <article key={id} className="story">
          <span className="cap">{demoFor(id).area}</span>
          <h3>{demoFor(id).title}</h3>
          <p>{demoFor(id).contribution}</p>
          <Link
            prefetch={false}
            className="textlink"
            href={"/projects/" + id + "#" + part}
          >
            Read the method →
          </Link>
        </article>
      ))}
    </div>
  );
}
