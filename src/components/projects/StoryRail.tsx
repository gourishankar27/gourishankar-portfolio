"use client";
import { useEffect, useState } from "react";
import Image from "next/image";
import type { ProjectMedia } from "@/types/project";
import type { Model } from "@/labs/models";
const figures: Record<Model, Record<string, string>> = {
  sphere: {
    approach: "approach-overview",
    "measurement-model": "measurement-model",
    evaluation: "method-details",
    results: "speed-aware-results",
    engineering: "baseline-results",
  },
  arm: {
    architecture: "architecture-current",
    model: "ee-rollout",
    execution: "rviz-contact",
    contact: "gazebo-contact",
    identification: "phase45-stop-comparison",
    controllability: "phase6a1-lateral-confirmation",
    results: "phase6a1-lateral-confirmation",
  },
  city: {
    architecture: "architecture",
    kinematics: "mecanum",
    navigation: "architecture",
  },
  memory: {
    architecture: "architecture",
    "retrieval-memory": "architecture",
    privacy: "architecture",
  },
  drone: {
    problem: "hardware-setup",
    "system-overview": "system-diagram",
    "vision-control": "control-state-machine",
    results: "results-summary",
  },
  goalie: {
    hardware: "hardware-architecture",
    perception: "yolo-detection-pipeline",
    "prediction-control": "trajectory-modeling",
    results: "prototype-results-slide",
  },
  forecast: {
    modeling: "architecture",
    "regime-aware-attention": "regime-gates",
    results: "feature-weights",
  },
  rfq: {
    architecture: "architecture-procurement",
    catalog: "catalog-review",
    evaluation: "research-coverage",
    results: "phase32-evaluation",
    "product-scope": "workflow",
  },
};
type Chapter = { id: string; title: string };
export function StoryRail({
  model,
  sections,
  media,
}: {
  model: Model;
  sections: Chapter[];
  media: ProjectMedia[];
}) {
  const [active, set] = useState("case-study");
  useEffect(() => {
    if (!window.IntersectionObserver) return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) set(e.target.id);
      },
      { rootMargin: "-12% 0px -60% 0px" },
    );
    for (const section of document.querySelectorAll(".chapters>section"))
      observer.observe(section);
    return () => observer.disconnect();
  }, []);
  const name = figures[model][active];
  const pic =
    media.find((m) => name && m.src.includes("/" + name + ".")) ?? media[0];
  return (
    <aside className="rail">
      <nav aria-label="In this case study">
        <a className="textlink" href="#demo">
          ↑ Interactive demo
        </a>
        <details>
          <summary>On this page</summary>
          {sections.map((x) => (
            <a
              key={x.id}
              href={"#" + x.id}
              aria-current={active === x.id ? "location" : undefined}
            >
              {x.title}
            </a>
          ))}
        </details>
      </nav>
      {pic && (
        <figure>
          <a href={pic.src}>
            <Image
              key={pic.src}
              width={640}
              height={360}
              src={pic.src}
              alt={pic.alt ?? "Project illustration"}
              sizes="330px"
            />
          </a>
          <figcaption>{pic.caption}</figcaption>
        </figure>
      )}
    </aside>
  );
}
