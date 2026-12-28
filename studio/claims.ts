import type { Doc, Fields, Item } from "./model";

export function display(m: Fields, part = "") {
  const value = Number(m.value),
    n = Number(m.denominator);
  if (part === "number") return String(value);
  if (part === "total") return String(n);
  if (part === "pct")
    return String(Number(((100 * value) / n).toFixed(1))) + "%";
  if (part === "words") return value + " of " + n;
  if (part === "space") return value + " / " + n;
  if (n) return value + "/" + n;
  return value + " " + m.unit;
}
// Relink only known measurements in their own public study when seeding a fresh store.
// Never alter filenames, URLs, dates, identifiers or the measurements themselves.
export function linkPublic(item: Item, measures: Fields[]) {
  const { kind, id } = item;
  const study = [id, item.data.project, item.data.source, item.data.path].join(
    " ",
  );
  if (
    ![
      "knowledge",
      "demo",
      "project",
      "evidence",
      "seo",
      "article",
      "story",
      "experience",
    ].includes(kind)
  )
    return item;
  const related = measures.filter(
    (m) =>
      study.includes(String(m.project)) ||
      (kind === "article" &&
        (item.data.projectIds as string[])?.includes(String(m.project))) ||
      (kind === "experience" && m.project === "event-based-star-tracking"),
  );
  item.data = JSON.parse(JSON.stringify(item.data), (key, value) => {
    if (
      typeof value !== "string" ||
      /^(?:\/|https:|#)/.test(value) ||
      [
        "id",
        "source",
        "labelId",
        "url",
        "path",
        "href",
        "figure",
        "src",
        "reference",
      ].includes(key)
    )
      return value;
    let s = value;
    for (const m of related) {
      const token = (part = "") =>
        "{{" + m.id + (part ? ":" + part : "") + "}}";
      if (m.denominator) {
        for (const part of ["space", "words", ""])
          s = s.replaceAll(display(m, part), token(part));
        if (m.id === "drone-landings")
          s = s
            .replaceAll("80%", token("pct"))
            .replaceAll(/\b10(?= (?:indoor|runs|trials))/g, token("total"));
        if (m.id === "arm-goals")
          s = s.replaceAll("all 11 goals", "all " + token("number") + " goals");
        if (m.id === "rfq-lines")
          s = s.replaceAll(/\b324(?= (?:lines|line items))/g, token("number"));
        if (m.id === "rfq-d")
          s = s
            .replaceAll(/\b52(?= (?:verified|requests))/g, token("number"))
            .replaceAll("86.7%", token("pct"));
        if (m.id === "rfq-b") s = s.replaceAll("93.3%", token("pct"));
      } else {
        s = s.replaceAll(display(m), token());
        const pattern = String(m.value).replace(".", "\\.");
        s = s.replace(
          new RegExp("(?<![0-9.])" + pattern + "(?![0-9])", "g"),
          token("number"),
        );
      }
    }
    return s;
  });
  return item;
}
export function claimErrors(item: Item) {
  const d = item.data,
    result: string[] = [];
  if (
    !d.source ||
    !d.revision ||
    !d.conditions ||
    !d.verified ||
    !d.definition ||
    !d.limitations ||
    !d.distribution ||
    d.classification === "Unverified draft"
  )
    result.push(
      "Source, conditions, limitations, verification and distribution rights required",
    );
  if (
    d.denominator != null &&
    (!Number.isInteger(d.value) ||
      Number(d.value) < 0 ||
      Number(d.value) > Number(d.denominator))
  )
    result.push("Check the numerator and denominator");
  if (
    /^https:\/\/github.com\//.test(String(d.source)) &&
    !String(d.source).includes("/" + d.revision + "/")
  )
    result.push("Pinned source revision does not match the citation");
  return result;
}
export function staleClaims(live: Doc[], approved: Doc[]) {
  const issues: string[] = [];
  for (const m of live.filter((x) => x.kind === "measurement")) {
    const next = approved.find((x) => x.key === m.key);
    const forms = m.data.denominator ? ["", "space", "words", "pct"] : [""];
    const stale = forms
      .map((part) => [display(m.data, part), next && display(next.data, part)])
      .filter(([old, value]) => old !== value);
    if (!stale.length) continue;
    for (const d of approved) {
      if (
        ![
          "project",
          "demo",
          "evidence",
          "knowledge",
          "story",
          "article",
          "seo",
          "experience",
          "home",
          "role",
        ].includes(d.kind)
      )
        continue;
      const text = JSON.stringify(d.data);
      if (d.id !== m.data.project && !text.includes(String(m.data.project)))
        continue;
      if (stale.some(([old]) => old && text.includes(old)))
        issues.push(
          d.key +
            " · Recheck previous wording for " +
            m.id +
            " or insert a measurement reference",
        );
    }
  }
  return issues;
}
