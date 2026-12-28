import { extras } from "./extensions";
import { Chart } from "./Charts";
import { Lab } from "@/labs/Lab";
import highlight from "rehype-highlight";
import mdx from "remark-mdx";
import { outline, minutes, reviewedComponents } from "./Journal";
import { demoFor } from "@/labs/catalog";
import Markdown from "react-markdown";
import gfm from "remark-gfm";
import math from "remark-math";
import katex from "rehype-katex";
import type { Article } from "./schema";
export function ArticleBody({ article }: { article: Article }) {
  const blocks = extras.links.find((x) => x.slug === article.slug);
  const preset = extras.presets.find((x) => x.id === blocks?.preset),
    chart = extras.datasets.find((x) => x.id === blocks?.dataset);
  const contents = outline(article.body),
    project = article.projectIds[0];
  return (
    <div className="prose">
      <p>
        {minutes(article)} min read ·{" "}
        <a href={"/projects/" + project + "#demo"}>
          Experiment with {demoFor(project).title} →
        </a>
      </p>
      {article.correctionNote && (
        <aside className="panel">
          <strong>Correction</strong>
          <p>{article.correctionNote}</p>
        </aside>
      )}
      <nav aria-label="On this page">
        <ol>
          {contents.map((h) => (
            <li key={h.id}>
              <a href={"#" + h.id}>{h.title}</a>
            </li>
          ))}
        </ol>
      </nav>
      <Markdown
        skipHtml
        remarkPlugins={
          article.body.includes("<Experiment")
            ? [gfm, math, mdx, reviewedComponents]
            : [gfm, math]
        }
        rehypePlugins={[
          highlight,
          [katex, { trust: false, strict: "error", maxExpand: 500 }],
        ]}
        urlTransform={(url, key) =>
          key === "src"
            ? /^\/(projects|images|figures)\/[a-z\d_./-]+$/i.test(url) &&
              !url.includes("..")
              ? url
              : ""
            : /^(https:\/\/|\/(?!\/)|#)/.test(url)
              ? url
              : ""
        }
        components={{
          table: ({ children }) => (
            <div className="table">
              <table>{children}</table>
            </div>
          ),
          aside: () => (
            <aside className="panel">
              <b>{demoFor(project).lab}</b>
              <p>{demoFor(project).hint}</p>
              <a href={"/projects/" + project + "#demo"}>
                Open interactive laboratory →
              </a>
            </aside>
          ),
          h2: ({ node, children }) => (
            <h2 id={"section-" + node?.position?.start.line}>{children}</h2>
          ),
          p: ({ node, children }) => {
            const child = node?.children[0];
            return node?.children.length === 1 &&
              child?.type === "element" &&
              child.tagName === "img" ? (
              <figure>
                {children}
                <figcaption>
                  {String(child.properties.title ?? child.properties.alt ?? "")}
                </figcaption>
              </figure>
            ) : (
              <p>{children}</p>
            );
          },
          h1: ({ children }) => <h2>{children}</h2>,
        }}
      >
        {article.body}
      </Markdown>
      {preset && (
        <section>
          <h2>{preset.name}</h2>
          <p>{preset.description}</p>
          <Lab demo={{ ...demoFor(preset.project), preset: preset.token }} />
          <a
            href={
              "/projects/" + preset.project + "?exp=" + preset.token + "#demo"
            }
          >
            Open saved experiment →
          </a>
        </section>
      )}
      {chart && <Chart data={chart} />}
      {blocks?.related?.map((id) => (
        <a href={"/articles/" + id} key={id}>
          Related · {id.replaceAll("-", " ")} →{" "}
        </a>
      ))}
      <h2>References</h2>
      <ol>
        {article.sources.map((url, i) => (
          <li key={url} id={"ref-" + (i + 1)}>
            <a href={url}>{url}</a>
          </li>
        ))}
      </ol>
    </div>
  );
}
