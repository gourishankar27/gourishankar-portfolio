// Reported held-out counts. Each stratum contains twelve fictional requests.
const samples = [
  {
    size: "1",
    a: 12,
    b: 12,
    d: 12,
    take: "Every method completed all 12 single-line requests.",
  },
  {
    size: "2",
    a: 12,
    b: 12,
    d: 12,
    take: "Every method completed all 12 two-line requests.",
  },
  {
    size: "4",
    a: 12,
    b: 12,
    d: 12,
    take: "All three methods still completed every request with four lines.",
  },
  {
    size: "8",
    a: 7,
    b: 11,
    d: 7,
    take: "Five of the 12 requests failed verification after every line was checked. Method B finished four more requests than the hybrid.",
  },
  {
    size: "12",
    a: 8,
    b: 9,
    d: 9,
    take: "Three hybrid requests failed verification. The hybrid and method B both finished nine of 12, so success did not decline at every increase in size.",
  },
].map((r) => ({ ...r, total: 12, lines: 12 * Number(r.size) }));
const sum = (k: "a" | "b" | "d" | "lines" | "total") =>
  samples.reduce((n, s) => n + s[k], 0);
export const overall = {
  size: "all",
  a: sum("a"),
  b: sum("b"),
  d: sum("d"),
  total: sum("total"),
  lines: sum("lines"),
  take: "The selected hybrid verified 52 of 60 requests. The best alternative reached 56. Both fell short of the 57-request goal.",
};
export const readings = [overall, ...samples];
export const expected = {
  a: overall.a,
  b: overall.b,
  d: overall.d,
  lines: overall.lines,
  target: 57,
};
