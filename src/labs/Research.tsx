"use client";
import { useEffect, useState } from "react";
import { observation } from "./optics";
import { measurements } from "@/snapshot/extensions.json";
const latency = ["latency-base", "latency-corrected"].map(
  (id) => measurements.find((m) => m.id === id)?.value,
);
const stages = [
  [
    "Problem",
    "Which way is the spacecraft facing?",
    "One identified star gives a direction, but the spacecraft can still rotate about that line. Two nonparallel known directions can constrain the rotation. A catalog supplies reference directions on a celestial sphere.",
  ],
  [
    "Sensor",
    "Cut a window into the sky",
    "In a pinhole camera frame, Z points forward. For Z > 0, a ray meets the sensor plane at (fX/Z, fY/Z). The frustum clips rays outside the detector. The lab’s percentage window uses a simpler orthographic projection so you can compare its footprint directly on the hemisphere.",
  ],
  [
    "Observations",
    "Follow a moving point",
    "An event camera reports threshold crossings in log brightness at individual pixels. A moving star can leave a trail of events. The diagram samples one synthetic central ray every 5 ms for 40 ms at 30°/s with a 240 px focal length. These samples illustrate geometry, without modeling a camera’s trigger circuit.",
  ],
  [
    "Error",
    "The center can lag behind",
    "The mean of nine equally weighted positions lies behind the current point. Increasing angular speed lengthens the trail. Spread describes this example’s locations, not the uncertainty of a calibrated attitude estimate.",
  ],
  [
    "Contribution",
    "Correct the center and weight the rays",
    "I estimated velocity between batches, shifted the measured center along the motion direction and used event support as a brightness proxy. The prototype gives less weight to fast or weak clusters. Weighted Wahba selects the rotation R that minimizes Σ wᵢ ‖bᵢ − Rrᵢ‖² for measured rays b and reference rays r.",
  ],
  [
    "Results",
    "Compare the same three seconds",
    `Baseline and speed-aware processing each saw about 8.7 million events in 372 batches, averaging 38.3 centroids per batch. Mean latency changed from ${latency[0]} to ${latency[1]} ms, peak latency from 124.49 to 118.39 ms and overruns from 50 to 49. One track without trusted attitude ground truth cannot establish an accuracy gain.`,
  ],
  [
    "Laboratory",
    "Find a wider field",
    "Return to the lab. Rotate the sky and widen the frame. Compare the projected points, then change angular speed to see a separate one-ray measurement. Your manual settings persist as you read.",
  ],
];
const mint = "#8ce8df",
  amber = "#ffbf83";
function Plate({ step }: { step: number }) {
  const { center, trail } = observation(30);
  return (
    <svg
      viewBox="0 0 500 320"
      role="img"
      aria-label={stages[step][1] + ". " + stages[step][2]}
    >
      <g stroke="#416378" fill="none">
        {[60, 110, 160, 210, 260].map((y) => (
          <path key={y} d={"M28 " + y + "H472"} opacity=".3" />
        ))}
      </g>
      {step === 0 || step === 6 ? (
        <g transform="translate(250 154)">
          {[1, 0.72, 0.35].map((r) => (
            <ellipse
              key={r}
              rx={118 * r}
              ry={118}
              stroke="#47889b"
              fill="none"
            />
          ))}
          <ellipse rx="118" ry="36" fill="none" stroke="#47889b" />
          {Array.from({ length: 108 }, (_, i) => (
            <circle
              key={i}
              cx={(Math.cos(i * 2.4) * Math.sqrt(i) * 11).toFixed(2)}
              cy={(Math.sin(i * 2.4) * Math.sqrt(i) * 11).toFixed(2)}
              r={i % 9 === 0 ? 2.5 : 1.3}
              fill={i % 9 === 0 ? mint : "#c4e4ff"}
            />
          ))}
          <path d="M0 0L-85 -58M0 0L66 -45" stroke={mint} strokeWidth="2" />
          <rect
            width="110"
            height="68"
            x="-55"
            y="-34"
            stroke={amber}
            fill="none"
          />
        </g>
      ) : step === 1 ? (
        <g>
          <path d="M68 160L428 34V286Z" fill="#132d3c" stroke={mint} />
          <path
            d="M68 160H454M68 160V55"
            stroke="#b8cee2"
            strokeDasharray="5 5"
          />
          <path d="M68 160L433 90" stroke={amber} strokeWidth="2" />
          <path d="M225 105V215" stroke={mint} strokeWidth="4" />
          <circle cx="225" cy="130" r="6" fill={amber} />
          <circle cx="433" cy="90" r="5" fill={amber} />
          <g fill="white" fontSize="16">
            <text x="50" y="52">
              +X
            </text>
            <text x="450" y="151">
              +Z
            </text>
            <text x="179" y="246">
              Image plane
            </text>
            <text x="373" y="74">
              Star
            </text>
          </g>
        </g>
      ) : step === 5 ? (
        <g>
          {latency.map((v, i) => (
            <g key={i} transform={"translate(44 " + (75 + i * 100) + ")"}>
              <text fill="white" fontSize="18">
                {i ? "Speed-aware" : "Baseline"} · {v} ms
              </text>
              <rect
                y="16"
                width={(v ?? 0) * 45}
                height="28"
                fill={i ? mint : amber}
                rx="3"
              />
            </g>
          ))}
        </g>
      ) : (
        <g>
          <path d="M70 160H435" stroke="#97bbcd" />
          {trail.map((x, i) => (
            <circle
              key={i}
              cx={425 + x * 68}
              cy="160"
              r={4 + i * 0.55}
              opacity={0.4 + 0.075 * i}
              fill={mint}
            />
          ))}
          <text x="66" y="206" fill="white">
            −40 ms
          </text>
          <text x="385" y="206" fill="white">
            Now
          </text>
          {step >= 3 && (
            <g transform={"translate(" + (425 + center * 68) + " 0)"}>
              <path d="M0 82V240" stroke={amber} strokeDasharray="5 5" />
              <text textAnchor="middle" y="68" fill={amber}>
                Mean · {center.toFixed(2)} px
              </text>
              {step === 4 && (
                <path
                  d="M0 120H167L155 112M167 120L155 128"
                  stroke={mint}
                  fill="none"
                  strokeWidth="3"
                />
              )}
            </g>
          )}
        </g>
      )}
      <text x="250" y="304" textAnchor="middle" fill={mint} fontSize="15">
        {step === 5
          ? "Recorded run · mean batch latency"
          : step === 1
            ? "Pinhole frustum · side view"
            : step === 0 || step === 6
              ? "Illustrative sky · catalog directions"
              : "Synthetic observations · 30°/s"}
      </text>
    </svg>
  );
}
export function Research() {
  const [step, set] = useState(0);
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const e of entries)
          if (e.isIntersecting)
            set(Number(e.target.getAttribute("data-index")));
      },
      { rootMargin: "-42% 0px -32% 0px" },
    );
    document
      .querySelectorAll(".sequence [data-index]")
      .forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, []);
  return (
    <section id="research-story" className="story">
      <div className="cap">ASU · NASA research with Alphacore</div>
      <h2>From starlight to attitude</h2>
      <p>
        <a href="#demo">Explore manually ↑</a> ·{" "}
        <a href="#case-study">Skip to case study ↓</a>
      </p>
      <div className="sequence">
        <aside aria-label="Research illustration">
          <div className="plate">
            <Plate key={step} step={step} />
          </div>
          <nav aria-label="Research chapters">
            {stages.map(([name], i) => (
              <a
                key={name}
                aria-current={step === i ? "step" : undefined}
                aria-label={"Chapter " + (i + 1) + " " + name}
                href={"#sky-" + (i + 1)}
                onClick={() => set(i)}
              >
                {i + 1}
              </a>
            ))}
          </nav>
        </aside>
        <div>
          {stages.map(([title, heading, text], i) => (
            <section id={"sky-" + (i + 1)} data-index={i} key={title}>
              <div className="cap">
                0{i + 1} / {title}
              </div>
              <h3>{heading}</h3>
              <p>{text}</p>
              {i === 4 && (
                <a className="textlink" href="#measurement-model">
                  Measurement model ↓
                </a>
              )}
              {i === 5 && (
                <a
                  className="textlink"
                  href="/projects/event-based-star-tracking/final-report.pdf"
                >
                  Open research report ↗
                </a>
              )}
              {i === 6 && (
                <a className="primary" href="#demo">
                  Try it yourself ↑
                </a>
              )}
            </section>
          ))}
        </div>
      </div>
    </section>
  );
}
