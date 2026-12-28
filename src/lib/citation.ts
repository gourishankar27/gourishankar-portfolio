import type { Publication } from "@/types/publication";
export function citation(p: Publication) {
  const names = p.authors
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  const doi = p.link?.match(/^https:\/\/doi\.org\/(10\..+)$/)?.[1];
  const ordered = names
    .map((name) => {
      const parts = name.split(" ");
      return parts.pop() + ", " + parts.join(" ");
    })
    .join(" and ");
  const fields = {
    author: ordered,
    title: p.title,
    booktitle: p.venue,
    year: p.year,
    address: p.location,
    pages: p.pages?.replace("–", "--"),
    doi,
  };
  const bibtex =
    "@inproceedings{" +
    p.id +
    ",\n" +
    Object.entries(fields)
      .filter(([, val]) => val)
      .map(([key, val]) => "  " + key + "={" + val + "}")
      .join(",\n") +
    "\n}";
  return { names, doi, bibtex: doi ? bibtex : p.bibtex || bibtex };
}
