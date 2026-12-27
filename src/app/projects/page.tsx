import { meta } from "@/lib/meta";
import { absoluteUrl } from "@/lib/seo";
import { getAllProjects } from "@/approved/related";
import { demoFor } from "@/labs/catalog";
import { ProjectExplorer } from "@/components/projects/ProjectExplorer";
import { Heading, Schema } from "@/components/UI";
import { connection } from "next/server";
export const metadata = meta(
  "/projects",
  "Projects",
  "Explore interactive robotics, spacecraft navigation, computer vision and AI projects with full engineering reports and working demonstrations.",
);
export default async function ProjectsPage() {
  await connection();
  const cards = getAllProjects().map(
    ({ id, title, category, summary, tags, tech, featured }) => {
      const d = demoFor(id);
      return {
        id,
        title,
        category,
        summary,
        tags,
        tech,
        featured,
        group: d.cat,
        alias: [d.title, d.area, ...d.skills, id.replaceAll("-", " ")].join(
          " ",
        ),
      };
    },
  );
  return (
    <div className="wrap">
      <Schema
        value={{
          "@type": "CollectionPage",
          name: "Projects",
          url: absoluteUrl("/projects"),
          mainEntity: {
            "@type": "ItemList",
            itemListElement: cards.map((p, i) => ({
              "@type": "ListItem",
              position: i + 1,
              url: absoluteUrl("/projects/" + p.id),
              name: p.title,
            })),
          },
        }}
      />
      <Heading eyebrow="Engineering playground" title="Projects">
        Pick a project to try its demo, explore the method and see what I
        measured.
      </Heading>
      <ProjectExplorer projects={cards} />
    </div>
  );
}
