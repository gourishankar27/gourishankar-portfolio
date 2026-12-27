import type { Doc } from "./model";

// Reuse existing, reviewed alternatives without modifying the private originals.
export function described(docs: Doc[]) {
  const descriptions = new Map<string, string>();
  for (const d of docs) {
    if (d.kind === "home")
      descriptions.set(String(d.data.photo), String(d.data.alt));
    if (d.kind === "project")
      for (const m of (d.data.media ?? []) as { src: string; alt: string }[])
        if (m.alt) descriptions.set(m.src, m.alt);
  }
  return docs.map((d) =>
    d.kind === "media" && !d.data.alt && descriptions.has(String(d.data.path))
      ? {
          ...d,
          data: { ...d.data, alt: descriptions.get(String(d.data.path))! },
        }
      : d,
  );
}
