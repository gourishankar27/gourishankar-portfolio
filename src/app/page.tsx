import Link from "next/link";
import Image from "next/image";
import { Sky } from "@/components/Art";
import { ProjectCard } from "@/components/projects/ProjectCard";
import { featured } from "@/labs/catalog";
import { getAllProjects } from "@/lib/projects";
import { siteConfig } from "@/lib/seo";
export default function Home() {
  return (
    <>
      <section className="hero">
        <Sky />
        <div className="photo">
          <Image
            src="/images/avatar.jpg"
            width={1444}
            height={1383}
            sizes="(max-width:760px) 100vw, 60vw"
            alt="Gourishankar Bansode in front of red sandstone cliffs"
            preload
          />
        </div>
        <div className="wrap intro">
          <p className="cap">{siteConfig.role}</p>
          <h1>
            Gourishankar
            <br /> Bansode<span>.</span>
          </h1>
          <p className="lede">
            I build software for robot navigation, spacecraft orientation and AI
            systems that people can verify.
          </p>
          <p className="affil">{siteConfig.affiliation}</p>
          <div className="actions">
            <Link prefetch={false} className="primary" href="/projects">
              Explore projects
            </Link>
            <Link prefetch={false} className="secondary" href="/experience">
              Experience
            </Link>
            <Link
              prefetch={false}
              id="resume-pathways-title"
              className="textlink"
              href="/about#resume"
            >
              Resumes
            </Link>
          </div>
        </div>
      </section>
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
