import Image from "next/image";
import Link from "next/link";
import { siteConfig, absoluteUrl } from "@/lib/seo";
import { meta } from "@/lib/meta";
import { Heading, Schema, Chips } from "@/components/UI";
import { resumes, getResume, resumeSelectionHref } from "@/data/resumes";
import { demoFor } from "@/labs/catalog";
export const metadata = meta(
  "/about",
  "About & Resumes",
  "Meet Gourishankar Bansode, Robotics & AI Software Engineer. View or download the AI engineering and robotics resumes.",
  "profile",
);
export default async function About({
  searchParams,
}: {
  searchParams: Promise<{ resume?: string | string[] }>;
}) {
  const selected = getResume((await searchParams).resume);
  return (
    <div className="wrap reading">
      <Schema
        value={{
          "@type": "ProfilePage",
          url: absoluteUrl("/about"),
          mainEntity: {
            "@type": "Person",
            "@id": absoluteUrl("/#person"),
            name: siteConfig.name,
            jobTitle: siteConfig.role,
            affiliation: {
              "@type": "Organization",
              name: "Arizona State University",
            },
          },
        }}
      />
      <Heading eyebrow={siteConfig.name} title="About & Resumes" />
      <div className="profile">
        <Image
          src="/images/avatar.jpg"
          width={1444}
          height={1383}
          sizes="280px"
          loading="eager"
          alt={siteConfig.name}
        />
        <div id="bio">
          <h2>From software to robotics</h2>
          <p>
            I started in computer vision and software engineering in India. At
            Tata Advanced Systems, I led a team working on telemetry and
            automation. I moved to Arizona to study robotics and autonomous
            systems at ASU.
          </p>

          <div>
            <p>
              I&apos;m a software engineer working at the intersection of
              robotics, artificial intelligence, and reliable software systems.
            </p>
            <p>
              What interests me most is understanding a complete system: how its
              components interact, where it can fail, and what the measurements
              actually tell us. I enjoy turning research ideas into working
              implementations and improving them through careful evaluation.
            </p>
          </div>
        </div>
      </div>
      <section id="resume">
        <h2>Choose a resume</h2>
        <div className="pair">
          {resumes.map((r) => (
            <article
              key={r.id}
              id={"r-" + r.id}
              className={"panel" + (r.id === selected.id ? " chosen" : "")}
            >
              <h3>
                <Link
                  prefetch={false}
                  className="textlink"
                  aria-current={selected.id === r.id ? "true" : undefined}
                  href={resumeSelectionHref(r.id)}
                >
                  {r.tabLabel}
                </Link>
              </h3>
              <p>{r.description}</p>
              <a
                className="primary"
                href={r.pdfPath}
                download={r.downloadFilename}
              >
                Download {r.id === "ai" ? "AI" : "Robotics"} PDF
              </a>
              <Link
                prefetch={false}
                aria-label={
                  (selected.id === r.id ? "Selected " : "Select ") + r.tabLabel
                }
                className="textlink ml-3"
                href={resumeSelectionHref(r.id)}
              >
                {selected.id === r.id ? "Selected" : "Select"}
              </Link>
            </article>
          ))}
        </div>
        <section className="story">
          <h3>{selected.title}</h3>
          <p>{selected.specialization}</p>
          <Chips list={selected.technologies} />
          <div className="links">
            {selected.relatedProjectIds.map((id) => (
              <Link
                prefetch={false}
                className="textlink"
                href={"/projects/" + id}
                key={id}
              >
                {demoFor(id).title}
              </Link>
            ))}
          </div>
          <a
            className="textlink"
            target="_blank"
            rel="noopener noreferrer"
            href={selected.pdfPath}
          >
            View {selected.title} PDF ↗
          </a>
          <details className="record" key={selected.id}>
            <summary>Preview PDF</summary>
            <object
              className="preview"
              aria-label={selected.title}
              data={selected.pdfPath}
              type="application/pdf"
            >
              <a className="textlink" href={selected.pdfPath}>
                Open the PDF
              </a>
            </object>
          </details>
        </section>
      </section>
      <section id="engineering-journey" className="story">
        <h2>My Engineering Journey</h2>
        <div>
          <p>
            I started my professional career at Tata Advanced Systems, where I
            spent more than two years developing software for mission-critical
            systems. My work included C++ and Python backend services, telemetry
            and diagnostics, data pipelines, automation, and leading a team of
            six engineers. That experience taught me the importance of building
            software that remains dependable beyond the initial prototype.
          </p>
          <p>
            My graduate studies in Robotics and Autonomous Systems at Arizona
            State University, from August 2024 to May 2026, gave me the
            opportunity to explore how software interacts with the physical
            world through perception, state estimation, motion planning, and
            control.
          </p>
        </div>
      </section>
      <section id="ai-engineering" className="story">
        <h2>AI Engineering</h2>
        <div>
          <p>
            Alongside my robotics work, I build AI applications that go beyond a
            single model call. Through OwnerPilot and Adaptive Digital
            Assistant, I&apos;ve worked on self-hosted LLMs, retrieval systems,
            document processing, tool-using agents, persistent memory, and
            full-stack applications. Review, evidence, and recovery are part of
            the application design.
          </p>
        </div>
        <p>
          <Link
            prefetch={false}
            href="/projects/ownerpilot-ai-operating-copilot"
          >
            OwnerPilot
          </Link>
          <span aria-hidden="true"> · </span>
          <Link prefetch={false} href="/projects/adaptive-digital-assistant">
            Adaptive Digital Assistant
          </Link>
        </p>
      </section>
      <section id="robotics" className="story">
        <h2>Robotics &amp; Autonomous Systems</h2>
        <div>
          <p>
            My robotics work connects perception and state estimation with
            planning, control, simulation, and hardware interfaces. I&apos;ve
            developed ROS 2 navigation and mecanum-drive software, and
            integrated RGB-D perception, MoveIt planning, and differentiable
            models for manipulation experiments in simulation. I keep
            implementation, simulation evidence, and physical validation
            distinct.
          </p>
        </div>
        <p>
          <Link prefetch={false} href="/projects/vision-guided-diff-physics">
            Robotic Manipulation
          </Link>
          <span aria-hidden="true"> · </span>
          <Link prefetch={false} href="/projects/mission-x-citycar">
            Mission-X CityCar
          </Link>
        </p>
      </section>
      <section id="research" className="story">
        <h2>Research</h2>
        <div>
          <p>
            I work as a Research Assistant at Arizona State University under
            Prof. Dr. Suren Jayasuriya on a NASA project with Alphacore Inc. My
            research focuses on event-based spacecraft star tracking and
            attitude estimation, combining algorithm development with
            reproducible experimental evaluation.
          </p>
          <p>
            The work includes speed- and brightness-aware centroid correction,
            measurement uncertainty, and weighted Wahba estimation. A
            representative 3.0-second sequence contains approximately 8.7
            million events across 372 batches. That result demonstrates pipeline
            integration and runtime feasibility; broader accuracy improvements
            need their own trusted-reference evaluation.
          </p>
        </div>
        <Link prefetch={false} href="/projects/event-based-star-tracking">
          Explore the research case study →
        </Link>
      </section>
      <section id="engineering-philosophy" className="story">
        <h2>Engineering Philosophy</h2>
        <div>
          <p>
            I prefer building complete, integrated systems and understanding how
            individual parts affect the outcome. I use meaningful metrics, test
            failure conditions, and keep experiments reproducible so another
            person can inspect the reasoning. Useful software should be
            understandable and maintainable, with evidence guiding the next
            engineering decision.
          </p>
        </div>
      </section>
      <section id="contact" className="story">
        <h2>Get in touch</h2>
        <p>
          {siteConfig.location}. I’m open to AI engineering, robotics software
          engineering, applied machine learning, autonomous systems, and
          relevant research opportunities.
        </p>
        <div className="links">
          <a className="textlink" href={"mailto:" + siteConfig.email}>
            {siteConfig.email}
          </a>
          <a className="textlink" href={siteConfig.socials.github}>
            GitHub
          </a>
          <a className="textlink" href={siteConfig.socials.linkedin}>
            LinkedIn
          </a>
        </div>
      </section>
    </div>
  );
}
