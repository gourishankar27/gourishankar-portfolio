import "katex/dist/katex.min.css";
import Link from "next/link";
import { notFound } from "next/navigation";
import { articles } from "@/content/articles";
import { ArticleBody } from "@/content/ArticleBody";
import { demoFor } from "@/labs/catalog";
import { Heading, Schema } from "@/components/UI";
import { meta } from "@/lib/meta";
import { absoluteUrl } from "@/lib/seo";
type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export function generateStaticParams() {
  return articles.map(({ slug }) => ({ slug }));
}
export async function generateMetadata({ params }: Props) {
  const { slug } = await params,
    a = articles.find((x) => x.slug === slug);
  return a
    ? {
        ...meta("/articles/" + slug, a.title, a.summary, "article"),
        keywords: a.topics,
        authors: [{ name: a.author }],
      }
    : {};
}
export default async function Article({ params }: Props) {
  const { slug } = await params,
    a = articles.find((x) => x.slug === slug);
  if (!a) notFound();
  return (
    <article className="wrap reading article">
      <Heading eyebrow="Technical article" title={a.title}>
        {a.author} ·{" "}
        <time dateTime={a.publishedAt!}>{a.publishedAt!.slice(0, 10)}</time>
      </Heading>
      <Schema
        value={{
          "@type": "TechArticle",
          headline: a.title,
          url: absoluteUrl("/articles/" + slug),
          description: a.summary,
          datePublished: a.publishedAt,
          dateModified: a.updatedAt,
          author: { "@type": "Person", name: a.author },
          citation: a.sources,
        }}
      />
      <ArticleBody article={a} />
      <section className="story">
        <h2>Continue reading</h2>
        <Link className="textlink" href="/journal">
          Engineering Journal →
        </Link>
        {articles
          .filter(
            (x) =>
              x.slug !== slug &&
              x.projectIds.some((id) => a.projectIds.includes(id)),
          )
          .map((x) => (
            <p key={x.slug}>
              <Link href={"/articles/" + x.slug}>{x.title}</Link>
            </p>
          ))}
      </section>
      <div className="links">
        {a.projectIds.map((id) => (
          <Link className="textlink" key={id} href={"/projects/" + id}>
            {demoFor(id).title} →
          </Link>
        ))}
      </div>
    </article>
  );
}
