import type { Root, RootContent } from "mdast";
import type { Article } from "./schema";
export function outline(body: string) {
  let fenced = false;
  return body.split(/\r?\n/).flatMap((line, i) => {
    if (/^\s*(```|~~~)/.test(line)) fenced = !fenced;
    return !fenced && /^## /.test(line)
      ? [{ title: line.slice(3), id: "section-" + (i + 1) }]
      : [];
  });
}
export function minutes(article: Article) {
  return Math.max(1, Math.ceil(article.body.trim().split(/\s+/).length / 210));
}
// Only a single, argument-free component is legal. No imports, JSX expressions or code evaluation.
export function reviewedComponents() {
  return (tree: Root) => {
    let used = false;
    function check(node: RootContent | Root) {
      if (
        node.type === "mdxJsxFlowElement" &&
        node.name === "Experiment" &&
        !node.attributes.length &&
        !node.children.length &&
        !used
      ) {
        used = true;
        Object.assign(node, { type: "blockquote", data: { hName: "aside" } });
        return;
      }
      if (node.type.startsWith("mdx")) throw Error("Unapproved MDX construct");
      if ("children" in node) node.children.forEach(check);
    }
    check(tree);
  };
}
