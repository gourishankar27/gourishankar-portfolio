import { useState, type CSSProperties } from "react";
import { ArrowUpRight, RefreshCw } from "lucide-react";
import type { Doc } from "../model";
import { route } from "../model";
export function Preview({ d, port }: { d: Doc; port: number }) {
  const [mode, choose] = useState("draft"),
    [width, resize] = useState(1024),
    [tick, bump] = useState(0),
    [path, set] = useState("");
  const url = (v: string) => {
    const u = new URL(
      path || route(d),
      "http://" + location.hostname + ":" + port,
    );
    u.searchParams.set("version", v);
    u.searchParams.set("selected", d.key);
    return u.href;
  };
  return (
    <div className="card previewbox">
      <div className="between">
        <h2>Live preview</h2>
        <div className="actions">
          <button title="Refresh preview" onClick={() => bump((x) => x + 1)}>
            <RefreshCw />
          </button>
          <a
            className="btn"
            aria-label="Full screen preview"
            href={url(mode === "approved" ? "approved" : "draft")}
            target="_blank"
            rel="noreferrer"
          >
            <ArrowUpRight />
          </a>
        </div>
      </div>
      <div className="actions">
        <select
          aria-label="Version"
          value={mode}
          onChange={(e) => choose(e.target.value)}
        >
          <option value="draft">Draft</option>
          <option value="approved">Approved</option>
          <option value="compare">Compare</option>
        </select>
        <select
          aria-label="Viewport"
          value={width}
          onChange={(e) => resize(+e.target.value)}
        >
          {[390, 768, 1024, 1440].map((x, i) => (
            <option key={x} value={x}>
              {["Mobile", "Tablet", "Laptop", "Desktop"][i]} · {x}
            </option>
          ))}
        </select>
        <select
          aria-label="Preview page"
          value={path}
          onChange={(e) => set(e.target.value)}
        >
          <option value="">Current page</option>
          {[
            "/",
            "/about",
            "/projects",
            "/experience",
            "/education-skills",
            "/achievements",
            "/publications",
            "/journal",
          ].map((x) => (
            <option key={x}>{x}</option>
          ))}
        </select>
      </div>
      <div className="actions">
        <input
          type="range"
          min={320}
          max={1920}
          aria-label="Preview width"
          value={width}
          onChange={(e) => resize(+e.target.value)}
        />
        <small>{width}px</small>
      </div>
      <div className={mode === "compare" ? "pair" : ""}>
        {(mode === "compare" ? ["approved", "draft"] : [mode]).map((v) => (
          <div key={v}>
            <small>
              {v === "approved" ? "Approved version" : "Current draft"} ·{" "}
              {width}px
            </small>
            <div
              tabIndex={0}
              role="region"
              aria-label={v + " page preview"}
              className="frame"
              style={{ "--width": width } as CSSProperties}
            >
              <iframe
                key={d.rev + ":" + tick}
                title={"Portfolio " + v}
                width={width}
                height={1300}
                src={url(v)}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
