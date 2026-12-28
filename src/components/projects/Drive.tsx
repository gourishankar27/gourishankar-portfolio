"use client";
import { useEffect, useState } from "react";
import {
  type Example,
  type Command,
  type Mode,
  type DriveCopy,
  defaultDrive,
  lesson,
  examples,
  names,
  inverse,
  commandFrom,
  exampleLink,
} from "@/lib/mecanum";
import { CopyStep } from "./story";
import Chassis from "./Chassis";
import "./drive.css";

const fmt = (v: number, d = 2) =>
  (Math.abs(v) < 1e-8 ? "" : v > 0 ? "+" : "−") + Math.abs(v).toFixed(d);
function Arrow({
  x,
  y,
  ghost = false,
}: {
  x: number;
  y: number;
  ghost?: boolean;
}) {
  const dx = -324 * y,
    dy = -324 * x,
    n = Math.hypot(dx, dy);
  if (!n) return null;
  const scale = Math.min(1, n / 35),
    s = ghost ? 1 : 1 - (16 * scale) / n;
  const line = "M300 200L" + (300 + dx * s) + " " + (200 + dy * s);
  const transform =
    "translate(" +
    (300 + dx) +
    " " +
    (200 + dy) +
    ") rotate(" +
    (Math.atan2(dy, dx) * 180) / Math.PI +
    ") scale(" +
    scale +
    ")";
  return ghost ? (
    <g stroke="#90c4ff" strokeWidth="4" strokeLinecap="round" fill="none">
      <path d={line} strokeDasharray="6 8" />
      <path d="M0 0L-13 -8M0 0L-13 8" transform={transform} />
    </g>
  ) : (
    <g fill="#70ebcc">
      <path d={line} stroke="#091826" strokeWidth="12" strokeLinecap="round" />
      <path d={line} stroke="#70ebcc" strokeWidth="6" strokeLinecap="round" />
      <path d="M0 0L-20 -10L-16 0L-20 10Z" transform={transform} />
    </g>
  );
}
function Yaw({ w }: { w: number }) {
  const deg = -Math.sign(w) * (32 + Math.abs(w) * 108),
    t = (deg * Math.PI) / 180,
    end = 300 + 70 * Math.cos(t) + " " + (200 + 70 * Math.sin(t));
  return (
    <>
      {w !== 0 && (
        <g
          fill="none"
          stroke="#70ebcc"
          strokeWidth="5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d={"M370 200A70 70 0 0 " + (w > 0 ? 0 : 1) + " " + end} />
          <path
            d="M-12 -8L0 0L-12 8"
            transform={
              "translate(" +
              end +
              ") rotate(" +
              (deg + (w > 0 ? -90 : 90)) +
              ")"
            }
          />
        </g>
      )}
      <text
        x="300"
        y="385"
        textAnchor="middle"
        fontFamily="Consolas,monospace"
        fontSize="16"
        fill="#b2cce2"
      >
        {w
          ? (w > 0 ? "Counterclockwise" : "Clockwise") +
            " · " +
            fmt(w) +
            " rad/s"
          : "No yaw"}
      </text>
    </>
  );
}
const wheels = ["Front left", "Front right", "Rear left", "Rear right"];
function Wheel({ i, v }: { i: number; v: number }) {
  const side = i % 2 ? 1 : -1,
    y = i < 2 ? 94 : 306,
    c = v > 0 ? "#70ebcc" : v < 0 ? "#ffbd84" : "#ccdaeb",
    s = Math.sign(v);
  return (
    <g className="ink">
      <g transform={"translate(" + (300 + 74 * side) + " " + y + ")"}>
        <use
          href="#mx-wheel"
          transform={i === 1 || i === 2 ? "scale(-1 1)" : undefined}
        />
        <path
          stroke={c}
          d={
            s
              ? "M-8 " +
                -15 * s +
                "L0 " +
                -24 * s +
                "L8 " +
                -15 * s +
                " M-8 " +
                -3 * s +
                "L0 " +
                -12 * s +
                "L8 " +
                -3 * s
              : "M-7 0H7"
          }
          fill="none"
          strokeWidth="4.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
      <g transform={"translate(" + (300 + 216 * side) + " " + y + ")"}>
        <path
          d={"M" + -69 * side + " 0h" + -41 * side}
          stroke="#7496b3"
          strokeWidth="1.5"
          strokeDasharray="3 4"
        />
        <circle cx={-110 * side} r="3" fill="#789bb7" />
        <text className="wheel-name" textAnchor="middle" y="-17">
          {(i < 2 ? "Front " : "Rear ") + (side < 0 ? "L" : "R")}
        </text>
        <text className="omega" y="11" textAnchor="middle" fill={c}>
          {fmt(v).replace(/0$/, "")}
        </text>
        <rect x="-50" y="24" width="100" height="5" rx="2.5" fill="#243d53" />
        <rect
          x={Math.min(0, v * 2)}
          y="24"
          width={Math.abs(v) * 2}
          height="5"
          rx="2.5"
          fill={c}
        />
        <path d="M0 21v11" stroke="#bed3e5" strokeWidth="1.6" />
      </g>
    </g>
  );
}
const inputs = [
  ["Forward", "vₓ"],
  ["Left strafe", "vᵧ"],
  ["Yaw rate", "ω"],
];
function body([x, y, w]: Command) {
  return fmt(x) + " fwd · " + fmt(y) + " left · " + fmt(w) + " yaw";
}
export default function Drive({ copy = defaultDrive }: { copy?: DriveCopy }) {
  const [command, set] = useState<ReturnType<typeof commandFrom> | null>(null);
  const { values, mode } = command ?? commandFrom("");
  useEffect(() => {
    const read = () => set(commandFrom(location.search));
    queueMicrotask(read);
    addEventListener("popstate", read);
    return () => removeEventListener("popstate", read);
  }, []);
  const [x, y, w] = values,
    follow = mode === "follower",
    { speeds, applied } = inverse(values, mode),
    ghost = applied[1] !== y;
  const example = names.find((k) =>
    examples[k].every((v, i) => v === values[i]),
  );
  function change(next: Command, drive: Mode) {
    set({ values: next, mode: drive });
    const match = names.find((k) => examples[k].every((v, i) => v === next[i]));
    const url = new URL(
      match
        ? exampleLink(match, drive)
        : "/projects/mission-x-citycar#kinematics",
      location.origin,
    );
    for (const k of ["exp", "version", "selected"]) {
      const v = new URLSearchParams(location.search).get(k);
      if (v) url.searchParams.set(k, v);
    }
    if (url.href !== location.href) history.pushState(null, "", url);
  }
  const [title, reason] = lesson(x, y, w, follow);
  const summary =
    (follow ? "Route follower. " : "Manual drive. ") +
    title +
    " Applied forward " +
    fmt(x) +
    " m/s, left " +
    fmt(applied[1]) +
    " m/s, yaw " +
    fmt(w) +
    " rad/s. Wheel speeds in radians per second. " +
    speeds.map((v, i) => wheels[i] + " " + fmt(v)).join(", ") +
    ".";
  return (
    <div className="drive">
      <h3>{copy.question}</h3>
      <p>{copy.explanation}</p>
      <noscript>
        Initial left strafe shown. Compare the examples and equations below
        without scripts.
      </noscript>
      <div className="driveGrid">
        <section className="stage" aria-label="Wheel speeds">
          <div className="topline">
            <h4>Wheel speeds</h4>
            <span className="unit">rad/s · top view</span>
          </div>
          <svg
            className="board"
            viewBox="0 0 600 400"
            role="img"
            aria-labelledby="mx-title mx-desc"
          >
            <title id="mx-title">Top view of four Mecanum wheels</title>
            <desc id="mx-desc">{summary}</desc>
            <Chassis />
            {speeds.map((v, i) => (
              <Wheel key={wheels[i]} i={i} v={v} />
            ))}
            {ghost && <Arrow x={x} y={y} ghost />}
            <Arrow x={x} y={applied[1]} />
            <Yaw w={w} />
            <circle
              cx="300"
              cy="200"
              r="8"
              fill="#70ebcc"
              stroke="#0b2331"
              strokeWidth="3"
            />
          </svg>
          <div className="keys" aria-hidden>
            <span>
              <i />
              Positive wheel
            </span>
            <span>
              <i className="negative" />
              Negative wheel
            </span>
            {ghost && (
              <span>
                <i className="ghost" />
                Requested
              </span>
            )}
          </div>
          <div className="overview">
            <b>Requested</b>
            <span>{body(values)}</span>
            <b>Applied</b>
            <span data-applied>{body(applied)}</span>
          </div>
        </section>
        <section className="driveControls" aria-label="Drive command">
          <div className="row">
            <h4>Drive command</h4>
            <button
              className="reset"
              disabled={!command}
              onClick={() => change(examples.left, "manual")}
            >
              ↺ Reset
            </button>
          </div>
          <fieldset disabled={!command}>
            <legend className="sr">Control mode</legend>
            <div className="tabs">
              {(["manual", "follower"] as const).map((m) => (
                <label key={m}>
                  <input
                    type="radio"
                    name="drive-mode"
                    value={m}
                    checked={mode === m}
                    onChange={() => change(values, m)}
                  />
                  <span>
                    {m === "manual" ? "Manual drive" : "Route follower"}
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
          <div className="presets" role="group" aria-label="Example commands">
            {names.map((k) => (
              <button
                key={k}
                disabled={!command}
                aria-pressed={example === k}
                onClick={() => change(examples[k], mode)}
              >
                {copy[k]}
              </button>
            ))}
          </div>
          {inputs.map(([label, code], i) => {
            const id = "mx-" + i,
              unit = i === 2 ? "rad/s" : "m/s",
              max = i === 2 ? 1 : 0.5;
            return (
              <div className="slider" key={id}>
                <div className="metric">
                  <label htmlFor={id}>
                    {label}
                    <span className="code">{code}</span>
                  </label>
                  <span>
                    {fmt(values[i])} <span className="unit">{unit}</span>
                  </span>
                </div>
                <input
                  disabled={!command}
                  type="range"
                  id={id}
                  min={-max}
                  max={max}
                  step=".05"
                  value={values[i]}
                  aria-describedby="mx-sense"
                  aria-valuetext={fmt(values[i]) + " " + unit}
                  onChange={(e) =>
                    change(
                      values.with(i, e.currentTarget.valueAsNumber) as Command,
                      mode,
                    )
                  }
                />
                <div className="tick" aria-hidden>
                  <span>−{max}</span>
                  <span>0</span>
                  <span>+{max}</span>
                </div>
              </div>
            );
          })}
          <p className="sr" id="mx-sense">
            Forward points up, left is positive and positive yaw turns
            counterclockwise. Translation in meters per second, yaw in radians
            per second.
          </p>
          <div className="lesson">
            <h4>{title}</h4>
            <p>{reason}</p>
          </div>
          <div className="sr" role="status" aria-atomic="true">
            {summary}
          </div>
        </section>
      </div>
      <p className="disclaimer">
        <strong>Illustrative commands.</strong> Assumed wheel radius 0.05 m,
        wheelbase 0.30 m and track 0.20 m. No ROS 2 process or hardware
        connection. No measured velocity, calibration, slip or navigation
        result.
      </p>
      {example ? (
        <fieldset
          aria-label="Share this example"
          disabled={!command}
          style={{ display: "contents" }}
        >
          <CopyStep key={example + mode} path={exampleLink(example, mode)} />
        </fieldset>
      ) : (
        <small>Choose a named example to share a link.</small>
      )}
      <details>
        <summary>How the wheel speeds are calculated</summary>
        <div className="math">
          <div>
            <p>
              The solid arrow shows applied translation. The dashed arrow marks
              a different request. The arc shows yaw. Positive wheel speed means
              forward. The bars span ±25 rad/s.
            </p>
            <p>
              Manual drive passes all three inputs. The graph follower computes
              its own commands. This comparison holds forward speed and yaw
              constant to isolate its zero lateral velocity rule. It omits
              acceleration and motor limits.
            </p>
          </div>
          <div className="eq">
            k = (L + W) / 2 = 0.25 m<br />
            FL = (vₓ − vᵧ − kω) / r<br />
            FR = (vₓ + vᵧ + kω) / r<br />
            RL = (vₓ + vᵧ − kω) / r<br />
            RR = (vₓ − vᵧ + kω) / r
          </div>
        </div>
        <a className="textlink" href={copy.diagram}>
          Open the reviewed diagram ↗
        </a>
      </details>
      <div className="examples">
        <table>
          <caption>
            Wheel speeds in rad/s · front left, front right, rear left, rear
            right
          </caption>
          <thead>
            <tr>
              <th scope="col">Forward, left (m/s), yaw (rad/s)</th>
              <th scope="col">Manual</th>
              <th scope="col">Follower</th>
            </tr>
          </thead>
          <tbody>
            {names.map((k: Example) => (
              <tr key={k}>
                <th scope="row">
                  {copy[k]}
                  <br />
                  {examples[k].join(", ")}
                </th>
                {(["manual", "follower"] as const).map((m) => (
                  <td key={m}>
                    {inverse(examples[k], m)
                      .speeds.map((v) => fmt(v, 0))
                      .join(", ")}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
