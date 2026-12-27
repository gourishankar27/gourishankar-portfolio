"use client";
import { useRef, useState } from "react";
export type TraceData = {
  title: string;
  source: string;
  unit: string;
  poster: string;
  transcript: string;
  video?: string;
  captions?: string;
  points: [number, number][];
};
export function Trace({ record: r }: { record: TraceData }) {
  const [index, set] = useState(0),
    video = useRef<HTMLVideoElement>(null);
  const end = r.points.at(-1)?.[0];
  if (
    !end ||
    !r.points.length ||
    r.points.some(
      ([t, y], i) =>
        !Number.isFinite(y) ||
        !Number.isFinite(t) ||
        t < 0 ||
        (i && r.points[i - 1][0] >= t),
    ) ||
    (r.video && !r.captions)
  )
    throw Error("Invalid recording");
  const lo = Math.min(...r.points.map((p) => p[1])),
    hi = Math.max(...r.points.map((p) => p[1]));
  const xy = ([t, y]: number[]) => [
    10 + (480 * t) / end,
    140 - (130 * (y - lo)) / (hi - lo || 1),
  ];
  const [x, y] = xy(r.points[index]);
  return (
    <figure>
      <figcaption>
        {r.title} · <a href={r.source}>Recorded data</a>
      </figcaption>
      {r.video && (
        <video
          controls
          preload="none"
          poster={r.poster}
          ref={video}
          src={r.video}
          onTimeUpdate={(e) => {
            const t = e.currentTarget.currentTime;
            set(
              Math.max(
                0,
                r.points.findLastIndex((p) => p[0] <= t),
              ),
            );
          }}
        >
          <track kind="captions" srcLang="en" src={r.captions} default />
        </video>
      )}
      <svg viewBox="0 0 500 150" role="img" aria-label={r.transcript}>
        <polyline
          fill="none"
          stroke="currentColor"
          points={r.points.map((p) => xy(p).join(",")).join(" ")}
        />
        <circle cx={x} cy={y} r="5" fill="var(--a)" />
      </svg>
      <label>
        Recorded sample{" "}
        <input
          type="range"
          min="0"
          max={r.points.length - 1}
          value={index}
          onChange={(e) => {
            const i = e.target.valueAsNumber;
            set(i);
            if (video.current) video.current.currentTime = r.points[i][0];
          }}
        />
      </label>
      <output>
        {r.points[index][0]} s · {r.points[index][1]} {r.unit}
      </output>
      <p>{r.transcript}</p>
    </figure>
  );
}
