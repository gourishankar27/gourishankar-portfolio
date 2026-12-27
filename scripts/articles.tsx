import { readFileSync, writeFileSync, readdirSync, renameSync } from "node:fs";
import { resolve } from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import { ArticleBody } from "../src/content/ArticleBody";
import {
  localSource,
  parseMarkdown,
  exportSnapshot,
} from "../src/content/adapter";
import previous from "../src/content/published.json";
import withdrawn from "../content/withdrawn.json";
import { checkSnapshot } from "../src/content/schema";
async function main() {
  const [mode, path] = process.argv.slice(2);
  if (mode === "preview") {
    const article = parseMarkdown(readFileSync(path, "utf8"));
    const markup = renderToStaticMarkup(
      <article>
        <small>Private preview</small>
        <h1>{article.title}</h1>
        <ArticleBody article={article} />
      </article>,
    );
    const target = resolve(path + ".preview.html");
    if (target.toLowerCase().startsWith(resolve(".").toLowerCase()))
      throw Error("Use a private folder outside this checkout");
    writeFileSync(
      target,
      '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="robots" content="noindex"><style>body{background:#09151f;color:#f5f6f4;font:18px/1.65 system-ui;max-width:48rem;margin:auto;padding:3rem}a{color:#9de5d7;overflow-wrap:anywhere}td,th{border:1px solid #456;padding:.5rem}img{max-width:100%}</style>' +
        markup +
        "</html>",
    );
    console.log(target);
    return;
  }
  if (mode !== "snapshot" || !path)
    throw Error("Specify snapshot <directory> or preview <markdown file>");
  const files = readdirSync(path)
    .filter((f) => f.endsWith(".md"))
    .map((f) => readFileSync(resolve(path, f), "utf8"));
  const rows = await exportSnapshot(
    localSource(files),
    checkSnapshot(previous),
    withdrawn,
  );
  const dest = "src/content/published.json";
  writeFileSync(dest + ".tmp", JSON.stringify(rows, null, 2) + "\n");
  renameSync(dest + ".tmp", dest);
}
main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
