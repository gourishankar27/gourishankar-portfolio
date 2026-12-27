// Authoring only. The browser never imports a client or connects to a database.
import { parse } from "yaml";
import { checkSnapshot, record, type Article } from "./schema";
export function parseMarkdown(file: string) {
  const match = /^---\r?\n([\s\S]+?)\r?\n---\r?\n([\s\S]+)$/.exec(file);
  if (!match) throw Error("Missing Markdown front matter");
  const fields = parse(match[1]);
  return record.parse({
    revision: 1,
    updatedAt: fields.publishedAt ?? new Date().toISOString(),
    ...fields,
    body: match[2],
  });
}
export interface ContentSource {
  read: () => Promise<unknown>;
}
export function localSource(files: string[]): ContentSource {
  return {
    async read() {
      return files.map(parseMarkdown).filter((a) => a.status === "published");
    },
  };
}
type PublicRows = { data: unknown; error: unknown; count: number | null };
export function supabaseSource(
  query: () => PromiseLike<PublicRows>,
): ContentSource {
  return {
    async read() {
      const { data, error, count } = await query();
      if (error || !Array.isArray(data) || count !== data.length)
        throw Error("Unavailable or partial export");
      return data;
    },
  };
}
export async function exportSnapshot(
  source: ContentSource,
  previous: Article[],
  withdrawn: string[],
) {
  const next = checkSnapshot(await source.read()).filter(
    (a) => !withdrawn.includes(a.slug),
  );
  for (const last of previous) {
    if (withdrawn.includes(last.slug)) continue;
    const current = next.find((a) => a.slug === last.slug);
    if (
      !current ||
      current.revision < last.revision ||
      (current.revision === last.revision &&
        JSON.stringify(last) !== JSON.stringify(current))
    )
      throw Error("Incomplete or stale revision");
  }
  return next;
}
