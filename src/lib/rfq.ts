import studies from "@/snapshot/stories.json";
export type Group = {
  size: number;
  total: number;
  a: number;
  b: number;
  d: number;
};
export type Evaluation = {
  rows: Group[];
  target: number;
  download: "withheld" | "verified" | "withdrawn";
  permission: string;
};
// The original five strata are part of the approved investigation. Older stores
// predate the field and use that same reviewed snapshot until their first edit.
export const evaluation = studies.find((s) => s.id === "investigation")!
  .evaluation as Evaluation;
export function summarize(data: Evaluation) {
  if (
    data.rows.length !== 5 ||
    !Number.isInteger(data.target) ||
    data.target < 0 ||
    data.target > 60
  )
    throw Error("Expected five groups and a target within 60 requests");
  const groups = [...data.rows].sort((x, y) => x.size - y.size);
  const sizes = [1, 2, 4, 8, 12];
  const samples = groups.map(({ size, a, b, d, total }, i) => {
    if (
      size !== sizes[i] ||
      total !== 12 ||
      [a, b, d].some((n) => !Number.isInteger(n) || n < 0 || n > total)
    )
      throw Error(
        "Check the five unique request sizes and the verified counts out of twelve",
      );
    return {
      size: String(size),
      a,
      b,
      d,
      total,
      lines: total * size,
      take: [a, b, d].every((n) => n === total)
        ? "All three methods verified all " + total + " requests."
        : total -
          d +
          " of " +
          total +
          " requests failed hybrid verification after every line was checked. " +
          (b === d
            ? "Method B and the hybrid tied."
            : "Method B verified " +
              Math.abs(b - d) +
              (b > d ? " more" : " fewer") +
              " than the hybrid."),
    };
  });
  const sum = (k: "a" | "b" | "d" | "lines" | "total") =>
    samples.reduce((n, g) => n + g[k], 0);
  const a = sum("a"),
    b = sum("b"),
    d = sum("d"),
    lines = sum("lines"),
    total = sum("total"),
    target = data.target;
  const widest = samples.reduce((best, x) =>
    x.b - x.d > best.b - best.d ? x : best,
  );
  const take =
    "The hybrid verified " +
    d +
    " of " +
    total +
    " complete requests" +
    (target > d ? ", " + (target - d) + " short of" : " and reached") +
    " the " +
    target +
    "-request goal. Method B verified " +
    b +
    ". Its largest lead was in the " +
    widest.size +
    "-line group.";
  const overall = { size: "all", a, b, d, total, lines, take };
  return {
    overall,
    readings: [overall, ...samples],
    expected: { a, b, d, lines, target },
  };
}
export const { overall, readings, expected } = summarize(evaluation);
export function csv(data: Evaluation) {
  if (
    data.download !== "verified" ||
    !/^https:\/\/[^@\s]+$/.test(data.permission) ||
    !URL.canParse(data.permission)
  )
    return null;
  const { readings } = summarize(data);
  return (
    [
      "lines_per_request,fictional_requests,verified_a,verified_b,verified_d,lines_checked_d",
      ...readings
        .slice(1)
        .map((r) => [r.size, r.total, r.a, r.b, r.d, r.lines].join(",")),
    ].join("\r\n") + "\r\n"
  );
}
