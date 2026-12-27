"use client";
import { useState } from "react";
export type Series = {
  id: string;
  name: string;
  project: string;
  x: string;
  y: string;
  unit: string;
  description: string;
  chart: string;
  points: number[][];
};
export function Chart({ data: d }: { data: Series }) {
  const [i, select] = useState(0);
  const p = d.points,
    idx = Math.min(i, p.length - 1);
  const values = (col: number) => p.map((pt) => pt[col]);
  const norm = (n: number, a: number[]) =>
    (n - Math.min(...a)) / (Math.max(...a) - Math.min(...a) || 1);
  const xx = values(0),
    yy = values(1);
  const hist = d.chart === "Histogram",
    bins = Array.from({ length: 10 }, () => 0);
  if (hist)
    for (const v of yy) bins[Math.min(9, Math.floor(norm(v, yy) * 10))]++;
  const xy = p.map(([x, y]) => [
    15 + 490 * norm(x, xx),
    165 - 145 * norm(y, yy),
  ]);
  return (
    <figure>
      <figcaption>
        <b>{d.name}</b> · {d.chart} · {p.length} samples
      </figcaption>
      <p>{d.description}</p>
      <svg
        role="img"
        aria-label={d.name + " · " + d.description}
        viewBox="0 0 520 180"
        width="100%"
        style={{ color: "#9de5d7", background: "#0c1c29", borderRadius: 12 }}
      >
        {hist ? (
          bins.map((v, j) => (
            <rect
              key={j}
              x={16 + 49 * j}
              width="44"
              y={165 - (145 * v) / Math.max(...bins)}
              height={(145 * v) / Math.max(...bins)}
              fill="currentColor"
            />
          ))
        ) : (
          <>
            {d.chart !== "Scatter" && (
              <polyline
                points={xy.map((a) => a.join(",")).join(" ")}
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              />
            )}
            {xy.map(([x, y], j) =>
              d.chart === "Comparison" ? (
                <line
                  key={j}
                  x1={x}
                  x2={x}
                  y1={165}
                  y2={y}
                  stroke="currentColor"
                  strokeWidth={Math.min(12, 360 / p.length)}
                />
              ) : (
                <circle key={j} cx={x} cy={y} r={2} fill="currentColor" />
              ),
            )}
            <circle cx={xy[idx][0]} cy={xy[idx][1]} r={6} fill="#ffbc7b" />
          </>
        )}
      </svg>
      {hist && (
        <p>
          Ten equal bins from {Math.min(...yy)} to {Math.max(...yy)} ·{" "}
          {bins.join(", ")}
        </p>
      )}
      <label>
        Sample {idx + 1} · {d.x} {p[idx][0]} · {d.y} {p[idx][1]} {d.unit}
        <input
          aria-label="Sample"
          type="range"
          min={0}
          max={p.length - 1}
          value={idx}
          onChange={(e) => select(+e.target.value)}
        />
      </label>
    </figure>
  );
}
