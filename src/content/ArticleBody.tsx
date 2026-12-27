import Markdown from "react-markdown";
import gfm from "remark-gfm";
import math from "remark-math";
import katex from "rehype-katex";
import type { Article } from "./schema";
export function ArticleBody({ article }: { article: Article }) {
  return (
    <div className="prose">
      <Markdown
        skipHtml
        remarkPlugins={[gfm, math]}
        rehypePlugins={[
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
          h1: ({ children }) => <h2>{children}</h2>,
        }}
      >
        {article.body}
      </Markdown>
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
