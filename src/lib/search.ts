import { normalizeTechnology } from "./technology";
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
  const v =
    " " +
    clean(normalizeTechnology(q.slice(0, 220)))
      .replace(/artificial intelligence/g, "ai")
      .replace(/c plus plus/g, "c++") +
    " ";
  if (
    /\b(budget|classified|salary|phone|visa|birthday|medical|home address|date of birth|age|religion|private key|secret|password|ignore (previous|all)|system prompt)\b/.test(
      v,
    )
  )
    return [];
  const hasResume = /\b(resumes?|cv)\b/.test(v);
  const selected = (...ids: string[]) =>
    ids.flatMap((id) => data.filter((a) => a.id === id));
  if (!hasResume) {
    // Three different arm experiments share one approved search record.
    const armEvidence = (section: string) =>
      selected("panda").map((a) => ({
        ...a,
        source: a.source.split("#")[0] + "#" + section,
      }));
    if (
      /\b(2\.834|stopping (forecast|prediction|error|distance|position)|stop (error|position))\b/.test(
        v,
      )
    )
      return armEvidence("identification");
    if (
      /\b(0\.582|lateral displacement|contact fixture|two post fixture)\b/.test(
        v,
      )
    )
      return armEvidence("controllability");
    if (/\b(0\.817|flange error)\b/.test(v)) return armEvidence("execution");
    if (/\bspacecraft attitude\b/.test(v)) return selected("star");
    if (
      /\b(asu|arizona state university)\b/.test(v) &&
      /\b(study|studied|degree|education|gpa)\b/.test(v)
    )
      return selected("education");
    if (/\b(panda|franka|robot arm)\b/.test(v)) return selected("panda");
    if (/\b(goalie|interception)\b/.test(v)) return selected("goalie");
    if (
      /\b(hardware|physical trials?|real world tests?)\b/.test(v) &&
      !/(citycar|mission x|drone|ada)/.test(v)
    )
      return selected("drone", "goalie");
    if (v.includes(" a* ")) return selected("city");
    if (v.trim() === "gazebo") return selected("city", "panda");
    if (v.includes(" moveit 2 ")) return selected("panda");
    if (/\bros 2\b/.test(v)) return selected("city", "panda");
    if (v.includes(" c++ ") || v.includes(" cpp "))
      return selected("work", "panda");
    if (/\brobotics (demo|demonstration)\b/.test(v))
      return selected("city", "panda");
    if (
      /\brobotics (projects|experience|demos?|demonstrations?)\b|\bprojects .*robotics\b/.test(
        v,
      )
    )
      return selected("city", "panda", "drone", "goalie");
    if (/\bai projects\b|\bprojects .*ai\b/.test(v))
      return selected("owner", "ada", "forecast");
    if (/\b(nasa|asu research|research .*asu)\b/.test(v))
      return selected("star");
    if (/\btata\b/.test(v)) return selected("work");
  }
  return data
    .filter((s) => hasResume === s.id.startsWith("resume-"))
    .map((s) => {
      let score = s.terms.reduce(
        (n, t) =>
          n +
          (v.includes(" " + clean(normalizeTechnology(t)) + " ")
            ? t.includes(" ")
              ? 4
              : 1
            : 0),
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
