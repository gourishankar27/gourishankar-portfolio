import { meta } from "@/lib/meta";
import { Heading, Entry, Bullets } from "@/components/UI";
import { education } from "@/data/education";
import { SkillsGrid } from "@/components/skills/SkillsGrid";
import { catalog } from "@/labs/catalog";
import Link from "next/link";
export const metadata = meta(
  "/education-skills",
  "Education & Skills",
  "Robotics and AI at Arizona State University, computer science at MIT-ADT and interactive demonstrations of engineering skills.",
);
export default function Education() {
  return (
    <div className="wrap reading">
      <Heading eyebrow="Academic background" title="Education & Skills" />
      {education.map((e) => (
        <Entry
          key={e.id}
          id={e.id}
          date={e.period}
          title={e.school}
          subtitle={e.degree + " · " + e.field}
        >
          <p>
            {e.gpa && (
              <>
                GPA {e.gpa.value} / {e.gpa.scale} ·{" "}
              </>
            )}
            {e.location}
          </p>
          <details className="record">
            <summary>Coursework and projects</summary>
            <p>{e.details}</p>
            <Bullets items={e.highlights} />
          </details>
        </Entry>
      ))}
      <h2 className="space">Skills in practice</h2>
      <div className="skills">
        {Object.entries(catalog).map(([id, d]) => (
          <Link key={id} prefetch={false} href={"/projects/" + id + "#demo"}>
            <b>{d.skill}</b>
            <span>{d.title} →</span>
          </Link>
        ))}
      </div>
      <h2 className="space" id="skills">
        Technical skills
      </h2>
      <SkillsGrid />
    </div>
  );
}
