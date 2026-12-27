export type Answer = {
  id: string;
  label: string;
  terms: string[];
  answer: string;
  source: string;
};
export type SearchProvider = (question: string, records: Answer[]) => Answer[];
function clean(v: string) {
  return v
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9+*. ]/g, " ")
    .replace(/\.(?!\d)/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}
export const lookup: SearchProvider = (q, data) => {
  const v = " " + clean(q.slice(0, 220)) + " ";
  if (
    /\b(salary|phone|visa|birthday|medical|home address|date of birth|age|religion|private key|secret|password|ignore (previous|all)|system prompt)\b/.test(
      v,
    )
  )
    return [];
  const hasResume = /\b(resumes?|cv)\b/.test(v);
  return data
    .filter((s) => hasResume === s.id.startsWith("resume-"))
    .map((s) => {
      let score = s.terms.reduce(
        (n, t) =>
          n + (v.includes(" " + t + " ") ? (t.includes(" ") ? 4 : 1) : 0),
        0,
      );
      if (hasResume) {
        score = 1;
        if (/\b(robotics|robot)\b/.test(v) && s.id === "resume-robotics")
          score += 5;
        if (/\b(ai|ml)\b/.test(v) && s.id === "resume-ai") score += 5;
      }
      return { s, score };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .filter((x, i, arr) => x.score >= arr[0].score * 0.48)
    .slice(0, 3)
    .map((x) => x.s);
};
