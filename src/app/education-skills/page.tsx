import { meta } from "@/lib/meta";
import { Heading, Entry, Bullets } from "@/components/UI";
import { education } from "@/data/education";
import { SkillsGrid } from "@/components/skills/SkillsGrid";
import { Constellation } from "@/components/skills/Constellation";
import { articles } from "@/content/articles";
import { getAllProjects } from "@/lib/projects";
import { demoFor } from "@/labs/catalog";
import { catalog } from "@/labs/catalog";
import Link from "next/link";
export const metadata = meta(
  "/education-skills",
  "Education & Skills",
  "Robotics and AI at Arizona State University, computer science at MIT-ADT and interactive demonstrations of engineering skills.",
);
export default function Education() {
  const projects = getAllProjects();
  const nodes = [
    "ROS 2",
    "Gazebo",
    "C++",
    "Navigation",
    "MoveIt 2",
    "Planning",
    "Python",
    "Sensors",
    "PyTorch",
    "OpenCV",
    "FastAPI",
    "Retrieval",
  ]
    .map((label) => ({
      label,
      projects: projects
        .filter((p) =>
          [...(p.tech ?? []), ...(p.tags ?? []), ...demoFor(p.id).skills].some(
            (t) =>
              t
                .toLowerCase()
                .includes(
                  (label === "Sensors"
                    ? "sensor integration"
                    : label
                  ).toLowerCase(),
                ),
          ),
        )
        .map((p) => {
          const d = demoFor(p.id);
          return {
            id: p.id,
            name: d.skill,
            title: d.title,
            group: d.cat,
            experience:
              d.skill +
              " · " +
              [...new Set([...(p.tags ?? []), ...d.skills])]
                .slice(0, 4)
                .join(", "),
            url: "/projects/" + p.id,
          };
        }),
    }))
    .filter((n) => n.projects.length);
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
      <Constellation
        nodes={nodes}
        notes={articles.map((a) => ({
          title: a.title,
          url: "/articles/" + a.slug,
          projects: a.projectIds,
        }))}
      />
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
