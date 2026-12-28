import index from "@/snapshot/searchIndex.json";
import { hardwareTrial } from "./facets";
import { normalizeTechnology } from "./technology";
export type Answer = {
  id: string;
  label: string;
  terms: string[];
  answer: string;
  match?: "Exact" | "Related";
  explanation?: string;
  next?: { label: string; source: string };
  source: string;
};
export type SearchProvider = (
  question: string,
  records: Answer[],
  facts?: typeof index,
) => Answer[];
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
export const lookup: SearchProvider = (q, data, facts = index) => {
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
  const hardware =
    /\b(hardware|physical trials?|real world tests?|indoor trials?)\b/.test(v);
  const measured = /\b(trials?|measured|measurements?|landings?)\b/.test(v);
  const tech = [
    "ros 2",
    "moveit 2",
    "a*",
    "c++",
    "raspberry pi",
    "kotlin",
    "fastapi",
    "python",
    "pytorch",
    "opencv",
    "matlab",
  ].filter((t) => v.includes(" " + t + " "));
  const belongs = (a: Answer) =>
    facts.find((f) => a.source.split(/[?#]/)[0] === "/projects/" + f.project);
  const tested = (a: Answer) => belongs(a)?.kind === hardwareTrial;
  const matches = (a: Answer) =>
    tech.every((t) =>
      belongs(a)?.skills.some((s) => normalizeTechnology(s) === t),
    );
  const projects = data.filter((a) => belongs(a)?.id === a.id);
  const trials = projects.filter(tested);
  // A project title is an explicit request even if it contains another project's alias.
  const named = projects.filter(
    (a) =>
      v.trim() === clean(normalizeTechnology(a.label)) ||
      v.trim() === belongs(a)?.project.replaceAll("-", " "),
  );
  if (named.length && !hasResume) return named;
  if (hasResume && hardware)
    return [
      ...selected(/\bai\b/.test(v) ? "resume-ai" : "resume-robotics"),
      ...trials,
    ];
  if (!hasResume) {
    const arm = "/projects/vision-guided-diff-physics?step=";
    if (
      /\b(slip|slid|slide|slipping|two posts?)\b/.test(v) &&
      /arm|panda|robot|fixture|cube|tool/.test(v)
    )
      return selected("panda").map((a) => ({
        ...a,
        answer:
          "The tool slid along one contact face, so sideways movement barely reached the cube. A second post let the tool push against its side in the mirrored tests.",
        source: arm + "slip#contact-story",
        next: {
          label: "Inspect the corrected fixture",
          source: arm + "fixture#contact-story",
        },
      }));
    if (
      /\b(quote|quotes|rfq|rfqs|ownerpilot|requests?|citations?)\b/.test(v) &&
      /fail|incomplete|eight|verified|correction|lines?/.test(v)
    ) {
      const size = /\b(1|2|4|8|12) lines?\b/.exec(v)?.[1] ?? "all";
      return selected("owner").map((a) => ({
        ...a,
        source:
          "/projects/ownerpilot-ai-operating-copilot?step=compare&size=" +
          size +
          "#investigation",
      }));
    }
    if (
      /tracking accuracy|orientation accuracy|star track|accuracy of.*track/.test(
        v,
      )
    )
      return selected("star");
    if (/goalie|intercept|block.*shots/.test(v)) return selected("goalie");
    if ((tech.length && hardware) || tech.length > 1) {
      const exact = projects.filter(
        (a) => matches(a) && (!hardware || tested(a)),
      );
      if (exact.length)
        return exact.map((a) => ({ ...a, match: "Exact" as const }));
      const near = projects.filter(
        (a) =>
          matches(a) ||
          (!hardware &&
            tech.some((t) =>
              belongs(a)?.skills.some((s) => normalizeTechnology(s) === t),
            )),
      );
      const reason =
        hardware && tech.includes("ros 2")
          ? "I have no published ROS 2 hardware trial result. Mission-X has hardware interfaces, the Panda was evaluated in Gazebo and the drone has measured indoor landings."
          : "No published project meets all of these conditions together.";
      return [...new Set([...near, ...(hardware ? trials : [])])].map(
        (a, i) => ({
          ...a,
          match: "Related" as const,
          explanation: i ? undefined : reason,
        }),
      );
    }
    if (measured && hardware && !/citycar|mission x|panda|arm|ada/.test(v))
      return trials;
    if (
      tech.length === 1 &&
      !["c++", "ros 2", "moveit 2", "a*"].includes(tech[0])
    )
      return projects.filter(matches);
    if (/mission x|citycar/.test(v)) return selected("city");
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
