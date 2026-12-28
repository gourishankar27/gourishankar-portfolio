import { WorkLinks } from "@/components/WorkLinks";
import Link from "next/link";
import Image from "next/image";
import { Sky } from "@/components/Art";
import { ProjectCard } from "@/components/projects/ProjectCard";
import { featured } from "@/labs/catalog";
import { getAllProjects } from "@/approved/related";
import { siteConfig } from "@/lib/seo";
import home from "@/snapshot/home.json";
export default function Home() {
  return (
    <>
      <section className="hero">
        <Sky />
        <div className="photo">
          <Image
            src={home.photo}
            width={1444}
            height={1383}
            sizes="(max-width:760px) 100vw, 60vw"
            alt={home.alt}
            preload
          />
        </div>
        <div className="wrap intro">
          <p className="cap">{siteConfig.role}</p>
          <h1>
            {siteConfig.name.split(" ")[0]}
            <br />
            {" " + siteConfig.name.split(" ").slice(1).join(" ")}
            <span>.</span>
          </h1>
          <p className="lede">{home.intro}</p>
          <p className="affil">{siteConfig.affiliation}</p>
          <div className="actions">
            {home.actions.map((a, i) => (
              <Link
                prefetch={false}
                className={["primary", "secondary", "textlink"][i]}
                key={i}
                id={
                  a.href === "/about#resume"
                    ? "resume-pathways-title"
                    : undefined
                }
                href={a.href}
              >
                {a.label}
              </Link>
            ))}
          </div>
        </div>
      </section>
      <WorkLinks />
      <section className="wrap picks" aria-labelledby="featured-projects-title">
        <div className="sectionHead">
          <h2 id="featured-projects-title">Project highlights</h2>
          <Link prefetch={false} className="textlink" href="/projects">
            All {getAllProjects().length} projects
          </Link>
        </div>
        <div className="highlights">
          {featured.map((id) => (
            <ProjectCard key={id} id={id} small />
          ))}
        </div>
      </section>
    </>
  );
}
