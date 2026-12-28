import { z } from "zod";
import type { Store } from "./db";
import { type Doc, route, now } from "./model";
import { graph, type Edge } from "./graph";
import { health } from "./quality";
import { hash } from "./paths";
import { described } from "./editorial";
import { readFileSync } from "node:fs";
import allowed from "./publish/allow.json";
const decision = z.strictObject({
  id: z.string().length(64),
  token: z.string().length(64),
  status: z.enum(["Resolved", "Deferred", "Unknown", "Decorative"]),
  reason: z.string().trim().min(2).max(600),
});
type Decision = z.infer<typeof decision> & { reviewed: string };
let sources: Map<string, string> | undefined;
function staticUses(path: string) {
  sources ??= new Map(
    allowed
      .filter((x) => x.startsWith("src/"))
      .map((x) => [x, readFileSync(x, "utf8")]),
  );
  return [...sources].filter(([, s]) => s.includes(path)).map(([f]) => f);
}
export function queue(
  db: Store,
  docs: Doc[],
  warnings: string[],
  edges: Edge[],
) {
  const items = new Map(docs.map((d) => [d.key, d]));
  const history = (db.setting("review-notes") || []) as Decision[];
  return warnings.flatMap((w) => {
    const [key, note] = w.split(" · "),
      d = items.get(key);
    if (!d) return [];
    const media = d.kind === "media",
      path = String(d.data.path || "");
    const related = edges
      .filter((e) => e.target === key)
      .map((e) => items.get(e.source)!)
      .filter(Boolean);
    const refs = [...new Set(related.map((x) => x.key))].sort();
    const pages = new Set(
      related.filter((r) => r.kind !== "media").map((r) => route(r)),
    );
    if (!media) pages.add(route(d));
    const project = path.match(/^\/projects\/([\w-]+)\//)?.[1];
    const possible =
      project && items.has("project:" + project) ? "/projects/" + project : "";
    const uses = media ? staticUses(path) : [];
    const id = hash(w);
    const token = hash(
      JSON.stringify([
        id,
        d.rev,
        d.data,
        refs.map((k) => [k, items.get(k)?.rev]),
        uses,
      ]),
    );
    const last = history.find((x) => x.id === id);
    return [
      {
        id,
        token,
        key,
        note,
        pages: [...pages],
        possible,
        uses,
        refs,
        decision: last?.token === token ? last : null,
        previous: last && last.token !== token ? last : null,
      },
    ];
  });
}
export function decide(db: Store, value: unknown) {
  const entry = decision.parse(value);
  return db.tx(() => {
    const docs = described(db.all()),
      current = queue(db, docs, health(docs).warnings, graph(docs).edges).find(
        (x) => x.id === entry.id,
      );
    if (!current || current.token !== entry.token)
      throw Error("Content changed. Refresh the review queue.");
    if (entry.status === "Decorative" && !current.note.includes("alt text"))
      throw Error("Select an alternative-text review");
    if (
      entry.status === "Resolved" &&
      current.note === "Review the source date" &&
      !db.get(current.key).data.date
    )
      throw Error("Enter the source date in its editor or mark it unknown");
    const reviewed = now();
    db.put("review-notes", [
      { ...entry, reviewed },
      ...(db.setting("review-notes") || []),
    ]);
    db.log("Recorded review decision", current.key);
    return reviewed;
  });
}
