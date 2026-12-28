"use client";
import { useState } from "react";
import Link from "next/link";
type Entry = {
  name: string;
  id: string;
  title: string;
  group: string;
  experience: string;
  url: string;
};
export type NodeData = {
  label: string;
  projects: Entry[];
  aliases?: string[];
  related?: string[];
  key?: string;
  experience?: string[];
  articles?: string[];
  category?: string;
};
const points = [
  [43, 44],
  [17, 13],
  [77, 13],
  [17, 72],
  [81, 65],
  [49, 85],
  [49, 19],
  [16, 43],
  [82, 37],
  [47, 65],
  [75, 89],
  [19, 91],
];
import { normalizeTechnology as normalize } from "@/lib/technology";
export function Constellation({
  nodes,
  notes,
}: {
  nodes: NodeData[];
  notes: { title: string; url: string; projects: string[] }[];
}) {
  const [query, search] = useState(""),
    [group, filter] = useState("All"),
    [chosen, select] = useState("ROS 2"),
    [forced, toggle] = useState(false);
  const list = forced || nodes.length > points.length;
  const matches = nodes.filter(
    (n) =>
      [n.label, ...(n.aliases ?? [])].some((k) =>
        normalize(k).includes(normalize(query)),
      ) && n.projects.some((p) => group === "All" || p.group === group),
  );
  const selected = matches.find((n) => n.label === chosen) ?? matches[0];
  const links = selected
    ? nodes.filter(
        (n) =>
          n !== selected &&
          (selected.related?.includes(n.key || n.label) ||
            n.projects.some(
              (p) =>
                (group === "All" || group === p.group) &&
                selected.projects.some((t) => t.id === p.id),
            )),
      )
    : [];
  const active = matches.indexOf(selected);
  return (
    <section
      className="constellation"
      id="connections"
      aria-label="Skill connections"
    >
      <h2>Skills constellation</h2>
      <p>
        Choose a star to see where I used that skill. Lines connect skills used
        on the same project.
      </p>
      <div className="starTools">
        <input
          type="search"
          placeholder="Find a skill"
          aria-label="Find a skill"
          value={query}
          onChange={(e) => search(e.target.value)}
        />
        <select
          aria-label="Skill project category"
          value={group}
          onChange={(e) => filter(e.target.value)}
        >
          {["All", "Robotics", "AI", "Research"].map((g) => (
            <option key={g} value={g}>
              {g === "All" ? "All fields" : g}
            </option>
          ))}
        </select>
        <button className="textlink" onClick={() => toggle(!list)}>
          {list ? "Map view" : "List view"}
        </button>
      </div>
      {selected ? (
        <div className="starLayout">
          <div
            className={list ? "starList" : "starMap"}
            role="group"
            aria-label="Project skills"
          >
            {!list && (
              <svg
                aria-hidden="true"
                viewBox="0 0 100 100"
                preserveAspectRatio="none"
              >
                {[25, 41].map((r) => (
                  <circle
                    key={r}
                    cx="48"
                    cy="49"
                    r={r}
                    stroke="currentColor"
                    opacity=".18"
                    fill="none"
                    strokeWidth=".18"
                    strokeDasharray=".9 1.5"
                  />
                ))}
                {matches.map(
                  (n, i) =>
                    links.includes(n) && (
                      <line
                        key={n.label}
                        stroke="currentColor"
                        strokeWidth=".35"
                        opacity=".66"
                        x1={points[active][0]}
                        y1={points[active][1]}
                        x2={points[i][0]}
                        y2={points[i][1]}
                      />
                    ),
                )}
              </svg>
            )}
            {matches.map((n, i) => (
              <button
                type="button"
                data-linked={links.includes(n)}
                aria-pressed={n === selected}
                key={n.label}
                onClick={() => select(n.label)}
                style={
                  list
                    ? undefined
                    : { left: points[i][0] + "%", top: points[i][1] + "%" }
                }
              >
                {n.label}
              </button>
            ))}
          </div>
          <section aria-live="polite" className="starResult">
            <p className="cap">Project connections</p>
            <h3>{selected.label}</h3>
            {selected.category && <p>{selected.category}</p>}
            {selected.experience?.map((x) => (
              <Link key={x} href={"/experience#" + x}>
                Related experience ·{" "}
                {x === "tata-advanced-systems"
                  ? "Tata Advanced Systems"
                  : x.replaceAll("-", " ")}{" "}
                →{" "}
              </Link>
            ))}
            {selected.projects
              .filter((p) => group === "All" || p.group === group)
              .map((p) => (
                <div key={p.id}>
                  <h4>{p.title}</h4>
                  <p>{p.experience}</p>
                  <Link prefetch={false} href={p.url + "#demo"}>
                    Try demo →
                  </Link>{" "}
                  ·{" "}
                  <Link prefetch={false} href={p.url + "#results"}>
                    Evidence
                  </Link>
                </div>
              ))}
            {links.length > 0 && (
              <p>Connected · {links.map((x) => x.label).join(", ")}</p>
            )}
            {notes
              .filter(
                (a) =>
                  selected.articles?.includes(a.url.split("/").at(-1)!) ||
                  a.projects.some((id) =>
                    selected.projects.some((p) => p.id === id),
                  ),
              )
              .map((a) => (
                <Link key={a.url} href={a.url}>
                  {a.title}
                </Link>
              ))}
          </section>
        </div>
      ) : (
        <p role="status">
          No matching skills.{" "}
          <button
            className="textlink"
            onClick={() => {
              search("");
              filter("All");
            }}
          >
            Clear search
          </button>
        </p>
      )}
    </section>
  );
}
