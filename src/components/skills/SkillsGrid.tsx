"use client";

import { useState } from "react";
import { skillCategories } from "@/approved/skills";
import type { SkillGroup } from "@/types/skills";
import { Chips } from "../UI";
const filters: { id: "all" | SkillGroup; label: string }[] = [
  { id: "all", label: "All Skills" },
  { id: "ai", label: "AI & ML" },
  { id: "robotics", label: "Robotics & Autonomy" },
  { id: "software", label: "Software Engineering" },
  { id: "research", label: "Research & Evaluation" },
];

export function SkillsGrid() {
  const [selected, setSelected] = useState<"all" | SkillGroup>("all");
  const categories = skillCategories.filter(
    (category) => selected === "all" || category.groups?.includes(selected),
  );

  return (
    <>
      <div
        className="options mt-6"
        role="group"
        aria-label="Filter technical skills"
      >
        {filters.map((f) => (
          <button
            key={f.id}
            aria-pressed={selected === f.id}
            onClick={() => setSelected(f.id)}
          >
            {f.label}
          </button>
        ))}
      </div>
      <div className="pair">
        {categories.map((c) => (
          <section className="panel" key={c.id}>
            <h3>{c.name}</h3>
            <p>{c.description}</p>
            <Chips list={c.skills} />
            {c.familiarity?.length ? (
              <p>Familiar with {c.familiarity.join(", ")}</p>
            ) : null}
          </section>
        ))}
      </div>
    </>
  );
}
