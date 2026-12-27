/* eslint-disable @next/next/no-img-element -- Studio serves pre-sized private thumbnails. */
import { useState } from "react";
import { type View, size } from "./api";
import { label } from "../model";
export function Library({ view }: { view: View }) {
  const [q, search] = useState(""),
    [category, filter] = useState("");
  const docs = view.docs.filter((d) => d.kind === "media"),
    items = docs.filter(
      (d) =>
        (!category || d.data.category === category) &&
        [d.id, d.data.caption, d.data.name, d.data.alt, d.data.path]
          .join(" ")
          .toLowerCase()
          .includes(q.toLowerCase()),
    );
  return (
    <>
      <div className="between">
        <h1>Media library</h1>
        <a className="btn primary" href="#media/new">
          Upload privately
        </a>
      </div>
      <div className="actions">
        <input
          style={{ flex: 2 }}
          aria-label="Search files"
          placeholder="Search names, alt text and captions…"
          value={q}
          onChange={(e) => search(e.target.value)}
        />
        <select
          style={{ flex: 1 }}
          aria-label="Filter files"
          value={category}
          onChange={(e) => filter(e.target.value)}
        >
          <option value="">All categories</option>
          {[...new Set(docs.map((d) => String(d.data.category)))].map((k) => (
            <option key={k}>{k}</option>
          ))}
        </select>
      </div>
      <p>
        {items.length} files · Open a file to inspect references, versions and
        rights.
      </p>
      <div className="library">
        {items.map((d) => (
          <a href={"#media/" + d.id} className="card" key={d.id}>
            {["jpg", "jpeg", "webp", "png", "svg"].includes(
              String(d.data.format),
            ) ? (
              <img
                loading="lazy"
                src={"/api/thumb/" + d.id}
                alt={String(d.data.alt)}
              />
            ) : (
              <div>{String(d.data.format).toUpperCase()}</div>
            )}
            <strong>{label(d)}</strong>
            <small>
              {size(Number(d.data.bytes))} · {d.state} ·{" "}
              {view.edges.filter((e) => e.target === d.key).length} uses
            </small>
          </a>
        ))}
      </div>
    </>
  );
}
