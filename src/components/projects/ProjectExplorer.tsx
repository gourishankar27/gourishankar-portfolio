"use client";
import { useSearchParams } from "next/navigation";
import { useRef, useState } from "react";
import { filters, matches, type CardData } from "@/lib/filter";
import { disciplines } from "@/lib/disciplines";
import { Lens } from "../Art";
import { ProjectCard } from "./ProjectCard";
export function ProjectExplorer({ projects }: { projects: CardData[] }) {
  const sp = useSearchParams(),
    f = filters(sp),
    results = projects.filter((p) => matches(p, f));
  const [search, setSearch] = useState(f.q);
  const [urlQuery, setUrlQuery] = useState(f.q);
  if (f.q !== urlQuery) {
    setUrlQuery(f.q);
    setSearch(f.q);
  }
  const input = useRef<HTMLInputElement>(null);
  const choices = (key: "tags" | "tech" | "category") =>
    [...new Set(projects.flatMap((p) => p[key] ?? []))].sort();
  function update(key?: string, value?: string) {
    const url = new URL(location.href);
    if (key) {
      if (value) url.searchParams.set(key, value);
      else url.searchParams.delete(key);
    } else {
      url.search = "";
      input.current?.focus();
    }
    if (key === "q" && f.q) history.replaceState(null, "", url);
    else history.pushState(null, "", url);
  }
  const active =
    f.trials ||
    f.discipline ||
    f.tags.length ||
    f.tech ||
    f.q ||
    f.featured ||
    f.category !== "All";
  return (
    <>
      <div className="filters">
        <div className="categories" role="group" aria-label="Filter projects">
          {["All", "Robotics", "AI", "Research"].map((c) => (
            <button
              key={c}
              aria-pressed={f.category === c}
              onClick={() => update("category", c === "All" ? "" : c)}
            >
              {c}
            </button>
          ))}
        </div>
        <button
          type="button"
          className="trialFilter"
          aria-pressed={f.trials}
          onClick={() => update("evidence", f.trials ? "" : "hardware-trials")}
        >
          Hardware trials
        </button>
        <select
          className="discipline"
          aria-label="Discipline"
          value={f.discipline}
          onChange={(e) => update("discipline", e.target.value)}
        >
          <option value="">All disciplines</option>
          {Object.entries(disciplines).map(([key, item]) => (
            <option key={key} value={key}>
              {item.label}
            </option>
          ))}
        </select>
        <details className="advanced">
          <summary>
            Filters{f.tech || f.tags.length || f.featured ? " •" : ""}
          </summary>
          <div className="panel">
            <label>
              Technology
              <select
                value={f.tech}
                onChange={(e) => update("tech", e.target.value)}
              >
                <option value="">All technologies</option>
                {choices("tech").map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
            </label>
            <label>
              Category
              <select
                value={f.category}
                onChange={(e) => update("category", e.target.value)}
              >
                {["All", "AI", "Research", ...choices("category")].map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
            </label>
            <label>
              <input
                type="checkbox"
                checked={f.featured}
                onChange={(e) =>
                  update("featured", e.target.checked ? "1" : "")
                }
              />{" "}
              Featured only
            </label>
            <fieldset>
              <legend>Match any tag</legend>
              <div className="options">
                {choices("tags").map((tag) => (
                  <button
                    key={tag}
                    aria-pressed={f.tags.includes(tag)}
                    onClick={() =>
                      update(
                        "tags",
                        (f.tags.includes(tag)
                          ? f.tags.filter((x) => x !== tag)
                          : [...f.tags, tag]
                        ).join(","),
                      )
                    }
                  >
                    {tag}
                  </button>
                ))}
              </div>
            </fieldset>
            <button
              className="textlink"
              onClick={(e) =>
                e.currentTarget.closest("details")?.removeAttribute("open")
              }
            >
              Done
            </button>
          </div>
        </details>
        <label className="searchBox">
          <Lens />
          <input
            ref={input}
            type="search"
            id="filter"
            value={search}
            placeholder="Search projects"
            aria-label="Search projects or skills"
            onChange={(e) => {
              setSearch(e.target.value);
              update("q", e.target.value);
            }}
          />
        </label>
      </div>
      <div className={active ? "selection" : "sr"} role="status">
        {results.length
          ? results.length + (results.length === 1 ? " project" : " projects")
          : "No matching projects."}{" "}
        {[
          f.category === "All" ? "" : f.category,
          f.trials ? "Hardware trials" : "",
          f.tech,
          ...f.tags,
          f.featured ? "Featured only" : "",
        ]
          .filter(Boolean)
          .join(" · ")}{" "}
        {active && (
          <button className="textlink" onClick={() => update()}>
            Clear filters
          </button>
        )}
      </div>
      <div className="cards">
        {results.map((p, index) => (
          <ProjectCard key={p.id} id={p.id} eager={index < 3} />
        ))}
      </div>
    </>
  );
}
